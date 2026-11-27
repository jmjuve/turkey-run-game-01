// The game's rules and state, with no drawing and no browser in it: the turkey, the farmer
// chasing it, ovens, fences and falling knives, corn and feathers, distance, score, lives and
// levels. step() advances one fixed step and returns what happened as bit flags, so the caller
// can react without the world knowing about screens or sound. Nothing here allocates after
// createWorld returns.
import {
  CORN,
  ESCAPE_DISTANCE,
  FARMER,
  FEATHER,
  FENCE,
  FIELD,
  KNIFE,
  LEVEL,
  LIVES,
  OVEN,
  PLAYER,
  POOL_SIZE,
  SCROLL,
} from './config.js';

export const KIND_OVEN = 0;
export const KIND_FENCE = 1;
export const KIND_KNIFE = 2;
export const KIND_CORN = 3;
export const KIND_FEATHER = 4;

export const EVENT_HIT = 1;
export const EVENT_CORN = 2;
export const EVENT_OVER = 4;
export const EVENT_ESCAPED = 8;
export const EVENT_DASH = 16;
export const EVENT_FEATHER = 32;

function overlaps(a, b) {
  return a.x < b.x + b.width && a.x + a.width > b.x && a.y < b.y + b.height && a.y + a.height > b.y;
}

