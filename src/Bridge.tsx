/** The puzzle: drag each piece into the gap it fits. In Hard, a tap turns a piece. */
import { Art, glide, shake, sound, Scene, Sprite, square, usePose, useScale, type PuzzleHandle, type PuzzleProps, type Stop } from './shared';
import { useImperativeHandle, useMemo, useRef, useState, type Ref } from 'react';
import { StyleSheet } from 'react-native';
import { GestureDetector, usePanGesture, useTapGesture } from 'react-native-gesture-handler';
import Animated, { useDerivedValue, useSharedValue } from 'react-native-reanimated';
import { scheduleOnRN } from 'react-native-worklets';
import { benchRows, benchScale, boxOf, bridgesFor, DECK_X, DECK_Y, inside, keyOf, middle, outline, turn, U, type Bridge as Plan, type Paint, type Shape } from './puzzle';
import { CART, wheel } from './scenery';

type Hole = { x: number; y: number; key: string; shape: Shape };
type Place = { x: number; y: number };
type PieceHandle = { hint(): { at: Place; key: string } | null; goTo(hole: number): void };

const H = 2 * U;
const CART_FROM = 33, CART_TO = 366;

function backdrop({ width, left }: Plan) {
  const W = width * U, L = DECK_X + left * U;
  let s = '';
  // Sound stone on each side of the gap
  for (let c = 0; c < 6; c++) if (c < left || c >= left + width) {
    const x0 = DECK_X + c * U;
    s += `<rect x="${x0 - 1}" y="304" width="${U + 2}" height="${H + 17}" fill="#cf9f55"/>` + [0, 1, 2, 3, 4].map(r => (r % 2 ? [[1, 9], [12, 19], [33, 9]] : [[1, 19.5], [22.5, 19.5]])
      .map(([x, w], i) => `<rect x="${x0 + x}" y="${DECK_Y + 4 + r * 18}" width="${w}" height="15" rx="3" fill="${(r + c + i) % 3 ? '#f3d79c' : '#e8c27c'}"/>`).join('')).join('') + `<rect x="${x0 - 2}" y="304" width="${U + 4}" height="9" fill="#ffe9b8"/>`;
  }
  return s + `<rect x="${L}" y="${DECK_Y}" width="${W}" height="${H}" fill="#7a4d1f"/><path fill="#5f3a14" d="M${L} ${DECK_Y}H${L + W}V${DECK_Y + 9}H${L + 7}V${DECK_Y + H}H${L}Z"/>
    <rect x="${L - 6}" y="${DECK_Y + H}" width="${W + 12}" height="9" rx="3" fill="#ffe9b8"/><rect x="${L - 9}" y="${DECK_Y}" width="9" height="${H + 9}" rx="3" fill="#ffe9b8"/><rect x="${L + W}" y="${DECK_Y}" width="9" height="${H + 9}" rx="3" fill="#ffe9b8"/>`;
}
const TRAY = `<rect x="14" y="560" width="372" height="184" rx="26" fill="#8a4a22"/><rect x="14" y="550" width="372" height="184" rx="26" fill="#f0b56b"/>
  <path fill="none" stroke="#dd9a4a" stroke-width="4" stroke-linecap="round" d="M30 612H370M30 673H370"/>`;

