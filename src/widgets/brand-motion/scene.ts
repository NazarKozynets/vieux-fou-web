export const pauseMs = 15_000;
export const actionFrames = 10;
export const frameMs = 140;
export const gestureMs = actionFrames * frameMs;
const handLoweringStartMs = 7 * frameMs;
const handLoweringFrames = 3;
const throwFrameMs = 100;
export const throwStartMs = handLoweringStartMs + (handLoweringFrames + 8) * throwFrameMs;
export const sweaterGestureMs = throwStartMs + frameMs;
export const throwDurationMs = 900;
export const sweaterMs = Math.max(throwStartMs + throwDurationMs, sweaterGestureMs + 4 * frameMs);
export const walkFrames = 10;
export const walkFrameMs = 1260 / walkFrames;
export const edgeFrames = 15;
const edgeFrameMs = 100;
const edgeHoldFrame = 4;
const edgeHoldMs = 600;
export const edgeMs = edgeFrames * edgeFrameMs + edgeHoldMs;
export const sweaterFrames = 16 + handLoweringFrames;

function edgeFrameAt(time: number) {
  const holdStart = edgeHoldFrame * edgeFrameMs;
  if (time >= holdStart && time < holdStart + edgeFrameMs + edgeHoldMs) return edgeHoldFrame;
  return Math.min(
    edgeFrames - 1,
    Math.floor(
      (time - (time >= holdStart + edgeFrameMs + edgeHoldMs ? edgeHoldMs : 0)) / edgeFrameMs,
    ),
  );
}
function sweaterFrameAt(time: number) {
  return time < handLoweringStartMs
    ? Math.floor(time / frameMs)
    : Math.min(sweaterFrames - 1, 7 + Math.floor((time - handLoweringStartMs) / throwFrameMs));
}

/** Match .store-container (1440px, gutters 64/32/16); use content edges, not screen edges. */
export function sceneTiming(viewport = 1280) {
  const width = Math.max(320, viewport);
  const actor = width < 768 ? 120 : 176;
  const gutter = width < 768 ? 16 : width < 1200 ? 32 : 64;
  const left = Math.max(0, (width - 1440) / 2) + gutter;
  const home = width - left - actor;
  const distance = home - left;
  const travel = Math.ceil(((distance / (actor * 0.62)) * 1000) / 100) * 100;
  const edgeStart = gestureMs + travel;
  const returnStart = edgeStart + edgeMs;
  const sweaterStart = returnStart + travel;
  return {
    left,
    home,
    distance,
    travel,
    edgeStart,
    returnStart,
    sweaterStart,
    duration: sweaterStart + sweaterMs,
  };
}

type Sheet = 'idle' | 'look' | 'edge' | 'sweater' | 'recover';
const idle = {
  active: false,
  sheet: 'idle' as Sheet,
  frame: 0,
  progress: 0,
  walking: false,
  facing: 'right',
  throwing: false,
};
export function mascotScene(elapsed: number, viewport = 1280) {
  const t = sceneTiming(viewport);
  if (elapsed < pauseMs) return idle;
  const time = (elapsed - pauseMs) % (t.duration + pauseMs);
  if (time >= t.duration) return idle;
  const active = { ...idle, active: true };
  if (time < gestureMs)
    return { ...active, sheet: 'look' as Sheet, frame: Math.floor(time / frameMs) };
  if (time < t.edgeStart)
    return {
      ...active,
      walking: true,
      frame: Math.floor((time - gestureMs) / walkFrameMs) % walkFrames,
      facing: 'left',
      progress: (time - gestureMs) / t.travel,
    };
  if (time < t.returnStart)
    return {
      ...active,
      sheet: 'edge' as Sheet,
      frame: edgeFrameAt(time - t.edgeStart),
      progress: 1,
    };
  if (time < t.sweaterStart)
    return {
      ...active,
      walking: true,
      frame: Math.floor((time - t.returnStart) / walkFrameMs) % walkFrames,
      progress: 1 - (time - t.returnStart) / t.travel,
    };
  const sweaterTime = time - t.sweaterStart;
  if (sweaterTime >= sweaterGestureMs) {
    const recoveryTime = sweaterTime - sweaterGestureMs;
    return {
      ...active,
      sheet: recoveryTime < 4 * frameMs ? ('recover' as Sheet) : ('idle' as Sheet),
      frame: recoveryTime < 4 * frameMs ? Math.floor(recoveryTime / frameMs) : 0,
      throwing: sweaterTime < throwStartMs + throwDurationMs,
    };
  }
  return {
    ...active,
    sheet: 'sweater' as Sheet,
    frame: sweaterFrameAt(sweaterTime),
    throwing: sweaterTime >= throwStartMs,
  };
}
