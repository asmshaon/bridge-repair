/** Everything drawn in Bridge repair: plants, water and stone. No animals, people or faces. */
import { cypress, petals, star } from './shared/art';

const bush = (x: number, y: number, s: number, c: string, l: string) => `<g transform="translate(${x} ${y}) scale(${s})"><path fill="${c}" d="M-46 0C-60 -22 -40 -40 -26 -36C-22 -58 12 -62 20 -42C42 -46 56 -20 44 0Z"/><path fill="${l}" d="M-38 -8C-46 -22 -34 -32 -22 -29C-18 -46 4 -50 12 -38C-4 -38 -14 -30 -16 -18C-26 -22 -36 -18 -38 -8Z"/></g>`;
const reeds = (x: number, y: number) => [-14, -5, 4, 13].map((a, i) => `<path fill="${i % 2 ? '#3f9150' : '#2f7a45'}" d="M${x + a - 3} ${y}Q${x + a} ${y - 24} ${x + a * 1.9} ${y - 44 - i % 2 * 12}Q${x + a + 6} ${y - 22} ${x + a + 4} ${y}Z"/>`).join('');
const bricks = Array.from({ length: 5 }, (_, r) => Array.from({ length: 12 }, (_, c) => `<rect x="${44 + c * 28 - r % 2 * 14}" y="${400 + r * 18}" width="25" height="15" rx="3" fill="${(r * 5 + c * 3) % 4 ? '#f3d79c' : '#e8c27c'}"/>`).join('')).join('');

/** The flower cart. Its wheels are separate, because they turn. */
export const wheel = '<circle r="13" fill="#5f2d1a"/><circle r="9.5" fill="#ffdf6b"/>' + [0, 45, 90, 135].map(a => `<path stroke="#5f2d1a" stroke-width="2.6" transform="rotate(${a})" d="M-10 0H10"/>`).join('') + '<circle r="3.2" fill="#5f2d1a"/>';
export const CART = `
    <g transform="translate(0 -34)">${([[-20, -8, '#e74f8a'], [-7, -17, '#fff'], [8, -13, '#ef5a4c'], [20, -6, '#fff'], [-13, 0, '#ffb92e'], [3, -2, '#e74f8a'], [14, 2, '#ffb92e']] as const).map(([a, b, c]) => petals(a - 6, b + 7, 2, 12, 5, '#3f9150') + petals(a, b, 7, 11, 5, c) + `<circle cx="${a}" cy="${b}" r="3" fill="#ffdf6b"/>`).join('')}</g>
    <path fill="#9c4a2a" d="M-32 -34H32L26 -10H-26Z"/><path fill="#7d3519" d="M-30 -24H30L26 -10H-26Z"/><path stroke="#9c4a2a" stroke-width="5" stroke-linecap="round" d="M30 -28L44 -33"/>`;


/** Gradients and clip paths used below. */
export const defs = `<linearGradient id="noon" x1="0" y1="-60" x2="0" y2="300" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#3fb9c4"/><stop offset="1" stop-color="#d4f4e2"/></linearGradient>
<linearGradient id="river" x1="0" y1="440" x2="0" y2="600" gradientUnits="userSpaceOnUse"><stop offset="0" stop-color="#1a7fa0"/><stop offset="1" stop-color="#35a9c4"/></linearGradient>
<clipPath id="pier"><path d="M50 398H350V600H318C318 520 280 432 200 432C120 432 82 520 82 600H50Z"/></clipPath>`;

