// Entry checker for the daily Boost X bounty.
//
// POSTS.json sits next to this file and holds one object shaped like
// { "posts": ["https://x.com/...", ...] } with between one and four
// links. This script reads that file, sanity-checks every link, echoes
// the list back with a total, and finishes quietly with status 0 when
// everything looks right. Anything unexpected stops the run with a
// plain-language explanation on stderr and a non-zero status.
//
// Runtime: Node 22.18 or newer, built-in modules only, no network.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const MAX_POSTS = 4;

function stop(reason: string): never {
  console.error(`main.ts: ${reason}`);
  process.exit(1);
}

function loadPosts(): string[] {
  const folder = dirname(fileURLToPath(import.meta.url));
  const target = join(folder, "POSTS.json");

  let raw: string;
  try {
    raw = readFileSync(target, "utf8");
  } catch {
    stop(`could not open POSTS.json (looked in ${folder})`);
  }

  let parsed: unknown;
  try {
    parsed = JSON.parse(raw);
  } catch {
    stop("POSTS.json is not valid JSON");
  }

  if (typeof parsed !== "object" || parsed === null || Array.isArray(parsed)) {
    stop('POSTS.json should be an object like { "posts": [...] }');
  }

  const list = (parsed as { posts?: unknown }).posts;
  if (!Array.isArray(list)) {
    stop('POSTS.json is missing its "posts" array');
  }
  if (list.length === 0 || list.length > MAX_POSTS) {
    stop(`expected 1-${MAX_POSTS} posts, found ${list.length}`);
  }

  const urls: string[] = [];
  list.forEach((item, index) => {
    if (typeof item !== "string" || item.trim() === "") {
      stop(`posts[${index}] is empty or not a string; paste the full post URL there`);
    }
    const url = item.trim();
    if (urls.includes(url)) {
      stop(`posts[${index}] repeats an earlier link (${url}); each post must be different`);
    }
    urls.push(url);
  });
  return urls;
}

const posts = loadPosts();
posts.forEach((url, index) => {
  console.log(`${index + 1}. ${url}`);
});
console.log(`${posts.length} post(s) checked, all good`);
