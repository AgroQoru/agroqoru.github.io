import { cp, mkdir, readFile, rm, writeFile } from 'node:fs/promises';
import en from '../content/en.mjs';
import az from '../content/az.mjs';
import { project } from '../content/project.mjs';
import { render } from './render.mjs';

const root = new URL('../', import.meta.url);
const dist = new URL('dist/', root);
const assetManifest = new URL('content/photo-assets.json', root);
const assets = JSON.parse(await readFile(assetManifest, 'utf8'));
const configured = (process.env.SITE_URL || project.siteUrl).trim();
const siteUrl = configured ? new URL(configured.endsWith('/') ? configured : configured + '/').href : '';
if (siteUrl && !/^https?:\/\//.test(siteUrl)) throw new Error('SITE_URL must be an HTTP(S) URL.');
await rm(dist, { recursive: true, force: true });
await mkdir(new URL('az/', dist), { recursive: true });
await cp(new URL('public/', root), dist, { recursive: true });
await Promise.all([
  writeFile(new URL('index.html', dist), render({ t: en, lang: 'en', assets, siteUrl })),
  writeFile(new URL('az/index.html', dist), render({ t: az, lang: 'az', assets, siteUrl })),
  writeFile(new URL('.nojekyll', dist), ''),
]);
if (siteUrl) {
  const enUrl = siteUrl.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  const azUrl = new URL('az/', siteUrl).href.replaceAll('&', '&amp;').replaceAll('<', '&lt;');
  await writeFile(new URL('sitemap.xml', dist), `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9"><url><loc>${enUrl}</loc></url><url><loc>${azUrl}</loc></url></urlset>\n`);
}
console.log('Built English and Azerbaijani pages in dist/.');