/** Behind the puzzle: hills, the river and the broken bridge. */
export const scene = `<rect x="-600" y="-400" width="1600" height="900" fill="url(#noon)"/>
<path fill="#a9dcc4" d="M-600 220C-300 150 -120 230 0 196C90 170 150 208 220 200C300 190 350 150 440 186C560 230 700 150 1000 210V600H-600Z"/>
<path fill="#7cc29a" d="M-600 262C-260 220 -80 268 40 244C140 226 220 262 300 246C400 226 600 280 1000 240V600H-600Z"/>
${cypress(118, 262, 50, '#57a682', '#458e72', '#5b5a45')}${cypress(136, 264, 66, '#57a682', '#458e72', '#5b5a45')}${cypress(272, 262, 58, '#57a682', '#458e72', '#5b5a45')}
<path fill="#5cae6f" d="M-600 300C-200 280 60 296 200 290C340 284 600 300 1000 292V600H-600Z"/>
<rect x="60" y="312" width="280" height="300" fill="#2f8f7a"/>
<rect x="60" y="440" width="280" height="180" fill="url(#river)"/>
<g clip-path="url(#pier)"><rect x="40" y="390" width="320" height="220" fill="#cf9f55"/>${bricks}</g>
<path fill="none" stroke="#b98643" stroke-width="16" d="M82 604C82 520 120 432 200 432C280 432 318 520 318 604"/>
<path fill="none" stroke="#ffe9b8" stroke-width="11" stroke-dasharray="17 4" d="M82 604C82 520 120 432 200 432C280 432 318 520 318 604"/>
<path fill="#6d8c46" d="M-600 312H71V400H78V560H-600ZM1000 312H329V400H322V560H1000Z"/>
<path fill="#5a7539" d="M44 312H71V400H78V560H40C52 480 36 400 44 312ZM356 312H329V400H322V560H360C348 480 364 400 356 312Z"/>
<path fill="#8ecb5b" d="M-600 304H71V318C40 326 20 316 -20 324C-200 318 -400 330 -600 318ZM1000 304H329V318C360 326 380 316 420 324C600 318 800 330 1000 318Z"/>
<path fill="#35a9c4" d="M-600 560C-200 540 40 560 90 548H310C360 560 600 540 1000 560V1200H-600Z"/>
<path fill="none" stroke="#9fe0e6" stroke-width="5" stroke-linecap="round" d="M140 520H186M214 536H262M110 556H150M250 566H300M-10 590H30M374 584H420"/>
${reeds(24, 580)}${reeds(380, 582)}
${bush(-10, 308, 0.7, '#3f9150', '#6bbd62')}${bush(408, 308, 0.8, '#3f9150', '#6bbd62')}
`;

// ---------- leader board: stone piers over the river ----------
export const pier = (x: number, y: number, i: number) => {
  const w = 122, rows = Math.ceil((412 - y) / 18);
  let s = `<rect x="${x - w / 2}" y="${y}" width="${w}" height="${412 - y}" fill="#cf9f55"/>`;
  for (let r = 0; r < rows; r++) for (let c = 0; c < (r % 2 ? 5 : 4); c++) {
    const left = r % 2 ? c * 30.5 - 15 : c * 30.5, a = Math.max(left, 0), z = Math.min(left + 30.5, w), h = Math.min(15, 412 - y - r * 18 - 2);
    if (h > 3) s += `<rect x="${x - w / 2 + a + 1.5}" y="${y + r * 18 + 2}" width="${z - a - 3}" height="${h}" rx="3" fill="${(r * 5 + c * 3 + i) % 4 ? '#f3d79c' : '#e8c27c'}"/>`;
  }
  const pot = (a: number, c: string) => petals(x + a, y - 12, 7, 11, 5, c) + `<circle cx="${x + a}" cy="${y - 12}" r="3" fill="#ffdf6b"/>`;
  return s + `<rect x="${x - w / 2 - 3}" y="${y - 6}" width="${w + 6}" height="11" rx="4" fill="#ffe9b8"/>${pot(-46, '#ef5a4c')}${pot(46, '#fff')}`;
};
export const boardScene = `<rect x="-600" y="-400" width="1600" height="900" fill="url(#noon)"/>
    <path fill="#a9dcc4" d="M-600 250C-300 180 -120 260 0 226C90 200 150 238 220 230C300 220 350 180 440 216C560 260 700 180 1000 240V600H-600Z"/>
    <path fill="#7cc29a" d="M-600 312C-260 270 -80 318 40 294C140 276 220 312 300 296C400 276 600 330 1000 290V600H-600Z"/>
    ${cypress(134, 316, 60, '#57a682', '#458e72', '#5b5a45')}${cypress(270, 316, 74, '#57a682', '#458e72', '#5b5a45')}${cypress(288, 318, 52, '#57a682', '#458e72', '#5b5a45')}
    <path fill="#5cae6f" d="M-600 364C-200 344 60 360 200 354C340 348 600 364 1000 356V600H-600Z"/>
    <rect x="-600" y="404" width="1600" height="900" fill="#2794b4"/><path fill="#1a7fa0" d="M-600 404H1000V416H-600Z"/>
    <path fill="none" stroke="#6cc9d8" stroke-width="5" stroke-linecap="round" d="M-30 500H12M392 546H440M-40 640H6M394 690H430M120 752H176M250 758H300"/>${reeds(-6, 424)}${reeds(408, 424)}`;
