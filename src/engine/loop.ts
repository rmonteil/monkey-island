const STEP = 1000 / 60;

/**
 * Fixed-timestep update (deterministic animation speed) with rendering once
 * per animation frame. Pauses naturally when the tab is hidden.
 */
export function startLoop(update: (dt: number) => void, render: () => void): void {
  let last = performance.now();
  let acc = 0;
  const frame = (now: number) => {
    acc += Math.min(now - last, 250); // avoid spiral after a long pause
    last = now;
    while (acc >= STEP) {
      update(STEP / 1000);
      acc -= STEP;
    }
    render();
    requestAnimationFrame(frame);
  };
  requestAnimationFrame(frame);
}
