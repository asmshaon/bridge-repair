/** Makes the bridges. The deck is 6 by 2 units; each day cuts new gaps and new pieces for it. */
import { addDays, dayNumber, dayRandom, hash, stamp, type Rng } from './shared/random';

export type Point = readonly [number, number];
export type Shape = readonly Point[];
export type Bridge = {
  /** The gap: how many units wide, and where it starts. */
  width: number; left: number;
  shapes: Shape[];
  /** Quarter turns each piece starts with. Only Hard pieces are turned. */
  turns: number[];
  paint: Paint[];
  /** The same for two bridges only if every piece is in the same place. */
  name: string;
};
export type Paint = readonly [face: string, edge: string];

/** Pixels in one unit, and where the deck begins. */
export const U = 43, DECK_X = 71, DECK_Y = 312;
const PAINT: readonly Paint[] = [['#ef5a4c', '#c33b30'], ['#14919b', '#0b6c75'], ['#7c56b8', '#5b3a92'], ['#ffb92e', '#dd920c'], ['#e74f8a', '#ba2f66'], ['#3d86dd', '#2763ad'], ['#5fae3f', '#428129']];

export const turn = (p: Shape, k: number): Shape => {
  let q = p;
  for (let i = 0; i < k % 4; i++) q = q.map(([x, y]) => [-y, x] as const);
  return q;
};
export function boxOf(p: Shape) {
  const xs = p.map(q => q[0]), ys = p.map(q => q[1]), x = Math.min(...xs), y = Math.min(...ys);
  return { x, y, w: Math.max(...xs) - x, h: Math.max(...ys) - y };
}
/** Two pieces with the same key fill the same hole. */
export function keyOf(p: Shape): string {
  const b = boxOf(p);
  return p.map(([x, y]) => `${x - b.x},${y - b.y}`).sort().join(' ');
}
export function middle(p: Shape): Point {
  const b = boxOf(p);
  return [b.x + b.w / 2, b.y + b.h / 2];
}