export function Bridge({ date, level, round, done, onSolved, ref }: PuzzleProps) {
  const plan = bridgesFor(date, level)[round], hard = level === 2, k = useScale();
  const L = DECK_X + plan.left * U, W = plan.width * U;
  const holes = useMemo<Hole[]>(() => plan.shapes.map(shape => {
    const [mx, my] = middle(shape);
    return { x: L + mx * U, y: DECK_Y + my * U, key: keyOf(shape), shape };
  }), [plan, L]);
  const homes = useMemo(() => {
    const rows = benchRows(plan.shapes, hard), list: Place[] = [];
    rows.forEach((row, r) => {
      let x = 200 - (row.reduce((a, o) => a + o.w, 0) + 12 * (row.length - 1)) / 2;
      for (const o of row) { list[o.i] = { x: x + o.w / 2, y: rows.length === 1 ? 642 : 599 + r * 86 }; x += o.w + 12; }
    });
    return list;
  }, [plan, hard]);

  const [full, setFull] = useState<readonly number[]>([]), [chosen, setChosen] = useState<number | null>(null), [road, setRoad] = useState(false);
  // The same list, readable at once: two fingers may drop two pieces before the next redraw
  const taken = useRef(new Set<number>());
  const pieces = useRef<(PieceHandle | null)[]>([]);
  const cart = usePose(CART_FROM, 304), tray = usePose(0, 0);

  useImperativeHandle(ref, (): PuzzleHandle => ({
    hint() {
      const loose = pieces.current.map(p => p?.hint() ?? null).filter(p => p !== null);
      for (const { at, key } of loose) {
        const i = holes.findIndex((o, n) => !taken.current.has(n) && o.key === key);
        if (i >= 0) return [[at.x, 720], [at.x, at.y, 'tap'], [holes[i].x, holes[i].y, 'drag'], [holes[i].x, holes[i].y, 'tap']] satisfies Stop[];
      }
      // Every loose piece is the wrong way round, so show the turning tap
      return loose.length ? [[loose[0].at.x, 720], [loose[0].at.x, loose[0].at.y, 'tap'], [loose[0].at.x, loose[0].at.y, 'tap']] : [];
    },
    async finish() {
      setRoad(true);
      glide(tray, { o: 0 }, 300);
      sound('cart', 0.8);
      await glide(cart, { x: CART_TO }, 2200);
    },
  }), [holes, cart, tray]);

  const fit = (hole: number) => {
    taken.current.add(hole);
    setFull([...taken.current]);
    setChosen(null);
  };
  const tapGap = (x: number, y: number) => {
    const i = holes.findIndex((o, n) => !taken.current.has(n) && inside([x / k / U, y / k / U], o.shape));
    if (i >= 0 && chosen !== null) pieces.current[chosen]?.goTo(i);
  };
  const gapTap = useTapGesture({ onDeactivate: e => { if (!e.canceled) scheduleOnRN(tapGap, e.x, e.y); } });
  const gaps = holes.map((o, i) => full.includes(i) ? '' : `<g transform="translate(${o.x} ${o.y})"><polygon points="${outline(o.shape, 3.5)}" fill="none" stroke="#ffe9b8" stroke-width="2.5" stroke-dasharray="7 6"/></g>`).join('');
  return (
    <>
      <Scene xml={useMemo(() => backdrop(plan), [plan])} />
      <Scene xml={gaps} />
      <Sprite at={[0, 0]} box={[L, DECK_Y, W, H]} open>
        <GestureDetector gesture={gapTap}><Animated.View style={StyleSheet.absoluteFill} /></GestureDetector>
      </Sprite>
      {road ? <Scene xml={`<rect x="${L - 2}" y="304" width="${W + 4}" height="10" fill="#ffe9b8"/><rect x="${L - 2}" y="311" width="${W + 4}" height="3" fill="#cf9f55"/>`} /> : null}
      <Sprite pose={tray} box={[0, 540, 400, 210]} xml={TRAY} />
      {plan.shapes.map((shape, i) => (
        <Piece key={i} ref={p => { pieces.current[i] = p; }} label={`Piece ${i + 1}${hard ? ', tap to turn' : ''}`}
          shape={shape} turned={plan.turns[i]} colour={plan.paint[i]} home={homes[i]} scale={benchScale(plan.shapes, hard)} hard={hard}
          holes={holes} taken={taken} chosen={chosen === i} frozen={done} onChoose={on => setChosen(on ? i : null)}
          onFit={fit} onSettled={() => { if (taken.current.size === holes.length) onSolved(); }} />
      ))}
      <Cart pose={cart} />
    </>
  );
}

function Cart({ pose }: { pose: ReturnType<typeof usePose> }) {
  const roll = useDerivedValue(() => ((pose.x.value - CART_FROM) / 13) * 57.3);
  const left = usePose(-15, -13), right = usePose(15, -13);
  const [wheels] = useState(() => [{ ...left, r: roll }, { ...right, r: roll }]);
  return (
    <Sprite pose={pose} box={[-40, -66, 90, 68]} xml={CART} open>
      {wheels.map((w, i) => <Sprite key={i} pose={w} box={square(14)} xml={wheel} />)}
    </Sprite>
  );
}

type PieceProps = {
  shape: Shape; turned: number; colour: Paint; home: Place; scale: number; hard: boolean; label: string;
  holes: readonly Hole[]; taken: React.RefObject<Set<number>>; chosen: boolean; frozen: boolean;
  onChoose(on: boolean): void; onFit(hole: number): void; onSettled(): void; ref: Ref<PieceHandle>;
};

