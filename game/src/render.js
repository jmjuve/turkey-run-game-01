// All drawing: the farmyard, the turkey, the farmer, ovens, knives, corn, particles, the HUD
// and every screen. Nothing here changes the rules; it only paints the world's state, scaled
// from the fixed 1280x720 logical field to whatever window the canvas fills.
import { ESCAPE_DISTANCE, FARMER, FIELD, PALETTE, FONT } from './config.js';
import { KIND_CORN, KIND_FEATHER, KIND_FENCE, KIND_KNIFE, KIND_OVEN } from './world.js';

export const SCREEN_TITLE = 0;
export const SCREEN_PLAY = 1;
export const SCREEN_PAUSED = 2;
export const SCREEN_OVER = 3;
export const SCREEN_ESCAPED = 4;

function rr(ctx, x, y, w, h, r) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.arcTo(x + w, y, x + w, y + h, r);
  ctx.arcTo(x + w, y + h, x, y + h, r);
  ctx.arcTo(x, y + h, x, y, r);
  ctx.arcTo(x, y, x + w, y, r);
  ctx.closePath();
}

function ellipse(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, rx, ry, 0, 0, Math.PI * 2);
  ctx.fill();
}

export function createRenderer(canvas) {
  const ctx = canvas.getContext('2d');
  let scale = 1;
  let offsetX = 0;
  let offsetY = 0;

  function resize() {
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.floor(canvas.clientWidth * dpr);
    canvas.height = Math.floor(canvas.clientHeight * dpr);
    scale = Math.min(canvas.width / FIELD.width, canvas.height / FIELD.height);
    offsetX = (canvas.width - FIELD.width * scale) / 2;
    offsetY = (canvas.height - FIELD.height * scale) / 2;
  }

  function transform() {
    ctx.setTransform(scale, 0, 0, scale, offsetX, offsetY);
  }

  /** Client X of the turkey's centre, for pointer steering. */
  function turkeyClientX(state) {
    const rect = canvas.getBoundingClientRect();
    const logical = state.player.x + state.player.width / 2;
    return rect.left + (offsetX + logical * scale) / (window.devicePixelRatio || 1);
  }

  function drawBackground(state, time) {
    const g = ctx.createLinearGradient(0, 0, 0, FIELD.height);
    g.addColorStop(0, PALETTE.skyTop);
    g.addColorStop(0.62, PALETTE.skyBottom);
    g.addColorStop(0.63, PALETTE.hillFar);
    g.addColorStop(1, PALETTE.hillFar);
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);

    // Sun with a slow pulse.
    const pulse = 1 + Math.sin(time * 1.2) * 0.03;
    ctx.fillStyle = PALETTE.sun;
    ellipse(ctx, 1120, 96, 46 * pulse, 46 * pulse);
    ctx.fillStyle = 'rgba(255, 217, 77, 0.25)';
    ellipse(ctx, 1120, 96, 66 * pulse, 66 * pulse);

    // Drifting clouds.
    ctx.fillStyle = PALETTE.cloud;
    for (let i = 0; i < 5; i += 1) {
      const cx = ((i * 317 + 180 - state.scrollX * 0.12) % 1500 + 1500) % 1500 - 110;
      const cy = 60 + i * 34;
      ellipse(ctx, cx, cy, 52, 18);
      ellipse(ctx, cx + 34, cy + 6, 38, 14);
      ellipse(ctx, cx - 36, cy + 8, 32, 12);
    }

    // Rolling hills and the red barn on the horizon.
    ctx.fillStyle = PALETTE.hillFar;
    ctx.beginPath();
    ctx.moveTo(0, 520);
    for (let x = 0; x <= FIELD.width; x += 40) ctx.lineTo(x, 520 + Math.sin((x + state.scrollX * 0.2) * 0.006) * 26);
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.lineTo(0, FIELD.height);
    ctx.closePath();
    ctx.fill();
    const barnX = 980 - ((state.scrollX * 0.35) % 1600);
    drawBarn(barnX, 470);
    ctx.fillStyle = PALETTE.hillNear;
    ctx.beginPath();
    ctx.moveTo(0, 580);
    for (let x = 0; x <= FIELD.width; x += 40) ctx.lineTo(x, 580 + Math.sin((x + state.scrollX * 0.4) * 0.008 + 2) * 18);
    ctx.lineTo(FIELD.width, FIELD.height);
    ctx.lineTo(0, FIELD.height);
    ctx.closePath();
    ctx.fill();

    // Ground: dirt with grass tufts and scrolling fence posts.
    ctx.fillStyle = PALETTE.ground;
    ctx.fillRect(0, FIELD.groundY, FIELD.width, FIELD.height - FIELD.groundY);
    ctx.fillStyle = PALETTE.groundDark;
    for (let x = -((state.scrollX * 1) % 90); x < FIELD.width; x += 90) {
      ctx.fillRect(x, FIELD.groundY + 22, 46, 5);
      ctx.fillRect(x + 20, FIELD.groundY + 46, 52, 5);
    }
    ctx.fillStyle = PALETTE.grass;
    ctx.fillRect(0, FIELD.groundY - 6, FIELD.width, 10);
    ctx.fillStyle = PALETTE.fenceWood;
    for (let x = -((state.scrollX) % 130); x < FIELD.width; x += 130) {
      ctx.fillRect(x, FIELD.groundY - 42, 8, 44);
    }
    ctx.fillRect(0, FIELD.groundY - 38, FIELD.width, 6);
    ctx.fillRect(0, FIELD.groundY - 20, FIELD.width, 6);
  }

  function drawBarn(x, y) {
    ctx.fillStyle = PALETTE.barn;
    ctx.fillRect(x, y, 150, 90);
    ctx.fillStyle = PALETTE.barnRoof;
    ctx.beginPath();
    ctx.moveTo(x - 10, y);
    ctx.lineTo(x + 75, y - 52);
    ctx.lineTo(x + 160, y);
    ctx.closePath();
    ctx.fill();
    ctx.strokeStyle = PALETTE.barnTrim;
    ctx.lineWidth = 4;
    ctx.strokeRect(x + 52, y + 34, 46, 56);
    ctx.beginPath();
    ctx.moveTo(x + 52, y + 34);
    ctx.lineTo(x + 98, y + 90);
    ctx.moveTo(x + 98, y + 34);
    ctx.lineTo(x + 52, y + 90);
    ctx.stroke();
    ctx.fillStyle = PALETTE.barnTrim;
    ctx.fillRect(x + 18, y + 16, 26, 22);
    ctx.fillRect(x + 106, y + 16, 26, 22);
  }

  function drawTurkey(p, time) {
    const cx = p.x + p.width / 2;
    const cy = p.y + p.height / 2;
    const bob = p.grounded ? Math.sin(p.runPhase * 2) * 2 : 0;
    const legSwing = p.grounded ? Math.sin(p.runPhase * 2) * 10 : 6;
    ctx.save();
    if (p.invulnerable > 0 && !p.dashing && Math.floor(time * 14) % 2 === 0) ctx.globalAlpha = 0.45;
    ctx.translate(cx, cy + bob);
    if (p.dashing) ctx.rotate(-0.18);

    // Tail feathers: a fanned, layered plume.
    const tailColors = PALETTE.turkeyTail;
    for (let i = 0; i < 5; i += 1) {
      const angle = -0.9 + i * 0.45;
      ctx.save();
      ctx.rotate(angle);
      ctx.fillStyle = tailColors[i % tailColors.length];
      ctx.beginPath();
      ctx.ellipse(-34, -6, 26, 10, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = 'rgba(255, 240, 200, 0.5)';
      ctx.beginPath();
      ctx.ellipse(-52, -6, 7, 5, 0, 0, Math.PI * 2);
      ctx.fill();
      ctx.restore();
    }
    // Legs, mid-stride.
    ctx.strokeStyle = '#e8a33c';
    ctx.lineWidth = 4;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(-6, 16);
    ctx.lineTo(-6 + legSwing, 30);
    ctx.moveTo(8, 16);
    ctx.lineTo(8 - legSwing, 30);
    ctx.stroke();
    // Body.
    ctx.fillStyle = PALETTE.turkeyBody;
    ellipse(ctx, 0, 2, 30, 24);
    ctx.fillStyle = PALETTE.turkeyDark;
    ellipse(ctx, -4, 10, 22, 14);
    // Wing.
    ctx.fillStyle = '#7a4526';
    ctx.beginPath();
    ctx.ellipse(-2, 4, 18, 11, -0.35, 0, Math.PI * 2);
    ctx.fill();
    // Neck and head.
    ctx.strokeStyle = PALETTE.turkeyBody;
    ctx.lineWidth = 9;
    ctx.beginPath();
    ctx.moveTo(20, -8);
    ctx.quadraticCurveTo(30, -26, 26, -34);
    ctx.stroke();
    ctx.fillStyle = PALETTE.turkeyHead;
    ellipse(ctx, 27, -38, 11, 10);
    // Beak, eye, wattle.
    ctx.fillStyle = PALETTE.turkeyBeak;
    ctx.beginPath();
    ctx.moveTo(36, -40);
    ctx.lineTo(50, -36);
    ctx.lineTo(36, -33);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ellipse(ctx, 30, -41, 2.2, 2.2);
    ctx.fillStyle = PALETTE.wattle;
    ellipse(ctx, 33, -28, 3.5, 6);
    ctx.restore();
  }

  function drawFarmer(state, time) {
    // The farmer runs in from the left; his screen position follows the gap.
    const gapPx = state.gap * 14;
    const fx = state.player.x - 90 - gapPx;
    if (fx < -160) return;
    const fy = FIELD.groundY - 108;
    const run = Math.sin(time * 11) * 8;
    ctx.save();
    ctx.translate(fx, fy);
    // Legs.
    ctx.strokeStyle = PALETTE.farmerOveralls;
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(28, 62);
    ctx.lineTo(28 + run, 104);
    ctx.moveTo(44, 62);
    ctx.lineTo(44 - run, 104);
    ctx.stroke();
    // Overalls and shirt.
    ctx.fillStyle = PALETTE.farmerShirt;
    rr(ctx, 16, 26, 44, 40, 8);
    ctx.fill();
    ctx.fillStyle = PALETTE.farmerOveralls;
    ctx.fillRect(20, 48, 36, 22);
    ctx.fillRect(20, 26, 8, 44);
    ctx.fillRect(48, 26, 8, 44);
    // Arms reaching forward, one gripping a pitchfork.
    ctx.strokeStyle = PALETTE.farmerShirt;
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.moveTo(56, 36);
    ctx.lineTo(76, 26 + run * 0.4);
    ctx.moveTo(18, 36);
    ctx.lineTo(2, 30 - run * 0.4);
    ctx.stroke();
    ctx.strokeStyle = '#8a8f98';
    ctx.lineWidth = 4;
    ctx.beginPath();
    ctx.moveTo(76, 8);
    ctx.lineTo(84, 96);
    ctx.stroke();
    ctx.beginPath();
    ctx.moveTo(70, 8);
    ctx.lineTo(76, -6);
    ctx.moveTo(76, 8);
    ctx.lineTo(82, -6);
    ctx.moveTo(82, 8);
    ctx.lineTo(88, -6);
    ctx.stroke();
    // Head, beard, straw hat.
    ctx.fillStyle = PALETTE.farmerSkin;
    ellipse(ctx, 38, 14, 15, 14);
    ctx.fillStyle = '#e8e0d0';
    ellipse(ctx, 38, 24, 12, 7);
    ctx.fillStyle = '#1d1d1d';
    ellipse(ctx, 44, 12, 2, 2);
    ctx.fillStyle = PALETTE.farmerHat;
    ctx.beginPath();
    ctx.ellipse(38, 2, 24, 6, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillRect(24, -12, 28, 14);
    ctx.restore();
  }

  function drawOven(item, time) {
    const x = item.x;
    const y = item.y;
    ctx.fillStyle = 'rgba(0,0,0,0.18)';
    ellipse(ctx, x + item.width / 2, FIELD.groundY + 4, item.width / 2, 6);
    ctx.fillStyle = PALETTE.ovenBody;
    rr(ctx, x, y, item.width, item.height, 10);
    ctx.fill();
    ctx.fillStyle = '#33333c';
    ctx.fillRect(x + 8, y - 26, 18, 30);
    // Chimney smoke.
    ctx.fillStyle = 'rgba(255,255,255,0.55)';
    for (let i = 0; i < 3; i += 1) {
      const sy = y - 34 - ((time * 22 + i * 18) % 54);
      ellipse(ctx, x + 17 + Math.sin(time * 2 + i) * 5, sy, 7 - i, 6 - i);
    }
    // Oven door with a glowing window.
    ctx.fillStyle = PALETTE.ovenDoor;
    rr(ctx, x + 14, y + 34, item.width - 28, 46, 6);
    ctx.fill();
    const flicker = 0.75 + Math.sin(time * 9 + x) * 0.25;
    ctx.fillStyle = `rgba(255, ${Math.floor(120 + 60 * flicker)}, 0, ${0.75 * flicker})`;
    rr(ctx, x + 22, y + 44, item.width - 44, 26, 4);
    ctx.fill();
    // Flames licking out of the door.
    ctx.fillStyle = PALETTE.flame[Math.floor(time * 8 + x) % 3];
    ctx.beginPath();
    ctx.moveTo(x + 30, y + 70);
    ctx.quadraticCurveTo(x + 38, y + 44, x + 48, y + 70);
    ctx.quadraticCurveTo(x + 58, y + 48, x + 66, y + 70);
    ctx.closePath();
    ctx.fill();
    // Dials and a warning sign.
    ctx.fillStyle = '#c9ced6';
    ellipse(ctx, x + 24, y + 16, 5, 5);
    ellipse(ctx, x + 44, y + 16, 5, 5);
    ctx.fillStyle = '#ffd23c';
    ctx.beginPath();
    ctx.moveTo(x + 66, y + 8);
    ctx.lineTo(x + 84, y + 8);
    ctx.lineTo(x + 75, y + 24);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = '#1d1d1d';
    ctx.font = 'bold 13px ' + FONT;
    ctx.textAlign = 'center';
    ctx.fillText('!', x + 75, y + 21);
  }

  function drawFence(item) {
    ctx.fillStyle = 'rgba(0,0,0,0.15)';
    ellipse(ctx, item.x + item.width / 2, FIELD.groundY + 4, item.width / 2, 5);
    ctx.fillStyle = PALETTE.fenceWood;
    ctx.fillRect(item.x, item.y + 8, item.width, 10);
    ctx.fillRect(item.x, item.y + 30, item.width, 10);
    for (const px of [item.x + 4, item.x + item.width / 2 - 4, item.x + item.width - 12]) {
      ctx.fillRect(px, item.y, 8, item.height);
    }
    ctx.fillStyle = '#a8763e';
    ctx.fillRect(item.x, item.y + 8, item.width, 3);
  }

  function drawKnife(item) {
    ctx.save();
    ctx.translate(item.x + item.width / 2, item.y + item.height / 2);
    ctx.rotate(item.spin);
    ctx.fillStyle = PALETTE.knifeBlade;
    ctx.beginPath();
    ctx.moveTo(-6, -32);
    ctx.lineTo(6, -32);
    ctx.lineTo(2, 6);
    ctx.lineTo(-2, 6);
    ctx.closePath();
    ctx.fill();
    ctx.fillStyle = 'rgba(255,255,255,0.7)';
    ctx.fillRect(-4, -30, 2, 30);
    ctx.fillStyle = PALETTE.knifeHandle;
    rr(ctx, -6, 6, 12, 20, 4);
    ctx.fill();
    ctx.restore();
  }

  function drawCorn(item, time) {
    const bobY = Math.sin(item.bob) * 4;
    ctx.save();
    ctx.translate(item.x + item.width / 2, item.y + item.height / 2 + bobY);
    ctx.rotate(Math.sin(time * 2 + item.x) * 0.15);
    ctx.fillStyle = PALETTE.cornHusk;
    ctx.beginPath();
    ctx.moveTo(-12, 8);
    ctx.quadraticCurveTo(-20, 18, -8, 16);
    ctx.moveTo(12, 8);
    ctx.quadraticCurveTo(20, 18, 8, 16);
    ctx.fill();
    ctx.fillStyle = PALETTE.corn;
    ellipse(ctx, 0, -2, 11, 15);
    ctx.fillStyle = '#d9a521';
    for (let r = -1; r <= 1; r += 1) {
      ctx.fillRect(r * 6 - 1, -14, 2, 24);
    }
    ctx.restore();
  }

  function drawFeather(item, time) {
    const bobY = Math.sin(item.bob) * 6;
    ctx.save();
    ctx.translate(item.x + item.width / 2, item.y + item.height / 2 + bobY);
    ctx.rotate(Math.sin(time * 1.5) * 0.4);
    ctx.fillStyle = PALETTE.feather;
    ctx.beginPath();
    ctx.ellipse(0, 0, 7, 14, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#c9b98a';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(0, -12);
    ctx.lineTo(0, 16);
    ctx.stroke();
    ctx.restore();
  }

  function drawParticles(state) {
    for (const p of state.particles) {
      if (!p.active) continue;
      const alpha = 1 - p.life / p.maxLife;
      if (p.kind === 0) {
        ctx.fillStyle = `rgba(245, 234, 214, ${alpha})`;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 6);
        ctx.beginPath();
        ctx.ellipse(0, 0, p.size, p.size * 0.45, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      } else if (p.kind === 1) {
        ctx.fillStyle = `rgba(190, 150, 100, ${alpha * 0.8})`;
        ellipse(ctx, p.x, p.y, p.size * 0.6, p.size * 0.6);
      } else if (p.kind === 2) {
        ctx.fillStyle = `rgba(255, ${Math.floor(140 + 80 * p.hue)}, 0, ${alpha})`;
        ellipse(ctx, p.x, p.y, p.size * 0.5, p.size * 0.5);
      } else {
        ctx.fillStyle = `rgba(255, 210, 60, ${alpha})`;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(p.life * 8);
        ctx.fillRect(-p.size / 2, -p.size / 2, p.size, p.size);
        ctx.restore();
      }
    }
  }

  function drawItems(state, time) {
    for (const item of state.items) {
      if (!item.active) continue;
      if (item.kind === KIND_OVEN) drawOven(item, time);
      else if (item.kind === KIND_FENCE) drawFence(item);
      else if (item.kind === KIND_KNIFE) drawKnife(item);
      else if (item.kind === KIND_CORN) drawCorn(item, time);
      else if (item.kind === KIND_FEATHER) drawFeather(item, time);
    }
  }

  function heart(x, y, filled, s) {
    ctx.save();
    ctx.translate(x, y);
    ctx.scale(s, s);
    ctx.fillStyle = filled ? '#ff5a4e' : 'rgba(255,255,255,0.25)';
    ctx.beginPath();
    ctx.moveTo(0, 6);
    ctx.bezierCurveTo(-10, -4, -5, -12, 0, -6);
    ctx.bezierCurveTo(5, -12, 10, -4, 0, 6);
    ctx.fill();
    ctx.restore();
  }

  function drawHUD(state) {
    // Top bar.
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, 16, 14, 560, 64, 12);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelBorder;
    ctx.lineWidth = 2;
    rr(ctx, 16, 14, 560, 64, 12);
    ctx.stroke();
    ctx.fillStyle = PALETTE.text;
    ctx.textAlign = 'left';
    ctx.font = 'bold 24px ' + FONT;
    ctx.fillText(`SCORE  ${Math.floor(state.score)}`, 34, 42);
    ctx.font = '20px ' + FONT;
    ctx.fillStyle = PALETTE.muted;
    ctx.fillText(`${Math.floor(state.distance)} m  ·  LEVEL ${state.level}`, 34, 66);
    // Distance to the forest.
    const progress = Math.min(1, state.distance / ESCAPE_DISTANCE);
    ctx.fillStyle = 'rgba(20,16,10,0.72)';
    rr(ctx, 592, 14, 300, 64, 12);
    ctx.fill();
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 15px ' + FONT;
    ctx.fillText('FOREST — ESCAPE!', 608, 34);
    ctx.fillStyle = 'rgba(255,255,255,0.25)';
    rr(ctx, 608, 44, 268, 14, 7);
    ctx.fill();
    ctx.fillStyle = PALETTE.good;
    rr(ctx, 608, 44, 268 * progress, 14, 7);
    ctx.fill();
    // Lives + dash.
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, 908, 14, 356, 64, 12);
    ctx.fill();
    for (let i = 0; i < 3; i += 1) heart(946 + i * 30, 46, i < state.lives, 1.5);
    const dashReady = state.player.dashCooldown <= 0;
    ctx.fillStyle = dashReady ? PALETTE.good : 'rgba(255,255,255,0.25)';
    rr(ctx, 1040, 34, 200, 16, 8);
    ctx.fill();
    if (!dashReady) {
      ctx.fillStyle = '#ffd23c';
      rr(ctx, 1040, 34, 200 * (1 - state.player.dashCooldown / 2.2), 16, 8);
      ctx.fill();
    }
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 14px ' + FONT;
    ctx.fillText(dashReady ? 'DASH READY (SHIFT)' : 'DASH…', 1040, 28);
    // Farmer warning.
    if (state.gap <= FARMER.warnGap) {
      const blink = Math.floor(performance.now() / 180) % 2 === 0;
      ctx.fillStyle = blink ? PALETTE.danger : 'rgba(255,90,78,0.55)';
      ctx.font = 'bold 30px ' + FONT;
      ctx.textAlign = 'center';
      ctx.fillText('⚠ THE FARMER IS RIGHT BEHIND YOU! ⚠', FIELD.width / 2, 130);
      ctx.textAlign = 'left';
    }
  }

  function panel(x, y, w, h) {
    ctx.fillStyle = PALETTE.panel;
    rr(ctx, x, y, w, h, 18);
    ctx.fill();
    ctx.strokeStyle = PALETTE.panelBorder;
    ctx.lineWidth = 3;
    rr(ctx, x, y, w, h, 18);
    ctx.stroke();
  }

  function drawTitle(state, best, time) {
    drawBackground(state, time);
    drawItems(state, time);
    drawTurkey(state.player, time);
    panel(290, 92, 700, 420);
    ctx.textAlign = 'center';
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 64px ' + FONT;
    ctx.fillText("GOBBLE'S", 640, 178);
    ctx.fillStyle = PALETTE.text;
    ctx.fillText('GREAT ESCAPE', 640, 244);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '22px ' + FONT;
    ctx.fillText('Thanksgiving is coming. The farmer is coming faster.', 640, 288);
    ctx.fillText('Run 1,000 m to the forest — dodge the ovens, the fences', 640, 320);
    ctx.fillText('and the falling carving knives. Grab corn, dash with SHIFT.', 640, 352);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 26px ' + FONT;
    const blink = Math.floor(time * 1.6) % 2 === 0;
    if (blink) ctx.fillText('PRESS SPACE OR CLICK TO START', 640, 412);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '18px ' + FONT;
    ctx.fillText('← → / A D steer · ↑ / W / SPACE jump · SHIFT or right-click dash · P pause', 640, 452);
    ctx.fillText('Mouse: move to steer, click to jump', 640, 480);
    if (best > 0) {
      ctx.fillStyle = '#ffd23c';
      ctx.font = 'bold 20px ' + FONT;
      ctx.fillText(`BEST SCORE: ${Math.floor(best)}`, 640, 512 - 8);
    }
    ctx.textAlign = 'left';
  }

  function drawPaused() {
    ctx.fillStyle = 'rgba(10, 8, 5, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(440, 250, 400, 180);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 44px ' + FONT;
    ctx.fillText('PAUSED', 640, 322);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '20px ' + FONT;
    ctx.fillText('Press P or SPACE to keep running', 640, 366);
    ctx.textAlign = 'left';
  }

  function drawOver(state, best) {
    ctx.fillStyle = 'rgba(20, 8, 5, 0.62)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(330, 120, 620, 440);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.danger;
    ctx.font = 'bold 58px ' + FONT;
    ctx.fillText('CAUGHT!', 640, 206);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '24px ' + FONT;
    const cause =
      state.caughtBy === 1
        ? 'You tripped into the oven — dinner is served.'
        : state.caughtBy === 2
          ? 'You tangled in the fence and the farmer caught up.'
          : state.caughtBy === 3
            ? 'A carving knife found its mark.'
            : 'The farmer grabbed you by the tail feathers!';
    ctx.fillText(cause, 640, 252);
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 30px ' + FONT;
    ctx.fillText(`SCORE ${Math.floor(state.score)}  ·  ${Math.floor(state.distance)} m`, 640, 312);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '20px ' + FONT;
    ctx.fillText(`Best score: ${Math.floor(best)}`, 640, 348);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 24px ' + FONT;
    ctx.fillText('PRESS SPACE OR CLICK TO TRY AGAIN', 640, 420);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '18px ' + FONT;
    ctx.fillText('Tip: corn pushes the farmer back — dash through tight spots.', 640, 500);
    ctx.textAlign = 'left';
  }

  function drawEscaped(state, best) {
    ctx.fillStyle = 'rgba(8, 20, 8, 0.55)';
    ctx.fillRect(0, 0, FIELD.width, FIELD.height);
    panel(330, 120, 620, 440);
    ctx.textAlign = 'center';
    ctx.fillStyle = PALETTE.good;
    ctx.font = 'bold 54px ' + FONT;
    ctx.fillText('YOU ESCAPED!', 640, 206);
    ctx.fillStyle = PALETTE.text;
    ctx.font = '24px ' + FONT;
    ctx.fillText('1,000 m of farmyard behind you — the forest is yours.', 640, 252);
    ctx.fillText('No turkey dinner this Thanksgiving!', 640, 286);
    ctx.fillStyle = '#ffd23c';
    ctx.font = 'bold 30px ' + FONT;
    ctx.fillText(`SCORE ${Math.floor(state.score)}  ·  +500 ESCAPE BONUS`, 640, 342);
    ctx.fillStyle = PALETTE.muted;
    ctx.font = '20px ' + FONT;
    ctx.fillText(`Best score: ${Math.floor(best)}`, 640, 378);
    ctx.fillStyle = PALETTE.text;
    ctx.font = 'bold 24px ' + FONT;
    ctx.fillText('PRESS SPACE OR CLICK TO RUN AGAIN', 640, 448);
    ctx.textAlign = 'left';
  }

  function draw(state, screen, best, time) {
    resize();
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#11141b';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    transform();
    const t = time ?? performance.now() / 1000;
    if (screen === SCREEN_TITLE) {
      drawTitle(state, best, t);
      return;
    }
    drawBackground(state, t);
    drawItems(state, t);
    drawFarmer(state, t);
    drawTurkey(state.player, t);
    drawParticles(state);
    drawHUD(state);
    if (screen === SCREEN_PAUSED) drawPaused();
    else if (screen === SCREEN_OVER) drawOver(state, best);
    else if (screen === SCREEN_ESCAPED) drawEscaped(state, best);
  }

  return { draw, turkeyClientX };
}
