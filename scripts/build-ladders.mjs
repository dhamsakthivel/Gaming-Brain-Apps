import { readFileSync, writeFileSync } from "node:fs";
import { dirname, join } from "node:path";
import { fileURLToPath } from "node:url";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const source = readFileSync(join(root, "games/word-ladder/words.ts"), "utf8");
const listed = source.match(/"([a-z]+)"/g)?.map((token) => token.slice(1, -1)) ?? [];
const blocked = new Set(["ass", "sex", "damn", "hell", "crap"]);
const words = [...new Set(listed.filter((word) => !blocked.has(word) && /^[a-z]+$/.test(word)))];

function neighbors(word, list) {
  return list.filter((other) => other.length === word.length && [...word].filter((letter, index) => letter !== other[index]).length === 1);
}

function shortest(start, target, list) {
  const queue = [[start]];
  const seen = new Set([start]);
  while (queue.length) {
    const path = queue.shift();
    const last = path[path.length - 1];
    for (const next of neighbors(last, list)) {
      if (seen.has(next)) continue;
      const grown = [...path, next];
      if (next === target) return grown;
      seen.add(next);
      queue.push(grown);
    }
  }
  return null;
}

const pairs = [
  ["cat", "dog"],
  ["cold", "warm"],
  ["head", "tail"],
];
const ladders = {};
for (const [start, target] of pairs) {
  const path = shortest(start, target, words);
  if (path && path.length >= 3 && path.length <= 6) ladders[`${start}-${target}`] = path;
}
const fallback = shortest("cat", "dog", words);
if (fallback) ladders["cat-dog"] = fallback;

writeFileSync(join(root, "content/generated/ladders-en.json"), `${JSON.stringify(ladders, null, 2)}\n`);
console.log(`wrote ${Object.keys(ladders).length} ladders`);
