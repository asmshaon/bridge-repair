import { addDays, dayNumber } from '../src/shared/random';
import { describe, expect, it } from 'vitest';
import { area, benchRows, benchScale, boxOf, bridgesFor, inside, keyOf, makeBridges, middle, turn, U, type Bridge } from '../src/puzzle';

const START = new Date(2026, 11, 25, 12), DAYS = 730;
const all: { day: number; level: number; list: Bridge[] }[] = [];
let slowest = 0;
for (let day = 0; day < DAYS; day++) for (let level = 0; level < 3; level++) {
  const t = performance.now();
  all.push({ day, level, list: makeBridges(addDays(START, day), level) });
  slowest = Math.max(slowest, performance.now() - t);
}

describe('two years of bridges', () => {
  it('gives three different bridges for every day and level', () => {
    for (const { list } of all) expect(new Set(list.map(b => b.name)).size).toBe(3);
  });

  it('cuts pieces that fill the gap exactly', () => {
    // Checked by hand here: one expect() for each of 100,000 spots would be slow
    const bad: string[] = [];
    for (const { level, list } of all) for (const b of list) {
      const total = b.shapes.reduce((sum, p) => sum + area(p), 0);
      if (b.shapes.length !== 3 + level || Math.abs(total - b.width * 2) > 1e-9 || b.left + b.width > 6) bad.push(b.name);
      // Every spot in the gap belongs to exactly one piece
      for (let x = 0.13; x < b.width; x += 0.29) for (const y of [0.21, 0.83, 1.37, 1.91]) {
        if (b.shapes.filter(p => inside([x, y], p)).length !== 1) bad.push(`${b.name} at ${x},${y}`);
      }
    }
    expect(bad).toEqual([]);
  });

  it('starts Easy and Medium pieces the right way round, and turns some Hard ones', () => {
    for (const { level, list } of all) for (const b of list) {
      if (level < 2) expect(b.turns.every(t => t === 0)).toBe(true);
      else expect(b.turns.some(t => t > 0)).toBe(true);
      b.turns.forEach((t, i) => { if (t) expect(keyOf(turn(b.shapes[i], t))).not.toBe(keyOf(b.shapes[i])); });
    }
  });

  it('fits every piece on the bench in one or two rows', () => {
    for (const { level, list } of all) for (const b of list) {
      const rows = benchRows(b.shapes, level === 2);
      expect(rows.length).toBeLessThanOrEqual(2);
      for (const row of rows) expect(row.reduce((w, o) => w + o.w, 0) + 12 * (row.length - 1)).toBeLessThanOrEqual(348);
      expect(Math.max(...b.shapes.map(p => boxOf(p).h * U * benchScale(b.shapes, level === 2)))).toBeLessThanOrEqual(86);
    }
  });

  it('never repeats a bridge within a week', () => {
    for (let level = 0; level < 3; level++) {
      const last = new Map<string, number>();
      for (const { day, list } of all.filter(a => a.level === level)) for (const b of list) {
        expect(day - (last.get(b.name) ?? -99)).toBeGreaterThanOrEqual(7);
        last.set(b.name, day);
      }
      console.log(`level ${level}: ${last.size} different bridges in ${DAYS * 3}`);
    }
  });

  it('makes the same bridges at any time of the same day', () => {
    const early = makeBridges(new Date(2027, 2, 28, 0, 1), 2), late = makeBridges(new Date(2027, 2, 28, 23, 59), 2);
    expect(early).toEqual(late);
    expect(bridgesFor(START, 0)).toBe(bridgesFor(START, 0));
    expect(dayNumber(addDays(START, 1)) - dayNumber(START)).toBe(1);
  });

  it('is quick', () => {
    console.log(`slowest day and level: ${slowest.toFixed(0)} ms`);
    expect(slowest).toBeLessThan(400);
  });
});

it('turns a piece about its middle, so the drawing and the rules agree', () => {
  const p = [[0, 0], [2, 0], [0, 2]] as const;
  expect(keyOf(turn(p, 4))).toBe(keyOf(p));
  const [x, y] = middle(turn(p, 1)), [mx, my] = middle(p);
  expect([x, y].map(n => n + 0)).toEqual(turn([[mx, my]], 1)[0].map(n => n + 0));
});
