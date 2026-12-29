import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const scriptDir = dirname(fileURLToPath(import.meta.url));
const repoRoot = resolve(scriptDir, '..');

export const INDEXNOW_KEY = '5d8c303b6057864762400271d03dc704';
const canonicalSiteUrl = (process.env.VITE_CANONICAL_SITE_URL || 'https://ai.liutongxue.com.cn').replace(/\/+$/, '');
const indexNowEndpoint = process.env.INDEXNOW_ENDPOINT || 'https://api.indexnow.org/indexnow';

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const skipVerify = args.includes('--skip-verify');
const rawUrlArgs = args.filter((arg) => !arg.startsWith('--'));

const keyFilePath = resolve(repoRoot, 'public', `${INDEXNOW_KEY}.txt`);
if (!existsSync(keyFilePath)) {
  console.error(`缺少 IndexNow 密钥文件: ${keyFilePath}`);
  process.exit(1);
}

const keyFileContent = readFileSync(keyFilePath, 'utf8').trim();
if (keyFileContent !== INDEXNOW_KEY) {
  console.error(`IndexNow 密钥文件内容与文件名不一致: ${keyFilePath}`);
  process.exit(1);
}

const parsedSite = new URL(canonicalSiteUrl);
const host = parsedSite.host;
const keyLocation = `${canonicalSiteUrl}/${INDEXNOW_KEY}.txt`;

const normalizeInputUrl = (input) => {
  if (input.startsWith('http://') || input.startsWith('https://')) {
    return new URL(input).href;
  }
  const normalizedPath = input.startsWith('/') ? input : `/${input}`;
  return `${canonicalSiteUrl}${normalizedPath}`;
};

const readSitemapUrls = () => {
  const sitemapPath = resolve(repoRoot, 'public/sitemap.xml');
  const xml = readFileSync(sitemapPath, 'utf8');
  const urls = [];
  for (const match of xml.matchAll(/<loc>(.*?)<\/loc>/g)) {
    const loc = match[1]?.trim();
    if (loc) urls.push(loc);
  }
  return urls;
};

const candidateUrls = rawUrlArgs.length > 0 ? rawUrlArgs.map(normalizeInputUrl) : readSitemapUrls();
const urlList = [...new Set(candidateUrls)].filter((url) => new URL(url).host === host);

if (urlList.length === 0) {
  console.error(`未找到属于 ${host} 的可推送 URL。`);
  process.exit(1);
}

const payload = {
  host,
  key: INDEXNOW_KEY,
  keyLocation,
  urlList
};

if (dryRun) {
  console.log('[IndexNow dry-run] Endpoint:', indexNowEndpoint);
  console.log(JSON.stringify(payload, null, 2));
  process.exit(0);
}

if (!skipVerify) {
  const keyRes = await fetch(keyLocation, {
    headers: { 'User-Agent': 'liutongxue-indexnow-submitter/1.0' }
  });
  const liveKey = (await keyRes.text()).trim();
  if (!keyRes.ok || liveKey !== INDEXNOW_KEY) {
    console.error(
      `线上密钥文件校验失败 (${keyRes.status}): ${keyLocation}\n请先确认最新构建已部署到线上，或稍等 30-60 秒后重试。`
    );
    process.exit(1);
  }
}

const response = await fetch(indexNowEndpoint, {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json; charset=utf-8'
  },
  body: JSON.stringify(payload)
});

const responseText = await response.text();
if (response.status === 200 || response.status === 202) {
  console.log(`IndexNow 推送成功 (HTTP ${response.status})：已提交 ${urlList.length} 个 URL 到 ${indexNowEndpoint}`);
  process.exit(0);
}

const statusHints = {
  400: '请求格式无效，请检查 payload。',
  403: '密钥校验未通过，请确认线上 keyLocation 可正常访问且内容完全匹配。',
  422: 'URL 与 host 或密钥不匹配。',
  429: '推送过于频繁，请稍后再试。'
};

console.error(
  `IndexNow 推送失败 (HTTP ${response.status})：${statusHints[response.status] || '未知错误'}${responseText ? `\n响应内容: ${responseText}` : ''}`
);
process.exit(1);