export const row = (me: boolean, h: number) => `<rect x="-184" y="${-h / 2 + 4}" width="368" height="${h}" rx="13" fill="#0f6783"/><rect x="-184" y="${-h / 2}" width="368" height="${h}" rx="13" fill="${me ? '#ffdf6b' : '#fff6dc'}"/>`;

// ---------- who is playing: a bridge with an arch for each child ----------
export const wall = (() => {
  let t = '<rect x="14" y="204" width="372" height="436" fill="#cf9f55"/>';
  for (let r = 0; r < 24; r++) for (let c = 0; c < 13; c++) {
    const x = Math.max(14 + c * 31 - r % 2 * 15.5, 14), z = Math.min(14 + (c + 1) * 31 - r % 2 * 15.5, 386);
    if (z - x > 5) t += `<rect x="${x + 1.5}" y="${208 + r * 18}" width="${z - x - 3}" height="15" rx="3" fill="${(r * 5 + c * 3) % 4 ? '#f3d79c' : '#e8c27c'}"/>`;
  }
  const flower = (x: number, c: string) => petals(x, 190, 7, 12, 5.5, c) + `<circle cx="${x}" cy="190" r="3.2" fill="#ffdf6b"/>`;
  return t + `<rect x="6" y="198" width="388" height="13" rx="5" fill="#ffe9b8"/><rect x="10" y="415" width="380" height="11" rx="4" fill="#ffe9b8"/>${flower(34, '#ef5a4c')}${flower(62, '#fff')}${flower(90, '#e74f8a')}<g transform="translate(316 199)">${CART}<g transform="translate(-15 -13)">${wheel}</g><g transform="translate(15 -13)">${wheel}</g></g>`;
})();
export const stand = (x: number, y: number) => { const d = `M${x - 66} ${y + 78}V${y - 12}A66 66 0 0 1 ${x + 66} ${y - 12}V${y + 78}Z`; return `<path d="${d}" fill="none" stroke="#b98643" stroke-width="17"/><path d="${d}" fill="none" stroke="#ffe9b8" stroke-width="12" stroke-dasharray="18 4"/><path d="${d}" fill="#1c8c93"/><path fill="#14747b" d="M${x - 66} ${y + 78}V${y - 12}A66 66 0 0 1 ${x} ${y - 78}A78 78 0 0 0 ${x - 50} ${y - 4}V${y + 78}Z"/>`; };
export const playersScene = `<rect x="-600" y="-400" width="1600" height="1100" fill="url(#noon)"/>
    <circle cx="92" cy="104" r="62" fill="url(#sunGlow)"/><polygon points="${star(92, 104, 34)}" fill="var(--sun)"/><circle cx="92" cy="104" r="22" fill="var(--sun-core)"/>
    <path fill="#a9dcc4" d="M-600 330C-300 250 -120 350 0 306C90 280 150 318 220 310C300 300 350 260 440 296C560 340 700 260 1000 320V800H-600Z"/>
    <path fill="#7cc29a" d="M-600 452C-260 400 -80 468 40 440C140 420 220 460 300 444C400 420 600 480 1000 436V800H-600Z"/>
    <path fill="#5cae6f" d="M-600 566C-200 540 60 560 200 552C340 546 600 566 1000 556V800H-600Z"/>
    <rect x="-600" y="628" width="1600" height="900" fill="#2794b4"/><path fill="#1a7fa0" d="M-600 628H1000V640H-600Z"/>
    <path fill="none" stroke="#6cc9d8" stroke-width="5" stroke-linecap="round" d="M40 676H96M250 668H290M150 712H214M322 720H372M-20 744H40"/>${reeds(4, 652)}${reeds(396, 652)}`;