export function createWorld(random) {
  const player = {
    x: 220,
    y: FIELD.groundY - PLAYER.height,
    width: PLAYER.width,
    height: PLAYER.height,
    vy: 0,
    grounded: true,
    invulnerable: 0,
    dashTime: 0,
    dashCooldown: 0,
    dashing: false,
    runPhase: 0,
  };
  const items = [];
  for (let index = 0; index < POOL_SIZE; index += 1) {
    items.push({ active: false, kind: KIND_CORN, x: 0, y: 0, width: 0, height: 0, speed: 0, spin: 0, bob: 0 });
  }
  const particles = [];
  for (let index = 0; index < 160; index += 1) {
    particles.push({ active: false, x: 0, y: 0, vx: 0, vy: 0, life: 0, maxLife: 1, size: 0, kind: 0, hue: 0 });
  }
  const state = {
    player,
    items,
    particles,
    score: 0,
    lives: LIVES,
    level: 1,
    distance: 0,
    elapsed: 0,
    gap: FARMER.startGap,
    scrollX: 0,
    ovenAt: OVEN.spacing,
    fenceAt: FENCE.spacing,
    knifeAt: KNIFE.spacing,
    cornAt: CORN.spacing,
    featherAt: FEATHER.spacing,
    escaped: false,
    caught: false,
    /** 0 = none, 1 = oven, 2 = fence, 3 = knife: what ended the run (for the end screen). */
    caughtBy: 0,
    best: 0,
  };

  function reset() {
    player.x = 220;
    player.y = FIELD.groundY - player.height;
    player.vy = 0;
    player.grounded = true;
    player.invulnerable = 0;
    player.dashTime = 0;
    player.dashCooldown = 0;
    player.dashing = false;
    player.runPhase = 0;
    for (const item of items) item.active = false;
    for (const p of particles) p.active = false;
    state.score = 0;
    state.lives = LIVES;
    state.level = 1;
    state.distance = 0;
    state.elapsed = 0;
    state.gap = FARMER.startGap;
    state.scrollX = 0;
    state.ovenAt = OVEN.spacing;
    state.fenceAt = FENCE.spacing;
    state.knifeAt = KNIFE.spacing;
    state.cornAt = CORN.spacing;
    state.featherAt = FEATHER.spacing;
    state.escaped = false;
    state.caught = false;
    state.caughtBy = 0;
  }

  function freeItem() {
    for (let index = 0; index < items.length; index += 1) if (!items[index].active) return items[index];
    return null;
  }

  function spawn(kind, x, y, width, height, speed) {
    const item = freeItem();
    if (item === null) return;
    item.active = true;
    item.kind = kind;
    item.x = x;
    item.y = y;
    item.width = width;
    item.height = height;
    item.speed = speed;
    item.spin = random() * Math.PI * 2;
    item.bob = random() * Math.PI * 2;
  }

  function spawnBurst(x, y, kind, count, speed) {
    for (let i = 0; i < count; i += 1) {
      const p = particles.find((q) => !q.active);
      if (!p) return;
      p.active = true;
      p.x = x + (random() - 0.5) * 20;
      p.y = y + (random() - 0.5) * 20;
      p.vx = (random() - 0.5) * speed;
      p.vy = -random() * speed * 0.7;
      p.life = 0;
      p.maxLife = 0.5 + random() * 0.6;
      p.size = 3 + random() * 6;
      p.kind = kind;
      p.hue = random();
    }
  }

  /** kind: 0 feather, 1 dust, 2 flame spark, 3 corn sparkle. */
  function burst(x, y, kind, count, speed) {
    spawnBurst(x, y, kind, count, speed);
  }

  function scrollSpeed() {
    return SCROLL.base + SCROLL.perLevel * (state.level - 1);
  }

  function spacing(base, scale, min) {
    return Math.max(min, base * scale ** (state.level - 1));
  }

  /**
   * One fixed step. `move` is -1, 0 or 1 (steer left, still, right), `jump` and `dash` are
   * one-shot presses. With `harmless` set (the title screen's backdrop) things scroll and fall
   * but nothing touches the player and nothing scores.
   */
  function step(dt, move, jump, dash, harmless) {
    let events = 0;
    if (state.escaped || state.caught) return events;
    state.elapsed += dt;
    state.level = Math.min(LEVEL.max, 1 + Math.floor(state.distance / LEVEL.metres));
    const scroll = scrollSpeed();

    // --- player: steer, jump, dash ---
    const steer = player.dashing ? 0 : move * PLAYER.speed;
    player.x = Math.min(FIELD.width - 120, Math.max(60, player.x + steer * dt));
    if (jump && player.grounded) {
      player.vy = -PLAYER.jumpVelocity;
      player.grounded = false;
      burst(player.x + player.width / 2, FIELD.groundY, 1, 6, 120);
    }
    if (dash && player.dashCooldown <= 0 && !player.dashing) {
      player.dashing = true;
      player.dashTime = PLAYER.dashTime;
      player.dashCooldown = PLAYER.dashCooldown;
      player.invulnerable = Math.max(player.invulnerable, PLAYER.dashTime + 0.15);
      if (!harmless) state.gap = Math.min(90, state.gap + FARMER.dashGain);
      events |= EVENT_DASH;
      burst(player.x, player.y + player.height / 2, 0, 10, 260);
    }
    if (player.dashing) {
      player.dashTime -= dt;
      player.x = Math.min(FIELD.width - 120, player.x + PLAYER.dashSpeed * dt);
      if (player.dashTime <= 0) player.dashing = false;
    }
    if (player.dashCooldown > 0) player.dashCooldown -= dt;
    if (!player.grounded) {
      player.vy += PLAYER.gravity * dt;
      player.y += player.vy * dt;
      if (player.y >= FIELD.groundY - player.height) {
        player.y = FIELD.groundY - player.height;
        player.vy = 0;
        player.grounded = true;
        burst(player.x + player.width / 2, FIELD.groundY, 1, 5, 100);
      }
    }
    if (player.invulnerable > 0) player.invulnerable = Math.max(0, player.invulnerable - dt);
    player.runPhase += dt * (player.grounded ? scroll / 28 : 4);

    // --- distance, score, farmer gap ---
    const metres = (scroll * dt) / 14;
    state.distance += metres;
    state.scrollX += scroll * dt;
    if (!harmless) state.score += metres;
    // The farmer gains whenever the turkey is not pulling away: steering left lets him
    // close in fast; cruising holds the gap (the turkey is still running); sprinting right
    // pulls away. Higher levels drain the gap faster whatever you do.
    const pull = move > 0 ? 2.0 : move < 0 ? -2.4 : 1.4;
    const gain = FARMER.gainRate + FARMER.gainPerLevel * (state.level - 1) - pull;
    if (!harmless) state.gap = Math.max(0, Math.min(90, state.gap - gain * dt));

    // --- spawning, keyed to distance so the pattern is the same at any frame rate ---
    state.ovenAt -= metres;
    if (state.ovenAt <= 0) {
      spawn(KIND_OVEN, FIELD.width + 40, FIELD.groundY - OVEN.height, OVEN.width, OVEN.height, scroll);
      state.ovenAt += spacing(OVEN.spacing, OVEN.spacingScale, OVEN.minSpacing) * (0.8 + random() * 0.5);
    }
    state.fenceAt -= metres;
    if (state.fenceAt <= 0) {
      spawn(KIND_FENCE, FIELD.width + 40, FIELD.groundY - FENCE.height, FENCE.width, FENCE.height, scroll);
      state.fenceAt += spacing(FENCE.spacing, FENCE.spacingScale, FENCE.minSpacing) * (0.8 + random() * 0.5);
    }
    state.knifeAt -= metres;
    if (state.knifeAt <= 0) {
      const x = 200 + random() * (FIELD.width - 320);
      spawn(KIND_KNIFE, x, -KNIFE.height, KNIFE.width, KNIFE.height, KNIFE.speed + KNIFE.speedPerLevel * (state.level - 1));
      state.knifeAt += spacing(KNIFE.spacing, KNIFE.spacingScale, KNIFE.minSpacing) * (0.8 + random() * 0.6);
    }
    state.cornAt -= metres;
    if (state.cornAt <= 0) {
      const y = random() < 0.45 ? FIELD.groundY - 150 - random() * 90 : FIELD.groundY - CORN.size - 6;
      spawn(KIND_CORN, FIELD.width + 40, y, CORN.size, CORN.size, scroll);
      state.cornAt += spacing(CORN.spacing, CORN.spacingScale, CORN.minSpacing) * (0.7 + random() * 0.6);
    }
    state.featherAt -= metres;
    if (state.featherAt <= 0) {
      spawn(KIND_FEATHER, FIELD.width + 40, FIELD.groundY - 190 - random() * 120, FEATHER.size, FEATHER.size, scroll);
      state.featherAt += spacing(FEATHER.spacing, FEATHER.spacingScale, FEATHER.minSpacing) * (0.8 + random() * 0.5);
    }

    // --- items: move, collide, expire ---
    for (let index = 0; index < items.length; index += 1) {
      const item = items[index];
      if (!item.active) continue;
      if (item.kind === KIND_KNIFE) {
        item.y += item.speed * dt;
        item.spin += dt * 9;
        if (item.y > FIELD.groundY + 40) {
          item.active = false;
          continue;
        }
      } else {
        item.x -= scroll * dt;
        item.bob += dt * 3;
        if (item.x + item.width < -60) {
          item.active = false;
          continue;
        }
      }
      if (harmless) continue;
      // Forgiving hitboxes: ovens and fences collide on a box shrunk 12 px each side and
      // 10 px off the top, so a jump that visually clears one is never punished for a pixel.
      const box =
        item.kind === KIND_OVEN || item.kind === KIND_FENCE
          ? { x: item.x + 12, y: item.y + 10, width: item.width - 24, height: item.height - 10 }
          : item;
      if (!overlaps(box, player)) continue;
      if (item.kind === KIND_CORN) {
        item.active = false;
        state.score += CORN.points;
        state.gap = Math.min(90, state.gap + FARMER.cornGain);
        burst(item.x + item.width / 2, item.y + item.height / 2, 3, 10, 160);
        events |= EVENT_CORN;
      } else if (item.kind === KIND_FEATHER) {
        item.active = false;
        player.dashCooldown = 0;
        burst(item.x + item.width / 2, item.y + item.height / 2, 0, 12, 180);
        events |= EVENT_FEATHER;
      } else if (player.invulnerable === 0) {
        item.active = false;
        state.lives -= 1;
        state.gap = Math.max(0, state.gap - FARMER.hitLoss);
        player.invulnerable = PLAYER.invulnerable;
        player.vy = -380;
        player.grounded = false;
        burst(player.x + player.width / 2, player.y + player.height / 2, 0, 16, 300);
        events |= EVENT_HIT;
        state.caughtBy = item.kind === KIND_OVEN ? 1 : item.kind === KIND_FENCE ? 2 : 3;
        if (state.lives <= 0) {
          state.caught = true;
          events |= EVENT_OVER;
          break;
        }
      }
    }

    // --- particles ---
    for (const p of particles) {
      if (!p.active) continue;
      p.life += dt;
      if (p.life >= p.maxLife) {
        p.active = false;
        continue;
      }
      p.x += p.vx * dt;
      p.y += p.vy * dt;
      p.vy += (p.kind === 0 ? 60 : 320) * dt;
      p.vx *= 1 - 1.4 * dt;
    }

    // --- caught or escaped? ---
    if (!harmless && !state.caught) {
      if (state.gap <= 0) {
        state.caught = true;
        state.caughtBy = 0;
        events |= EVENT_OVER;
      } else if (state.distance >= ESCAPE_DISTANCE) {
        state.escaped = true;
        state.score += 500;
        events |= EVENT_ESCAPED;
      }
    }
    return events;
  }

  reset();
  return { state, reset, step, burst };
}
