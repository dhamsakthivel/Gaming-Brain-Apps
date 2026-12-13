function vkey(v) {
  return v.join(",");
}
function vneg(a) {
  return [-a[0], -a[1], -a[2]];
}
function vcross(a, b) {
  return [
    a[1] * b[2] - a[2] * b[1],
    a[2] * b[0] - a[0] * b[2],
    a[0] * b[1] - a[1] * b[0],
  ];
}
function move(face, dir) {
  if (dir === 0) {
    const normal = face.up;
    const up = vneg(face.normal);
    return { normal, up, right: vcross(up, normal) };
  }
  if (dir === 2) {
    const normal = vneg(face.up);
    const up = face.normal;
    return { normal, up, right: vcross(up, normal) };
  }
  if (dir === 1) {
    const normal = face.right;
    const up = face.up;
    return { normal, up, right: vcross(up, normal) };
  }
  const normal = vneg(face.right);
  const up = face.up;
  return { normal, up, right: vcross(up, normal) };
}
function folds(cells) {
  const index = new Map(cells.map((c, i) => [c.join(","), i]));
  const root = { normal: [0, 0, 1], up: [0, 1, 0], right: [1, 0, 0] };
  const placed = new Map();
  const q = [[0, root]];
  placed.set(0, root);
  while (q.length) {
    const [i, face] = q.shift();
    const [r, c] = cells[i];
    const neigh = [
      [r - 1, c, 0],
      [r, c + 1, 1],
      [r + 1, c, 2],
      [r, c - 1, 3],
    ];
    for (const [nr, nc, dir] of neigh) {
      const j = index.get(`${nr},${nc}`);
      if (j == null) continue;
      const next = move(face, dir);
      const k = vkey(next.normal);
      if (placed.has(j)) {
        if (vkey(placed.get(j).normal) !== k) return false;
        continue;
      }
      for (const other of placed.values()) {
        if (vkey(other.normal) === k) return false;
      }
      placed.set(j, next);
      q.push([j, next]);
    }
  }
  return placed.size === 6;
}
function connected(cells) {
  const set = new Set(cells.map((c) => c.join(",")));
  const seen = new Set([cells[0].join(",")]);
  const q = [cells[0]];
  while (q.length) {
    const [r, c] = q.shift();
    for (const n of [
      [r - 1, c],
      [r + 1, c],
      [r, c - 1],
      [r, c + 1],
    ]) {
      const k = n.join(",");
      if (set.has(k) && !seen.has(k)) {
        seen.add(k);
        q.push(n);
      }
    }
  }
  return seen.size === cells.length;
}
function canon(cells) {
  let best = "";
  for (let rot = 0; rot < 4; rot++) {
    for (const flip of [false, true]) {
      const mapped = cells.map(([r, c]) => {
        let rr = r;
        let cc = flip ? -c : c;
        for (let i = 0; i < rot; i++) {
          const nr = cc;
          const nc = -rr;
          rr = nr;
          cc = nc;
        }
        return [rr, cc];
      });
      const minR = Math.min(...mapped.map((c) => c[0]));
      const minC = Math.min(...mapped.map((c) => c[1]));
      const norm = mapped
        .map(([r, c]) => `${r - minR},${c - minC}`)
        .sort()
        .join(";");
      if (!best || norm < best) best = norm;
    }
  }
  return best;
}

const pool = [];
for (let r = 0; r < 6; r++) for (let c = 0; c < 6; c++) pool.push([r, c]);
const shapes = new Map();
function rec(start, picked) {
  if (picked.length === 6) {
    if (Math.min(...picked.map((c) => c[0])) !== 0) return;
    if (Math.min(...picked.map((c) => c[1])) !== 0) return;
    if (!connected(picked)) return;
    const sig = canon(picked);
    if (shapes.has(sig)) return;
    shapes.set(sig, picked.map((c) => [c[0], c[1]]));
    return;
  }
  for (let i = start; i < pool.length; i++) {
    picked.push(pool[i]);
    rec(i + 1, picked);
    picked.pop();
  }
}
console.time("enum");
rec(0, []);
console.timeEnd("enum");
const valid = [];
for (const cells of shapes.values()) {
  if (folds(cells)) valid.push(cells);
}
console.log("free", shapes.size, "valid", valid.length);
for (const cells of valid) {
  console.log(JSON.stringify(cells));
}
