import { useEffect, useRef, useState, type RefObject } from 'react';
import { useI18n } from '../../../shared/i18n/useI18n';
import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { RequestLoader } from '../../../shared/ui/RequestLoader';
import { requestActivity } from '../../../shared/api/request-activity';
import {
  createViewer,
  type FittingViewer as Viewer,
  type ViewerCamera,
  type ViewPreset,
} from '../lib/create-viewer';

export function FittingViewer({
  modelUrl = '/models/fitting/neutral-shirt.glb',
}: {
  modelUrl?: string;
}) {
  const [attempt, setAttempt] = useState(0);
  const camera = useRef<ViewerCamera | null>(null);
  return (
    <FittingModel
      key={`${modelUrl}:${attempt}`}
      modelUrl={modelUrl}
      camera={camera}
      onRetry={() => setAttempt((value) => value + 1)}
    />
  );
}

function FittingModel({
  modelUrl,
  onRetry,
  camera,
}: {
  modelUrl: string;
  onRetry: () => void;
  camera: RefObject<ViewerCamera | null>;
}) {
  const { t } = useI18n();
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<Viewer | null>(null);
  const [status, setStatus] = useState<'loading' | 'ready' | 'error'>('loading');
  const [preset, setPreset] = useState<ViewPreset | null>(null);
  // Locale changes update labels without reloading the asset or resetting the camera.
  const label = t('fitting.canvas');
  useEffect(() => {
    if (!host.current) return;
    const finish = requestActivity.begin();
    let active = true;
    const initialCamera = camera.current;
    void createViewer(
      host.current,
      '',
      () => {
        finish();
        if (active) {
          setStatus('ready');
          setPreset(initialCamera ? null : 'front');
        }
      },
      () => {
        finish();
        if (active) setStatus('error');
      },
      () => {
        if (active) setPreset(null);
      },
      modelUrl,
      initialCamera,
    )
      .then((instance) => {
        if (active) viewer.current = instance;
        else instance.dispose();
      })
      .catch(() => {
        finish();
        if (active) setStatus('error');
      });
    return () => {
      active = false;
      finish();
      if (viewer.current) camera.current = viewer.current.getCamera();
      viewer.current?.dispose();
      viewer.current = null;
    };
  }, [modelUrl, camera]);
  useEffect(() => {
    host.current?.querySelector('canvas')?.setAttribute('aria-label', label);
  }, [label, status]);
  const selectView = (next: ViewPreset) => {
    setPreset(next);
    viewer.current?.view(next);
  };
  return (
    <section className="fitting-stage" aria-label={t('fitting.canvas')}>
      <div className="fitting-stage-label">
        <span>01</span>
        <span>{t('fitting.sample')}</span>
      </div>
      <div className="fitting-canvas" ref={host} data-state={status} />
      <RequestLoader />
      {status !== 'ready' ? (
        <div className="fitting-stage-message" role="status">
          {t(status === 'error' ? 'fitting.error' : 'fitting.loading')}
          {status === 'error' ? (
            <button type="button" onClick={onRetry}>
              {t('Попробовать снова')}
            </button>
          ) : null}
        </div>
      ) : null}
      <div className="fitting-stage-bottom">
        <p>{t('fitting.gesture')}</p>
        <div className="fitting-views" role="group" aria-label={t('fitting.views')}>
          {(['front', 'side', 'back', 'whole'] as const).map((view) => (
            <button
              type="button"
              key={view}
              aria-pressed={preset === view}
              disabled={status !== 'ready'}
              onClick={() => selectView(view)}
            >
              {t(`fitting.${view}`)}
            </button>
          ))}
        </div>
      </div>
      <div className="fitting-tools" role="group" aria-label={t('fitting.controls')}>
        <button
          type="button"
          disabled={status !== 'ready'}
          aria-label={t('fitting.rotateLeft')}
          onClick={() => viewer.current?.rotate(-Math.PI / 8)}
        >
          <BrandIcon name="arrow-left" />
        </button>
        <button
          type="button"
          disabled={status !== 'ready'}
          aria-label={t('fitting.rotateRight')}
          onClick={() => viewer.current?.rotate(Math.PI / 8)}
        >
          <BrandIcon name="arrow-right" />
        </button>
        <span />
        <button
          type="button"
          disabled={status !== 'ready'}
          aria-label={t('fitting.zoomIn')}
          onClick={() => viewer.current?.zoom(0.8)}
        >
          <BrandIcon name="plus" />
        </button>
        <button
          type="button"
          disabled={status !== 'ready'}
          aria-label={t('fitting.zoomOut')}
          onClick={() => viewer.current?.zoom(1.25)}
        >
          <BrandIcon name="minus" />
        </button>
      </div>
    </section>
  );
}
