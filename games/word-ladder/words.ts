/** Common three- and four-letter words. Offensive words are listed only so the filter can reject them. */
export const BLOCKED = ["ass", "sex", "damn", "hell", "crap"] as const;

export const WORDS: readonly string[] = [
  "cat", "cot", "cog", "dog", "dot", "lot", "hot", "hat", "hit", "sit", "sat", "set", "bet", "bat", "bag", "big", "dig", "dim", "dam", "ram",
  "jam", "jar", "far", "car", "bar", "ban", "can", "cap", "map", "mop", "top", "tap", "tip", "tin", "ton", "son", "sun", "run", "fun", "fan",
  "pan", "pen", "ten", "tea", "sea", "see", "bee", "bed", "red", "rod", "rid", "rip", "lip", "lap", "lad", "led", "let", "lit", "pit", "pot",
  "pop", "cop", "cup", "cut", "nut", "net", "not", "now", "new", "sew", "saw", "raw", "row", "low", "law", "lay", "pay", "paw", "pew",
  "cold", "cord", "card", "ward", "word", "wood", "wool", "cool", "pool", "poor", "door", "boor", "book", "look", "lock", "rock", "rack", "pack",
  "path", "math", "moth", "both", "bath", "bash", "cash", "cast", "cost", "coat", "boat", "bolt", "bold", "gold", "fold", "fond", "font", "foot",
];

export function cleanWords(list: readonly string[] = WORDS): string[] {
  const blocked = new Set<string>(BLOCKED);
  return list.filter((word) => !blocked.has(word) && /^[a-z]+$/.test(word));
}

export function neighbors(word: string, list: readonly string[]): string[] {
  return list.filter((other) => other.length === word.length && [...word].filter((letter, index) => letter !== other[index]).length === 1);
}

export function shortestLadder(start: string, target: string, list: readonly string[]): string[] | null {
  if (start === target) return [start];
  const queue = [[start]];
  const seen = new Set([start]);
  while (queue.length) {
    const path = queue.shift();
    if (!path) break;
    const last = path[path.length - 1];
    if (!last) break;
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