function Piece({ shape, turned, colour: [face, edge], home, scale, hard, label, holes, taken, chosen, frozen, onChoose, onFit, onSettled, ref }: PieceProps) {
  const k = useScale();
  // The drawing never changes; only the whole piece turns. "turns" counts the quarter turns so far.
  const pose = usePose(home.x, home.y, scale, turned * 90), turns = useRef(turned);
  const [placed, setPlaced] = useState(false), busy = useRef(false);
  const from = useSharedValue({ x: 0, y: 0 }), dragged = useSharedValue(false), still = useSharedValue(false);

  const settle = async (hole: number) => {
    if (busy.current || taken.current.has(hole)) return;
    busy.current = true; still.set(true);
    const o = holes[hole];
    if (o.key !== keyOf(turn(shape, turns.current))) {
      await glide(pose, { x: o.x, y: o.y, s: 1 }, 160);
      sound('wrong');
      await shake(pose);
      await glide(pose, { x: home.x, y: home.y, s: scale }, 320);
      pose.z.set(0); busy.current = false; still.set(false);
      return;
    }
    onFit(hole);
    setPlaced(true);
    await glide(pose, { x: o.x, y: o.y, s: 1 }, 160);
    pose.z.set(0);
    sound('stone');
    onSettled();
  };
  const tap = async () => {
    if (busy.current) return;
    sound('tap');
    if (!chosen) onChoose(true); else if (!hard) return onChoose(false);
    if (!hard) return;
    busy.current = true; still.set(true);
    turns.current += 1;
    await glide(pose, { r: turns.current * 90 }, 200);
    busy.current = false; still.set(false);
  };
  const drop = async (x: number, y: number) => {
    // The nearest gap wins, but a gap that fits is preferred when two are about as near
    const mine = keyOf(turn(shape, turns.current));
    let best = -1, least = 50;
    holes.forEach((o, i) => {
      const d = Math.hypot(o.x - x, o.y - y) + (o.key === mine ? 0 : 14);
      if (!taken.current.has(i) && d < least) { best = i; least = d; }
    });
    if (best >= 0) return settle(best);
    await glide(pose, { x: home.x, y: home.y, s: scale });
    pose.z.set(0);
  };
  const lifted = (moved: boolean, x: number, y: number) => { if (moved) drop(x, y); else tap(); };

  useImperativeHandle(ref, () => ({
    hint: () => (placed || busy.current ? null : { at: home, key: keyOf(turn(shape, turns.current)) }),
    goTo: settle,
  }));

  const pan = usePanGesture({
    enabled: !placed && !frozen,
    minDistance: 6,
    maxPointers: 1,
    // Measured from where the finger landed. The gesture's own "translation" starts only once it
    // counts as a drag, and on a quick swipe that left the piece far behind the finger.
    onBegin: e => { dragged.set(false); from.set({ x: pose.x.get() - e.absoluteX / k, y: pose.y.get() - e.absoluteY / k }); },
    onActivate: () => { if (still.get()) return; dragged.set(true); pose.s.set(1); pose.z.set(2); },
    onUpdate: e => {
      if (!dragged.get()) return;
      pose.x.set(from.get().x + e.absoluteX / k);
      pose.y.set(from.get().y + e.absoluteY / k);
    },
    onFinalize: () => { if (!still.get()) scheduleOnRN(lifted, dragged.get(), pose.x.get(), pose.y.get()); },
  });

  // The see-through margin r gives small fingers more to hold
  const b = boxOf(shape), r = 15, box = [-(b.w * U) / 2 - r, -(b.h * U) / 2 - r, b.w * U + r * 2, b.h * U + r * 2] as const;
  const art = `<polygon points="${outline(shape)}" fill="${edge}" stroke="${edge}" stroke-width="1"/><polygon points="${outline(shape, 3)}" fill="${face}"/><polygon points="${outline(shape, 9)}" fill="none" stroke="#fff" stroke-opacity="0.6" stroke-width="2.5"/>` +
    (chosen && !placed ? `<polygon points="${outline(shape, -4)}" fill="none" stroke="#fff" stroke-width="5" stroke-linejoin="round"/>` : '');
  return (
    <Sprite pose={pose} box={box} open={!placed}>
      <GestureDetector gesture={pan}>
        <Animated.View style={StyleSheet.absoluteFill} accessible={!placed} accessibilityRole="button" accessibilityLabel={label} accessibilityState={{ selected: chosen }}>
          <Art xml={art} box={box} />
        </Animated.View>
      </GestureDetector>
    </Sprite>
  );
}
