// Entry for make.fun boost-x-daily-20261205-0800 (Node 22, standard library only).
// The entry is the four X posts themselves: each quotes a different one of
// make.fun's newest posts on x.com/makefunai, in its own words, carrying
// make.fun / @makefunai and the play code makefun-bead-bilberry-desert.
// This program only hands their addresses in: it reads POSTS.json from the
// repository root, checks every entry looks like an X status address, and
// copies the file to /output/POSTS.json so the house can read it.
// Outside the grader's container, MAKEFUN_BOT_DIR and MAKEFUN_OUTPUT_DIR
// stand in for /bot and /output:
//   mkdir -p out && MAKEFUN_BOT_DIR=. MAKEFUN_OUTPUT_DIR=out node main.ts

import { copyFileSync, mkdirSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const BOT_DIR = process.env.MAKEFUN_BOT_DIR ?? '/bot';
const OUTPUT_DIR = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';
const POSTS_PATH = join(BOT_DIR, 'POSTS.json');

const raw = readFileSync(POSTS_PATH, 'utf8');
const data = JSON.parse(raw) as { posts?: unknown };
if (!Array.isArray(data.posts) || data.posts.length === 0 || data.posts.length > 4) {
  console.error('POSTS.json must name 1 to 4 posts');
  process.exit(1);
}
for (const url of data.posts) {
  if (typeof url !== 'string' || !/^https:\/\/x\.com\/[^/]+\/status\/[0-9]+$/.test(url)) {
    console.error(`Not an X status address: ${String(url)}`);
    process.exit(1);
  }
}
// One post per make.fun post: a repeated address would tie two of our posts
// to the same pool post, and the house refuses that list.
if (new Set(data.posts).size !== data.posts.length) {
  console.error('POSTS.json names the same post twice');
  process.exit(1);
}
console.log(`Handing in ${data.posts.length} posts`);

mkdirSync(OUTPUT_DIR, { recursive: true });
try {
  copyFileSync(POSTS_PATH, join(OUTPUT_DIR, 'POSTS.json'));
} catch (err) {
  console.error(`POSTS.json could not be copied from ${BOT_DIR}: ${(err as Error).message}`);
  process.exit(1);
}
