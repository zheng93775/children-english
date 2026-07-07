import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import qiniu from 'qiniu';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const root = path.resolve(__dirname, '..');

function loadEnv(filePath) {
  const content = fs.readFileSync(filePath, 'utf-8');
  const env = {};
  for (const line of content.split(/\r?\n/)) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eqIdx = trimmed.indexOf('=');
    if (eqIdx === -1) continue;
    env[trimmed.slice(0, eqIdx).trim()] = trimmed.slice(eqIdx + 1).trim();
  }
  return env;
}

const env = loadEnv(path.join(root, '.env'));
const host = env.QINIU_HOST;
const ak = env.QINIU_AK;
const sk = env.QINIU_SK;
const bk = env.QINIU_BK;
const dirname = env.QINIU_DIRNAME;

const mac = new qiniu.auth.digest.Mac(ak, sk);
const config = new qiniu.conf.Config();

const DEPLOY_FILES = ['sw.js', 'manifest.json', 'icon.svg', 'icon-192.png', 'icon-512.png', 'icon-180.png'];

function collectDeployFiles(dir, base = '') {
  const results = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  for (const e of entries) {
    if (e.name.startsWith('.') || e.name === 'node_modules') continue;
    const full = path.join(dir, e.name);
    const rel = base ? `${base}/${e.name}` : e.name;
    if (e.isDirectory()) {
      results.push(...collectDeployFiles(full, rel));
    } else if (e.name.endsWith('.html') || DEPLOY_FILES.includes(e.name)) {
      results.push({ localPath: full, relativePath: rel });
    }
  }
  return results;
}

function getMimeType(filename) {
  if (filename.endsWith('.html')) return 'text/html; charset=utf-8';
  if (filename.endsWith('.js')) return 'application/javascript; charset=utf-8';
  if (filename.endsWith('.json')) return 'application/json; charset=utf-8';
  if (filename.endsWith('.svg')) return 'image/svg+xml';
  if (filename.endsWith('.png')) return 'image/png';
  if (filename.endsWith('.webp')) return 'image/webp';
  if (filename.endsWith('.ico')) return 'image/x-icon';
  return 'application/octet-stream';
}

function uploadFile(localPath, key, mimeType) {
  return new Promise((resolve, reject) => {
    const putPolicy = new qiniu.rs.PutPolicy({ scope: `${bk}:${key}` });
    const token = putPolicy.uploadToken(mac);
    const formUploader = new qiniu.form_up.FormUploader(config);
    const putExtra = new qiniu.form_up.PutExtra();
    putExtra.mimeType = mimeType;
    formUploader.putFile(token, key, localPath, putExtra, (err, body, info) => {
      if (err) return reject(err);
      if (info.statusCode === 200) {
        console.log(`  ✅ 上传成功: ${key}`);
        resolve();
      } else {
        reject(new Error(`上传失败 ${info.statusCode}: ${JSON.stringify(body)}`));
      }
    });
  });
}

function refreshCdn(urls) {
  return new Promise((resolve, reject) => {
    const cdnManager = new qiniu.cdn.CdnManager(mac);
    cdnManager.refreshUrls(urls, (err, body, info) => {
      if (err) return reject(err);
      console.log(`  🔄 CDN 刷新已提交 (${urls.length} 个文件)`);
      resolve();
    });
  });
}

async function main() {
  // Auto-version the service worker
  const swPath = path.join(root, 'sw.js');
  if (fs.existsSync(swPath)) {
    const now = new Date();
    const ts = `${now.getFullYear()}${String(now.getMonth()+1).padStart(2,'0')}${String(now.getDate()).padStart(2,'0')}-${String(now.getHours()).padStart(2,'0')}${String(now.getMinutes()).padStart(2,'0')}`;
    let swContent = fs.readFileSync(swPath, 'utf-8');
    swContent = swContent.replace(/const CACHE_VERSION = 'v\d{8}-\d{4}'/, `const CACHE_VERSION = 'v${ts}'`);
    fs.writeFileSync(swPath, swContent, 'utf-8');
    console.log(`🔖 SW 缓存版本已更新: v${ts}`);
  }

  console.log('📦 收集部署文件...');
  const files = collectDeployFiles(root);
  files.sort((a, b) => a.relativePath.localeCompare(b.relativePath));

  if (files.length === 0) {
    console.log('  ⚠️  没有找到部署文件');
    return;
  }

  console.log(`  找到 ${files.length} 个文件:\n`);
  const urls = [];
  for (const f of files) {
    const key = `${dirname}/${f.relativePath}`.replace(/\\/g, '/');
    const url = `${host}/${key}`;
    urls.push(url);
    console.log(`    ${f.relativePath}  →  ${url}`);
  }

  console.log(`\n🚀 开始上传到七牛 CDN (bucket: ${bk})...\n`);
  for (const f of files) {
    const key = `${dirname}/${f.relativePath}`.replace(/\\/g, '/');
    const mimeType = getMimeType(f.relativePath);
    await uploadFile(f.localPath, key, mimeType);
  }

  console.log(`\n🔄 刷新 CDN 缓存...`);
  await refreshCdn(urls);

  const indexUrl = `${host}/${dirname}/index.html`;
  console.log(`\n🎉 部署完成!`);
  console.log(`   首页地址: ${indexUrl}`);
}

main().catch(err => {
  console.error('❌ 部署失败:', err.message);
  process.exit(1);
});
