import { useI18n } from '../../shared/i18n/useI18n';
import { useEffect, useRef, useState, useSyncExternalStore, type CSSProperties } from 'react';
import {
  mascotScene,
  sceneTiming,
  pauseMs,
  walkFrames,
  throwDurationMs,
  edgeFrames,
  sweaterFrames,
} from './scene';

const sheets = {
  look: { url: '/images/brand/look-v3.webp', frames: 10, columns: 10, rows: 1, widthPercent: 125 },
  edge: {
    url: '/images/brand/edge-v8.webp',
    frames: edgeFrames,
    columns: 5,
    rows: 3,
    widthPercent: 250,
  },
  sweater: {
    url: '/images/brand/sweater-v9.webp',
    frames: sweaterFrames,
    columns: 4,
    rows: 5,
    widthPercent: 250,
  },
  recover: {
    url: '/images/brand/recover-v4.webp',
    frames: 4,
    columns: 4,
    rows: 1,
    widthPercent: 125,
  },
  walk: {
    url: '/images/brand/walk-v7.webp',
    frames: walkFrames,
    columns: 10,
    rows: 1,
    widthPercent: 150,
  },
};
const sequences = ['look', 'edge', 'sweater', 'recover', 'walk'] as const;
function visibilitySnapshot() {
  return document.hidden;
}
function subscribeMotion(onChange: () => void) {
  document.addEventListener('visibilitychange', onChange);
  return () => document.removeEventListener('visibilitychange', onChange);
}
function viewportSnapshot() {
  return document.documentElement.clientWidth || window.innerWidth;
}
function subscribeViewport(onChange: () => void) {
  window.addEventListener('resize', onChange);
  return () => window.removeEventListener('resize', onChange);
}

