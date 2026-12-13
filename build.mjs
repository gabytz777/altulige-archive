import { readdirSync, readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const RAW = new URL('./raw/', import.meta.url).pathname;
const OUT = new URL('./public/posts.json', import.meta.url).pathname;

const HEADER = /^(Post|Comment|Quote|Thread) \d{2} [A-Z][a-z]{2}, \d{4} \d{2}:\d{2}:\d{2} (\d+) (https:\/\/x\.com\/\S+\/status\/(\d+))$/;
const MEDIA_LINE = /^(\[\+\d+ (images|videos|GIFs)(, \+\d+ (images|videos|GIFs))*\]\s*)+$/;
const MEDIA_TAG = /\+(\d+) (images|videos|GIFs)/g;

function parseFile(text, file) {
  const lines = text.replace(/^﻿/, '').split(/\r?\n/);
  const entries = [];
  let cur = null;
  const finish = () => {
    if (!cur) return;
    while (cur.body.length && cur.body.at(-1).trim() === '') cur.body.pop();
    const media = { images: 0, videos: 0, GIFs: 0 };
    const textLines = [];
    for (const l of cur.body) {
      if (MEDIA_LINE.test(l.trim())) {
        for (const [, n, kind] of l.matchAll(MEDIA_TAG)) media[kind] += Number(n);
      } else textLines.push(l);
    }
    entries.push({
      id: cur.id,
      type: cur.type.toLowerCase(),
      ts: cur.ts,
      url: cur.url,
      text: textLines.join('\n').trim(),
      images: media.images,
      videos: media.videos,
      gifs: media.GIFs,
    });
  };
  for (const line of lines) {
    const m = HEADER.exec(line);
    if (m) {
      finish();
      cur = { type: m[1], ts: Number(m[2]), url: m[3], id: m[4], body: [] };
    } else if (cur) {
      cur.body.push(line);
    } else if (line.trim()) {
      throw new Error(`${file}: text before first header: ${JSON.stringify(line)}`);
    }
  }
  finish();
  for (const e of entries) {
    if (e.text.split('\n').some((l) => l.startsWith('[+'))) throw new Error(`${file}: unknown media tag in ${e.url}`);
  }
  return entries;
}

const byId = new Map();
for (const file of readdirSync(RAW).filter((f) => f.endsWith('.txt'))) {
  for (const e of parseFile(readFileSync(join(RAW, file), 'utf8'), file)) byId.set(e.id, e);
}
const all = [...byId.values()].sort((a, b) => b.ts - a.ts);
const account = JSON.parse(readFileSync(join(RAW, '.account.json'), 'utf8'));

writeFileSync(OUT, JSON.stringify({ account, posts: all }));
const counts = all.reduce((c, e) => ((c[e.type] = (c[e.type] || 0) + 1), c), {});
console.log(`wrote ${all.length} entries to public/posts.json`, counts);
