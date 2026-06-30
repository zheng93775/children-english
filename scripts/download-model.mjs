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

const MIRROR_BASE = 'https://hf-mirror.com';
const MODEL_ID = 'Xenova/whisper-tiny.en';
const LOCAL_DIR = path.join(root, '.model-tmp', MODEL_ID);

// All config files (small, < 3MB total)
const CONFIG_FILES = [
  'config.json',
  'tokenizer.json',
  'tokenizer_config.json',
  'preprocessor_config.json',
  'generation_config.json',
  'added_tokens.json',
  'normalizer.json',
  'special_tokens_map.json',
  'vocab.json',
  'merges.txt',
  'quantize_config.json',
];

// ONNX model files (the only large ones loaded by default)
const ONNX_FILES = [
  'onnx/encoder_model_quantized.onnx',
  'onnx/decoder_model_merged_quantized.onnx',
];

const ALL_FILES = [...CONFIG_FILES, ...ONNX_FILES];

async function downloadFile(url, localPath) {
  const res = await fetch(url);
  if (!res.ok) throw new Error(`HTTP ${res.status} for ${url}`);
  const buf = Buffer.from(await res.arrayBuffer());
  fs.mkdirSync(path.dirname(localPath), { recursive: true });
  fs.writeFileSync(localPath, buf);
  return buf.length;
}

function uploadFile(localPath, key, mimeType) {
  const mac = new qiniu.auth.digest.Mac(ak, sk);
  const config = new qiniu.conf.Config();
  return new Promise((resolve, reject) => {
    const putPolicy = new qiniu.rs.PutPolicy({ scope: `${bk}:${key}` });
    const token = putPolicy.uploadToken(mac);
    const formUploader = new qiniu.form_up.FormUploader(config);
    const putExtra = new qiniu.form_up.PutExtra();
    if (mimeType) putExtra.mimeType = mimeType;
    formUploader.putFile(token, key, localPath, putExtra, (err, body, info) => {
      if (err) return reject(err);
      if (info.statusCode === 200) {
        resolve(key);
      } else {
        reject(new Error(`Upload failed ${info.statusCode}: ${JSON.stringify(body)}`));
      }
    });
  });
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes}B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)}KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)}MB`;
}

async function main() {
  console.log('📥 Downloading whisper-tiny.en model files...');
  console.log(`   Source: ${MIRROR_BASE}/${MODEL_ID}/resolve/main/`);
  console.log(`   Local: ${LOCAL_DIR}\n`);

  // Clean and recreate temp dir
  if (fs.existsSync(LOCAL_DIR)) fs.rmSync(LOCAL_DIR, { recursive: true });
  fs.mkdirSync(LOCAL_DIR, { recursive: true });

  const uploadedKeys = [];

  // 1. Download all files
  let totalSize = 0;
  for (const file of ALL_FILES) {
    const url = `${MIRROR_BASE}/${MODEL_ID}/resolve/main/${file}`;
    const localPath = path.join(LOCAL_DIR, file);
    try {
      const size = await downloadFile(url, localPath);
      totalSize += size;
      console.log(`  ✅ ${file} (${formatBytes(size)})`);
    } catch (err) {
      console.error(`  ❌ ${file}: ${err.message}`);
    }
  }

  console.log(`\n   Total downloaded: ${formatBytes(totalSize)}`);

  // 2. Upload to 七牛 CDN
  console.log(`\n📤 Uploading to 七牛 CDN (bucket: ${bk})...\n`);
  const cdnPrefix = `${dirname}/models/${MODEL_ID}`;

  for (const file of ALL_FILES) {
    const localPath = path.join(LOCAL_DIR, file);
    if (!fs.existsSync(localPath)) continue;
    const key = `${cdnPrefix}/${file}`;
    try {
      // .onnx files need application/octet-stream, .json → application/json
      const mime = file.endsWith('.onnx') ? 'application/octet-stream'
        : file.endsWith('.json') ? 'application/json'
        : file.endsWith('.txt') ? 'text/plain'
        : 'application/octet-stream';
      const resultKey = await uploadFile(localPath, key, mime);
      uploadedKeys.push(resultKey);
      console.log(`  ✅ ${resultKey}`);
    } catch (err) {
      console.error(`  ❌ ${key}: ${err.message}`);
    }
  }

  // 3. Refresh CDN cache
  if (uploadedKeys.length > 0) {
    const urls = uploadedKeys.map(k => `${host}/${k}`);
    console.log(`\n🔄 Refreshing CDN cache (${urls.length} files)...`);
    const mac = new qiniu.auth.digest.Mac(ak, sk);
    const cdnManager = new qiniu.cdn.CdnManager(mac);
    await new Promise((resolve, reject) => {
      cdnManager.refreshUrls(urls, (err) => {
        if (err) return reject(err);
        console.log(`  🔄 CDN refresh submitted`);
        resolve();
      });
    });
  }

  // 4. Cleanup
  fs.rmSync(LOCAL_DIR, { recursive: true });
  console.log(`\n🎉 Done! Models hosted at: ${host}/${cdnPrefix}/`);
  console.log(`   config.json: ${host}/${cdnPrefix}/config.json`);
  console.log(`   encoder:     ${host}/${cdnPrefix}/onnx/encoder_model_quantized.onnx`);
  console.log(`   decoder:     ${host}/${cdnPrefix}/onnx/decoder_model_merged_quantized.onnx`);
}

main().catch(err => {
  console.error('❌ Failed:', err.message);
  process.exit(1);
});
