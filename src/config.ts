import type { AppConfig } from './shared';
import { Bridge } from './Bridge';
import { boardScene, defs, pier, playersScene, row, scene, stand, wall } from './scenery';

const edge = 'star' as const;
export const config: AppConfig = {
  saveKey: 'bridge-repair.family',
  look: { ink: '#15393d', ground: '#ffdf6b', onInk: '#fff6d2', sun: '#fff', sunCore: '#ffd034', arc: '#fff', btn: '#fff', btnEdge: '#3b9a9a', btnInk: '#15595d', defs },
  mix: { water: 0.55, wind: 0.3 },
  scene,
  play: { edge, Puzzle: Bridge, cheer: ['#e74f8a', '#fff', '#ffb92e', '#7c56b8'], solvedAt: [200, 300] },
  board: { edge, scene: boardScene, podium: pier, row },
  players: { edge, scene: playersScene, structure: wall, spots: [[108, 330], [292, 330], [108, 546], [292, 546]], stand },
};
