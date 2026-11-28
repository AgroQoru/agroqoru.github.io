import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { access, readFile } from 'node:fs/promises';
import en from '../content/en.mjs';
import az from '../content/az.mjs';
import { photos, gallery } from '../content/photos.mjs';

function shape(value) {
  if (Array.isArray(value)) return value.map(shape);
  if (value && typeof value === 'object') return Object.fromEntries(Object.entries(value).map(([key, entry]) => [key, shape(entry)]));
  return typeof value;
}

assert.deepEqual(shape(en), shape(az), 'Language content must cover the same sections and fields.');
const dist = new URL('../dist/', import.meta.url);
const assets = JSON.parse(await readFile(new URL('../content/photo-assets.json', import.meta.url), 'utf8'));
const sections = ['home', 'mission', 'methods', 'fieldwork', 'outreach', 'impact', 'founder', 'future', 'contact'];
const photoIds = new Set(photos.map(photo => photo.id));
assert.equal(photoIds.size, photos.length, 'Use unique photograph IDs.');
for (const id of [...gallery, 'hero', 'founder', 'cover-detail', 'method-field']) {
  assert.ok(photoIds.has(id) && assets[id], `Missing photo ${id}.`);
}
for (const [lang, path] of [['en', 'index.html'], ['az', 'az/index.html']]) {
  const page = new URL(path, dist);
  const html = await readFile(page, 'utf8');
  assert.ok(html.includes(`<html lang="${lang}">`));
  assert.equal((html.match(/<h1\b/g) ?? []).length, 1);
  for (const section of sections) assert.ok(html.includes(`id="${section}"`), `Missing ${section} in ${lang}.`);
  for (const match of html.matchAll(/<(?:img|script|link)\b[^>]*?(?:src|href)="([./][^"]+)"/g)) await access(new URL(match[1], page));
  for (const match of html.matchAll(/srcset="([^"]+)"/g)) {
    for (const variant of match[1].split(', ')) await access(new URL(variant.split(' ')[0], page));
  }
  for (const match of html.matchAll(/href="#([^"]+)"/g)) assert.ok(html.includes(`id="${match[1]}"`), `Broken anchor ${match[1]}.`);
}

const manifestUrl = new URL('../originals/manifest.json', import.meta.url);
const manifest = await readFile(manifestUrl, 'utf8').catch(error => {
  if (error.code !== 'ENOENT') throw error;
  return null;
});
if (manifest) {
  for (const item of JSON.parse(manifest)) {
    const bytes = await readFile(new URL(item.file, manifestUrl));
    assert.equal(createHash('sha256').update(bytes).digest('hex'), item.sha256, `Changed original ${item.file}`);
  }
}
console.log('Language coverage, section links, responsive assets and available original hashes passed.');