export function BrandMotion({ enabled }: { enabled: boolean }) {
  const { t } = useI18n();
  const [loaded, setLoaded] = useState(0);
  const ready = loaded === (1 << sequences.length) - 1;
  const [revision, setRevision] = useState(0);
  const [clock, setClock] = useState({ key: '', elapsed: 0 });
  const timeline = useRef({ key: '', elapsed: 0 });
  const requestedRevision = useRef(-1);
  const hidden = useSyncExternalStore(subscribeMotion, visibilitySnapshot);
  const viewport = useSyncExternalStore(subscribeViewport, viewportSnapshot);
  const visible = !hidden;
  const [previewFor, setPreviewFor] = useState('');
  const [previousEnabled, setPreviousEnabled] = useState(enabled);
  if (previousEnabled !== enabled) {
    setPreviousEnabled(enabled);
    setPreviewFor('');
    setRevision((value) => value + 1);
  }
  const previewScope = `${viewport}`;
  const preview = previewFor === previewScope;
  const sessionKey = `${enabled}:${revision}:${ready}:${viewport}:${preview}`;
  useEffect(() => {
    if ((!enabled && !preview) || !visible || !ready) return;
    const start = performance.now();
    const base =
      timeline.current.key === sessionKey ? timeline.current.elapsed : preview ? pauseMs : 0;
    timeline.current = { key: sessionKey, elapsed: base };
    let timer: ReturnType<typeof setTimeout>;
    const duration = sceneTiming(viewport).duration;
    function schedule(elapsed: number) {
      const phase = elapsed < pauseMs ? -1 : (elapsed - pauseMs) % (duration + pauseMs);
      const delay =
        phase < 0
          ? pauseMs - elapsed
          : phase >= duration
            ? duration + pauseMs - phase
            : Math.min(20, duration - phase);
      timer = setTimeout(tick, delay);
    }
    function tick() {
      const elapsed = base + performance.now() - start;
      timeline.current = { key: sessionKey, elapsed };
      if (preview && elapsed >= pauseMs + sceneTiming(viewport).duration) {
        setPreviewFor('');
        return;
      }
      setClock((previous) => {
        const next = mascotScene(elapsed, viewport);
        const before = mascotScene(previous.elapsed, viewport);
        const samePose =
          next.sheet === before.sheet &&
          next.frame === before.frame &&
          next.walking === before.walking &&
          next.facing === before.facing &&
          next.active === before.active &&
          next.throwing === before.throwing;
        return previous.key === sessionKey && samePose ? previous : { key: sessionKey, elapsed };
      });
      schedule(elapsed);
    }
    schedule(base);
    return () => {
      clearTimeout(timer);
      timeline.current = { key: sessionKey, elapsed: base + performance.now() - start };
    };
  }, [enabled, visible, ready, sessionKey, viewport, preview]);
  const scene = mascotScene(
    (enabled || preview) && ready
      ? clock.key === sessionKey
        ? clock.elapsed
        : preview
          ? pauseMs
          : 0
      : 0,
    viewport,
  );
  const route = sceneTiming(viewport);
  const poseSheet = sheets[scene.walking ? 'walk' : scene.sheet === 'idle' ? 'look' : scene.sheet];
  const poseStyle: CSSProperties = {
    width: `${poseSheet.widthPercent}%`,
    marginLeft: `${(100 - poseSheet.widthPercent) / 2}%`,
    backgroundImage: `url('${poseSheet.url}')`,
    backgroundSize: `${poseSheet.columns * 100}% ${poseSheet.rows * 100}%`,
    backgroundPosition: `${((scene.frame % poseSheet.columns) * 100) / (poseSheet.columns - 1)}% ${(Math.floor(scene.frame / poseSheet.columns) * 100) / Math.max(1, poseSheet.rows - 1)}%`,
  };
  const actorAttributes = {
    'data-active': scene.active,
    'data-paused': hidden,
    'data-travel': scene.walking ? scene.facing : 'none',
    style: {
      '--progress': scene.progress,
      '--edge-x': `${route.left}px`,
      '--home-x': `${route.home}px`,
      '--travel-time': `${route.travel}ms`,
      '--throw-time': `${throwDurationMs}ms`,
    } as CSSProperties,
  };
  function startScene() {
    // The live timeline also covers a click at the automatic-start boundary,
    // before React has painted the next pose. Coalesce rapid/batched clicks.
    if (
      !ready ||
      hidden ||
      scene.active ||
      requestedRevision.current === revision ||
      (timeline.current.key === sessionKey &&
        mascotScene(timeline.current.elapsed, viewport).active)
    )
      return;
    requestedRevision.current = revision;
    setPreviewFor(previewScope);
    setRevision((value) => value + 1);
  }
  return (
    <>
      <div className="brand-actor-track" aria-hidden="true">
        {sequences.map((sequence, index) => (
          <img
            key={sequence}
            className="brand-pose-preload"
            data-sequence={sequence}
            src={sheets[sequence].url}
            alt=""
            draggable={false}
            onLoad={() => setLoaded((mask) => mask | (1 << index))}
          />
        ))}
        <img
          className="brand-pose-preload"
          src="/images/brand/sweater-prop.webp"
          alt=""
          draggable={false}
        />
        <div
          className="brand-actor"
          {...actorAttributes}
          data-pose={scene.frame}
          data-sheet={scene.sheet}
        >
          {ready ? (
            <span
              className={
                scene.walking
                  ? `brand-actor-walk brand-actor-walk--${scene.facing}`
                  : 'brand-actor-pose'
              }
              style={poseStyle}
            />
          ) : (
            <img
              src="/images/brand/old-man-oil.png"
              alt=""
              draggable={false}
              width="176"
              height="264"
            />
          )}
          {scene.throwing ? (
            <img
              className="brand-sweater"
              src="/images/brand/sweater-prop.webp"
              alt=""
              draggable={false}
              width="80"
              height="80"
            />
          ) : null}
        </div>
      </div>
      <div className="brand-actor-controls">
        <button
          type="button"
          className="brand-actor-trigger"
          {...actorAttributes}
          aria-label={t('Запустить анимацию деда')}
          disabled={!ready || scene.active}
          aria-disabled={!ready || scene.active}
          onClick={startScene}
        />
      </div>
    </>
  );
}
