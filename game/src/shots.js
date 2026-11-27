// The screenshot scenes behind ?shot=start|play|end|escaped. Each one plays the real rules
// forward from a fresh world for a fixed number of steps, steered by a simple autopilot (jump
// over what is coming, steer clear of falling knives, chase the nearest corn), so the frame is
// what a short game really looks like and the same seed always gives the same frame.
import { STEP } from './config.js';
import { SCREEN_ESCAPED, SCREEN_OVER, SCREEN_PLAY, SCREEN_TITLE } from './render.js';
import { EVENT_ESCAPED, EVENT_OVER, KIND_CORN, KIND_KNIFE } from './world.js';

const START_SECONDS = 5;
const PLAY_SECONDS = 24;
const END_LIMIT_SECONDS = 600;
/** How far ahead, in px, the autopilot looks for a ground obstacle it must jump. */
const JUMP_LOOKAHEAD = 260;

function autopilot(state, careless) {
  const p = state.player;
  const pcx = p.x + p.width / 2;
  let move = 0;
  let jump = false;
  let nearestGround = null;
  let nearestKnife = null;
  let nearestCorn = null;
  for (const item of state.items) {
    if (!item.active) continue;
    if (item.kind === KIND_KNIFE) {
      if (item.y < p.y && (nearestKnife === null || item.y > nearestKnife.y)) nearestKnife = item;
      continue;
    }
    if (item.kind === KIND_CORN) {
      if (nearestCorn === null || item.x < nearestCorn.x) nearestCorn = item;
      continue;
    }
    if (item.x + item.width < p.x || item.x > p.x + JUMP_LOOKAHEAD + 120) continue;
    if (nearestGround === null || item.x < nearestGround.x) nearestGround = item;
  }
  if (nearestGround && nearestGround.x - (p.x + p.width) < (careless ? 110 : JUMP_LOOKAHEAD) && p.grounded) jump = true;
  // Dodge a falling knife: step away from where it will land.
  if (nearestKnife && nearestKnife.y > -40 && nearestKnife.y < p.y - 40) {
    const kx = nearestKnife.x + nearestKnife.width / 2;
    if (Math.abs(kx - pcx) < 110) move = kx > pcx ? -1 : 1;
  }
  // Otherwise drift toward the nearest corn.
  if (move === 0 && nearestCorn) {
    const ccx = nearestCorn.x + nearestCorn.width / 2;
    if (ccx > pcx + 30) move = 1;
    else if (ccx < pcx - 30) move = -1;
  }
  return { move, jump, dash: false };
}

/**
 * Set `world` to the named scene (start, play, end or escaped; any other name is start) and
 * return the screen to draw over it and the best score to show.
 */
export function stageShot(name, world) {
  world.reset();
  if (name !== 'play' && name !== 'end' && name !== 'escaped') {
    for (let index = 0; index < START_SECONDS / STEP; index += 1) world.step(STEP, 0, false, false, true);
    return { screen: SCREEN_TITLE, best: 0 };
  }
  const limit = name === 'play' ? PLAY_SECONDS : END_LIMIT_SECONDS;
  const careless = name === 'end';
  let events = 0;
  for (let index = 0; index < limit / STEP; index += 1) {
    const a = autopilot(world.state, careless);
    events = world.step(STEP, a.move, a.jump, a.dash, false);
    if (events & EVENT_OVER) break;
    if (events & EVENT_ESCAPED) break;
  }
  if (world.state.escaped) return { screen: SCREEN_ESCAPED, best: world.state.score };
  if (world.state.caught) return { screen: SCREEN_OVER, best: world.state.score };
  return { screen: SCREEN_PLAY, best: world.state.score };
}
