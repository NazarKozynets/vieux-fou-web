import { expect, it } from 'vitest';
import {
  mascotScene,
  sceneTiming,
  pauseMs,
  frameMs,
  actionFrames,
  gestureMs,
  walkFrames,
  walkFrameMs,
  throwDurationMs,
  throwStartMs,
  sweaterGestureMs,
  edgeMs,
  edgeFrames,
  sweaterFrames,
} from './scene';

it('plays the sweater in every complete cycle, without interrupting the walk', () => {
  const t = sceneTiming(1280);
  expect(mascotScene(pauseMs - 1).active).toBe(false);
  expect(mascotScene(pauseMs).sheet).toBe('look');
  for (let cycle = 0; cycle < 5; cycle++) {
    const start = pauseMs + cycle * (t.duration + pauseMs);
    expect(mascotScene(start + t.sweaterStart + 700)).toMatchObject({
      sheet: 'sweater',
      frame: 5,
    });
    expect(mascotScene(start + t.sweaterStart + throwStartMs + 240).throwing).toBe(true);
    expect(mascotScene(start + t.duration).active).toBe(false);
  }
});
it('uses consecutive intermediate frames for looking', () => {
  for (const start of [0]) {
    const frames = Array.from(
      { length: actionFrames },
      (_, i) => mascotScene(pauseMs + start + i * frameMs).frame,
    );
    expect(frames).toEqual(Array.from({ length: actionFrames }, (_, i) => i));
  }
});

it('makes the wall contact readable with approach, a held lean, push-off and a full turn', () => {
  expect(edgeFrames).toBe(15);
  expect(edgeMs).toBe(2100);
  const t = sceneTiming(1280);
  const start = pauseMs + t.edgeStart;
  expect(t.returnStart - t.edgeStart).toBe(edgeMs);
  for (const [offset, frame] of [
    [0, 0],
    [100, 1],
    [200, 2],
    [300, 3],
    [400, 4],
    [1000, 4],
    [1100, 5],
    [1200, 6],
    [1300, 7],
    [2000, 14],
  ]) {
    expect(mascotScene(start + offset)).toMatchObject({
      sheet: 'edge',
      frame,
      progress: 1,
      walking: false,
    });
  }
  expect(mascotScene(start + edgeMs)).toMatchObject({ walking: true, facing: 'right' });
});

it('gives the throw readable intermediate poses before releasing the prop', () => {
  expect(sweaterFrames).toBe(19);
  expect(throwDurationMs).toBe(900);
  const start = pauseMs + sceneTiming(1280).sweaterStart;
  for (let i = 0; i < 12; i++) {
    expect(mascotScene(start + 980 + i * 100)).toMatchObject({
      sheet: 'sweater',
      frame: 7 + i,
      throwing: i === 11,
    });
  }
  expect(mascotScene(start + 2080).throwing).toBe(true);
  expect(mascotScene(start + 2980).throwing).toBe(false);
});

it('lowers the shh hand through three poses before reaching the sweater', () => {
  const start = pauseMs + sceneTiming(1280).sweaterStart;
  expect(mascotScene(start + 840)).toMatchObject({ sheet: 'sweater', frame: 6 });
  for (const [time, frame] of [
    [980, 7],
    [1080, 8],
    [1180, 9],
    [1280, 10],
  ]) {
    expect(mascotScene(start + time)).toMatchObject({ sheet: 'sweater', frame, throwing: false });
  }
});
it.each([360, 390, 768, 1280, 1920])(
  'walks at a measured speed on width %i and returns exactly home',
  (width) => {
    const t = sceneTiming(width);
    expect(t.travel).toBeGreaterThanOrEqual(2800);
    expect(mascotScene(pauseMs + gestureMs + t.travel / 2, width)).toMatchObject({
      walking: true,
      facing: 'left',
      progress: 0.5,
    });
    expect(mascotScene(pauseMs + t.edgeStart, width).progress).toBe(1);
    expect(mascotScene(pauseMs + t.sweaterStart, width).progress).toBe(0);
    expect(t.distance / (t.travel / 1000)).toBeLessThanOrEqual(110);
  },
);

it.each([1440, 1920, 2560, 3440])(
  'keeps both ends aligned to collection content at width %i',
  (width) => {
    const t = sceneTiming(width);
    const collectionLeft = (width - 1440) / 2 + 64;
    const collectionRight = width - collectionLeft;
    expect(t.left).toBe(collectionLeft);
    expect(t.home + 176).toBe(collectionRight);
    expect(t.distance).toBe(1136);
    expect(t.travel).toBe(sceneTiming(1440).travel);
  },
);
it.each([
  [390, 16, 120],
  [768, 32, 176],
  [1280, 64, 176],
])('uses catalogue gutters at width %i', (width, gutter, actor) => {
  const t = sceneTiming(width);
  expect(t.left).toBe(gutter);
  expect(t.home + actor).toBe(width - gutter);
});

it('matches the walking cadence and gives each action ten frames', () => {
  expect(actionFrames).toBe(10);
  expect(frameMs).toBe(140);
  expect(gestureMs).toBe(1400);
  expect(sceneTiming(1280).edgeStart - sceneTiming(1280).travel).toBe(gestureMs);
});

it('finishes the arm movement before recovering while the slower prop flight continues', () => {
  const t = sceneTiming(1280);
  const start = pauseMs + t.sweaterStart;
  expect(mascotScene(start + sweaterGestureMs)).toMatchObject({
    sheet: 'recover',
    frame: 0,
    throwing: true,
    progress: 0,
  });
  expect(mascotScene(start + sweaterGestureMs + frameMs)).toMatchObject({
    sheet: 'recover',
    frame: 1,
    throwing: true,
  });
  expect(mascotScene(start + 2980)).toMatchObject({
    sheet: 'idle',
    frame: 0,
    throwing: false,
    progress: 0,
  });
});

it('plays every walking frame in order from the same scene clock in both directions', () => {
  expect(walkFrames).toBe(10);
  expect(walkFrameMs * walkFrames).toBe(1260);
  const t = sceneTiming(1440);
  for (const start of [gestureMs, t.returnStart]) {
    const actual = Array.from(
      { length: 20 },
      (_, i) => mascotScene(pauseMs + start + i * walkFrameMs + 1, 1440).frame,
    );
    expect(actual).toEqual(Array.from({ length: 20 }, (_, i) => i % 10));
  }
});

it('keeps the full 900ms flight and recovery before ending the scene', () => {
  expect(throwDurationMs).toBe(900);
  const start = pauseMs + sceneTiming(1280).sweaterStart;
  expect(mascotScene(start + 2080).throwing).toBe(true);
  expect(mascotScene(start + 2979).throwing).toBe(true);
  expect(mascotScene(start + 2980)).toMatchObject({
    sheet: 'idle',
    throwing: false,
    active: false,
  });
  expect(mascotScene(start + sweaterGestureMs + 3 * frameMs)).toMatchObject({
    sheet: 'recover',
    frame: 3,
  });
});

it('slows the throw without changing the look or walk cadence', () => {
  expect(throwStartMs).toBe(2080);
  expect(sweaterGestureMs).toBe(2220);
  const start = pauseMs + sceneTiming(1280).sweaterStart;
  expect(mascotScene(start + throwStartMs - 1)).toMatchObject({
    sheet: 'sweater',
    frame: 17,
    throwing: false,
  });
  expect(mascotScene(start + throwStartMs)).toMatchObject({
    sheet: 'sweater',
    frame: 18,
    throwing: true,
  });
  expect(gestureMs).toBe(1400);
  expect(walkFrameMs).toBe(126);
});
