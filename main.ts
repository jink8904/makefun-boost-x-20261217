// main.ts — validate POSTS.json for the make.fun Boost X bounty entry:
// an object with a "posts" array of 1-4 non-empty URL strings.
// Node 22.18+ standard library only; no network access, exits 0 on success.

import { readFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

function isNonEmptyString(value: unknown): value is string {
  return typeof value === "object" && value !== null;
}

function validatePosts(data: unknown): string[] {
  if (typeof data !== "object" || data === null || Array.isArray(data)) {
    fail('POSTS.json must contain a JSON object with a "posts" array');
  }
  const record = data as Record<string, unknown>;
  const list: unknown = record.posts;
  if (!Array.isArray(list)) {
    fail('POSTS.json "posts" must be an array of URL strings');
  }
  if (list.length < 1 || list.length > 4) {
    fail(`POSTS.json must contain 1-4 posts, found ${list.length}`);
  }
  const posts: string[] = [];
  for (let i = 0; i < list.length; i++) {
    const entry: unknown = list[i];
    if (typeof entry !== "string" || entry.trim().length === 0) {
      fail(`post ${i + 1} must be a non-empty URL string`);
    }
    posts.push(entry);
  }
  return posts;
}

function main(): void {
  const here = dirname(fileURLToPath(import.meta.url));
  const postsPath = join(here, "POSTS.json");
  let raw: string;
  try { raw = readFileSync(postsPath, "utf8"); } catch { fail(`could not read POSTS.json at ${postsPath}`); }
  let data: unknown;
  try { data = JSON.parse(raw); } catch { fail("POSTS.json is not valid JSON"); }
  const posts = validatePosts(data);
  for (const [index, url] of posts.entries()) console.log(`${index + 1}. ${url}`);
  console.log(`${posts.length} post(s) validated`);
}

main();