export const area = (p: Shape) => Math.abs(p.reduce((s, [x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return s + x * b - a * y; }, 0)) / 2;
const gcd = (a: number, b: number): number => (b ? gcd(b, a % b) : a);
const sharpest = (p: Shape) => Math.min(...p.map(([x, y], i) => {
  const [a, b] = p[(i + 1) % p.length], [c, d] = p[(i + p.length - 1) % p.length];
  const t = Math.abs(Math.atan2(b - y, a - x) - Math.atan2(d - y, c - x));
  return Math.min(t, 2 * Math.PI - t);
}));
/** The same name for a piece whichever way it is turned. */
const kind = (p: Shape) => [0, 1, 2, 3].map(k => keyOf(turn(p, k))).sort()[0];

/** Cut a piece in two along a straight line between two grid points on its edge. */
function cut(p: Shape, r: Rng): Shape[] | null {
  const edge = p.flatMap(([x, y], i) => {
    const [a, b] = p[(i + 1) % p.length], n = gcd(Math.abs(a - x), Math.abs(b - y));
    return Array.from({ length: n }, (_, k) => ({ at: [x + ((a - x) / n) * k, y + ((b - y) / n) * k] as const, corner: !k }));
  });
  const [i, j] = [r.int(0, edge.length - 1), r.int(0, edge.length - 1)].sort((a, b) => a - b);
  if (i === j) return null;
  const halves = [edge.slice(i, j + 1), [...edge.slice(j), ...edge.slice(0, i + 1)]]
    .map(h => h.filter((q, n) => q.corner || !n || n === h.length - 1).map(q => q.at));
  return halves.every(h => h.length > 2 && area(h) >= 1 && sharpest(h) > 0.44) ? halves : null;
}

/** Rows of pieces on the bench, and how much smaller they are drawn there. */
export const benchScale = (shapes: readonly Shape[], hard: boolean) => (hard && shapes.some(p => boxOf(p).w > 2) ? 0.65 : 0.82);
export function benchRows(shapes: readonly Shape[], hard: boolean): { i: number; w: number }[][] {
  const scale = benchScale(shapes, hard), rows: { i: number; w: number }[][] = [[]];
  let used = 0;
  shapes.forEach((p, i) => {
    const b = boxOf(p), w = (hard ? Math.max(b.w, b.h) : b.w) * U * scale;
    if (used + w > 336 && rows[rows.length - 1].length) { rows.push([]); used = 0; }
    rows[rows.length - 1].push({ i, w });
    used += w + 12;
  });
  return rows;
}

/** One try at a bridge. Most tries are thrown away, so the quick checks come first. */
function tryBridge(r: Rng, level: number, dayOfSeven: number): Bridge | null {
  const width = r.int(level ? 5 : 4, 6), want = 3 + level, hard = level === 2;
  let done: Shape[] = [], loose: Shape[] = [[[0, 0], [width, 0], [width, 2], [0, 2]]];
  if (hard && r.int(0, 4) === 0) {
    // Two L shapes that lock together, at one end of the gap
    const right = r.int(0, 1);
    const ls: Shape[] = [[[0, 0], [2, 0], [2, 1], [1, 1], [1, 2], [0, 2]], [[2, 0], [3, 0], [3, 2], [1, 2], [1, 1], [2, 1]]];
    done = ls.map(p => p.map(([x, y]) => [x + (right ? width - 3 : 0), y] as const));
    loose = [[[right ? 0 : 3, 0], [right ? width - 3 : width, 0], [right ? width - 3 : width, 2], [right ? 0 : 3, 2]]];
  }
  for (let n = 0; done.length + loose.length < want; n++) {
    if (n > 40) return null;
    const i = r.int(0, loose.length - 1), two = cut(loose[i], r);
    if (two) loose.splice(i, 1, ...two);
  }
  if (loose.some(p => p.length > (level ? 5 : 4))) return null;
  const shapes = [...done, ...loose];
  if (hard && shapes.some(p => boxOf(p).w > 3)) return null;
  // Every bridge belongs to one day in seven, so none can come back within a week
  const name = [width, ...shapes.map(p => p.map(q => q.join()).sort().join(' ')).sort()].join('|');
  if (hash(name) % 7 !== dayOfSeven) return null;
  if (!shapes.some(p => p.some(([x, y], i) => { const [a, b] = p[(i + 1) % p.length]; return a !== x && b !== y; }))) return null;
  const names = shapes.map(kind);
  if (Math.max(...names.map(n => names.filter(m => m === n).length)) > (level ? 2 : 1)) return null;
  const order = r.shuffle(shapes);
  if (benchRows(order, hard).length > 2) return null;
  return {
    width, left: r.int(0, 6 - width), shapes: order, name,
    turns: order.map(p => {
      const ks = [1, 2, 3].filter(k => keyOf(turn(p, k)) !== keyOf(p));
      return hard && ks.length ? r.pick(ks) : 0;
    }),
    paint: r.shuffle(PAINT),
  };
}

/** The three bridges for one date and level. Every phone makes the same ones, with no internet. */
export function makeBridges(date: Date, level: number): Bridge[] {
  const r = dayRandom('bridge', date, level), list: Bridge[] = [], day = dayNumber(date) % 7;
  while (list.length < 3) {
    const b = tryBridge(r, level, day);
    if (b && !list.some(o => o.name === b.name)) list.push(b);
  }
  return list;
}
const made = new Map<string, Bridge[]>();
export function bridgesFor(date: Date, level: number): Bridge[] {
  const key = `${stamp(date)}|${level}`;
  let list = made.get(key);
  if (!list) {
    if (made.size > 12) made.clear();
    made.set(key, (list = makeBridges(date, level)));
  }
  return list;
}
export { addDays };

/** Corners in pixels round the middle of the piece's box. "inset" pulls them in for the carved line. */
export function outline(p: Shape, inset = 0): string {
  const [mx, my] = middle(p), n = p.length;
  let left = 0;
  p.forEach(([x, y], i) => { const [a, b] = p[(i + 1) % n]; left += x * b - a * y; });
  const q = left < 0 ? [...p].reverse() : p;
  return q.map(([x, y], i) => {
    const [ax, ay] = q[(i + n - 1) % n], [bx, by] = q[(i + 1) % n];
    const e1 = Math.hypot(x - ax, y - ay), e2 = Math.hypot(bx - x, by - y);
    const n1 = [-(y - ay) / e1, (x - ax) / e1], n2 = [-(by - y) / e2, (bx - x) / e2];
    const d = 1 + n1[0] * n2[0] + n1[1] * n2[1];
    return ((x - mx) * U + ((n1[0] + n2[0]) / d) * inset).toFixed(1) + ',' + ((y - my) * U + ((n1[1] + n2[1]) / d) * inset).toFixed(1);
  }).join(' ');
}
export function inside([x, y]: Point, p: Shape): boolean {
  let hit = false;
  for (let i = 0, j = p.length - 1; i < p.length; j = i++) {
    const [ax, ay] = p[i], [bx, by] = p[j];
    if (ay > y !== by > y && x < ((bx - ax) * (y - ay)) / (by - ay) + ax) hit = !hit;
  }
  return hit;
}
