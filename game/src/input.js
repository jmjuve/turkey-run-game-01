// Keyboard and mouse input. Held keys (and the pointer's horizontal position) steer the
// turkey; one-shot presses (jump, dash, start/restart, pause) are queued as bit flags and
// taken once by the loop, so a press between two frames is never lost and never counted twice.
export const ACTION_CONFIRM = 1;
export const ACTION_PAUSE = 2;
export const ACTION_JUMP = 4;
export const ACTION_DASH = 8;

const LEFT = new Set(['ArrowLeft', 'KeyA']);
const RIGHT = new Set(['ArrowRight', 'KeyD']);
const JUMP = new Set(['ArrowUp', 'KeyW', 'Space']);
const DASH = new Set(['ShiftLeft', 'ShiftRight', 'KeyS', 'ArrowDown']);
const CONFIRM = new Set(['Enter']);
const PAUSE = new Set(['KeyP', 'Escape']);

export function createInput(target) {
  let left = false;
  let right = false;
  let actions = 0;
  /** Pointer steering: -1, 0 or 1, from where the mouse sits relative to the turkey. */
  let pointerSteer = 0;
  let pointerX = null;

  window.addEventListener('keydown', (event) => {
    if (LEFT.has(event.code)) left = true;
    else if (RIGHT.has(event.code)) right = true;
    else if (JUMP.has(event.code)) {
      if (!event.repeat) actions |= ACTION_JUMP | ACTION_CONFIRM;
    } else if (DASH.has(event.code)) {
      if (!event.repeat) actions |= ACTION_DASH;
    } else if (CONFIRM.has(event.code)) {
      if (!event.repeat) actions |= ACTION_CONFIRM;
    } else if (PAUSE.has(event.code)) {
      if (!event.repeat) actions |= ACTION_PAUSE;
    } else return;
    event.preventDefault();
  });
  window.addEventListener('keyup', (event) => {
    if (LEFT.has(event.code)) left = false;
    else if (RIGHT.has(event.code)) right = false;
  });
  // A key released while the tab is hidden never sends keyup: let go of everything on blur.
  window.addEventListener('blur', () => {
    left = false;
    right = false;
    pointerSteer = 0;
    pointerX = null;
  });

  // Mouse: moving the pointer steers the turkey toward it; a click jumps (and starts the
  // game from a title or end screen); a right-click dashes.
  target.addEventListener('pointermove', (event) => {
    pointerX = event.clientX;
  });
  target.addEventListener('pointerdown', (event) => {
    if (event.button === 2) {
      actions |= ACTION_DASH;
    } else {
      actions |= ACTION_JUMP | ACTION_CONFIRM;
    }
  });
  target.addEventListener('contextmenu', (event) => event.preventDefault());

  return {
    /** -1 for left, 1 for right, 0 for neither or both; pointer steers when no key is held. */
    direction(turkeyScreenX) {
      const keys = (right ? 1 : 0) - (left ? 1 : 0);
      if (keys !== 0) return keys;
      if (pointerX === null || turkeyScreenX === null) return 0;
      if (pointerX > turkeyScreenX + 70) return 1;
      if (pointerX < turkeyScreenX - 70) return -1;
      return 0;
    },
    /** The one-shot presses since the last call, as ACTION_* flags. */
    takeActions() {
      const taken = actions;
      actions = 0;
      return taken;
    },
  };
}
