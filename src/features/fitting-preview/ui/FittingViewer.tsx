import { useRef, useState, type RefObject } from 'react';
import { useI18n } from '../../../shared/i18n/useI18n';
import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { RequestLoader } from '../../../shared/ui/RequestLoader';
import { type ViewerCamera } from '../lib/create-viewer';
import {
  useFittingViewer,
  type PreviewMode,
  type PreviewStatus,
} from '../model/use-fitting-viewer';

export function FittingViewer({
  modelUrl = '/models/fitting/neutral-shirt.glb',
  posterUrl,
  views = [],
  modelBytes,
}: {
  modelUrl?: string;
  posterUrl?: string;
  views?: readonly { angle: number; url: string }[];
  modelBytes?: number;
}) {
  const camera = useRef<ViewerCamera | null>(null);
  const [mode, setMode] = useState<PreviewMode>('3d');
  return (
    <FittingModel
      key={JSON.stringify([modelUrl, posterUrl, views])}
      modelUrl={modelUrl}
      posterUrl={posterUrl}
      views={views}
      modelBytes={modelBytes}
      camera={camera}
      mode={mode}
      onModeChange={setMode}
    />
  );
}

function PreparedImage({
  imageUrl,
  failed,
  alt,
  showEmpty,
  onError,
}: {
  imageUrl?: string;
  failed: boolean;
  alt: string;
  showEmpty: boolean;
  onError: (url: string) => void;
}) {
  const { t } = useI18n();
  if (imageUrl && !failed) {
    return (
      <div className="fitting-image">
        <img key={imageUrl} src={imageUrl} alt={alt} onError={() => onError(imageUrl)} />
      </div>
    );
  }
  if (!showEmpty && !failed) return null;
  return (
    <div className="fitting-image-empty">
      {t(failed ? 'fitting.imageUnavailable' : 'fitting.noImages')}
    </div>
  );
}

function PreviewMessage({
  mode,
  status,
  imageFailed,
  hasImages,
  modelBytes,
  onRetry,
}: {
  mode: PreviewMode;
  status: PreviewStatus;
  imageFailed: boolean;
  hasImages: boolean;
  modelBytes?: number;
  onRetry: () => void;
}) {
  const { t } = useI18n();
  const loading = mode === '3d' && status === 'loading';
  const fallback = mode === 'images' && status === 'error';
  const retry = mode === 'images' && (fallback || imageFailed);
  if (mode === '3d' && !loading) return <p>{t('fitting.gesture')}</p>;
  let key = 'fitting.galleryHint';
  if (loading) key = 'fitting.loading';
  if (fallback) key = hasImages ? 'fitting.galleryFallback' : 'fitting.error';
  if (imageFailed && !loading) key = 'fitting.imageError';
  return (
    <div className="fitting-preview-status" role="status">
      <p>{t(key)}</p>
      {loading && modelBytes ? (
        <p>{t('fitting.modelSize', { 0: (modelBytes / 1_000_000).toFixed(1) })}</p>
      ) : null}
      {retry ? (
        <button type="button" className="fitting-retry" onClick={onRetry}>
          {t('fitting.retry3d')}
        </button>
      ) : null}
    </div>
  );
}

function FittingModel({
  modelUrl,
  posterUrl,
  views,
  modelBytes,
  camera,
  mode,
  onModeChange,
}: {
  modelUrl: string;
  posterUrl?: string;
  views: readonly { angle: number; url: string }[];
  modelBytes?: number;
  camera: RefObject<ViewerCamera | null>;
  mode: PreviewMode;
  onModeChange: (mode: PreviewMode) => void;
}) {
  const { t } = useI18n();
  const { host, viewer, status, preset, selectView, open3d, openImages } = useFittingViewer(
    modelUrl,
    camera,
    t('fitting.canvas'),
    mode,
    onModeChange,
  );
  const [selected, setSelected] = useState<number | null>(
    posterUrl ? null : (views[0]?.angle ?? null),
  );
  const [failedImages, setFailedImages] = useState<ReadonlySet<string>>(() => new Set());
  const selectedView = views.find((view) => view.angle === selected);
  const imageUrl = selectedView?.url ?? posterUrl;
  const imageFailed = imageUrl ? failedImages.has(imageUrl) : false;
  const hasImages = Boolean(posterUrl || views.length);
  const showImages = mode === 'images' || status !== 'ready';
  const imageAlt = selectedView
    ? t('fitting.imageAlt', { 0: selectedView.angle })
    : t('fitting.posterAlt');
  return (
    <section className="fitting-stage" aria-label={t('fitting.canvas')} data-mode={mode}>
      <div className="fitting-stage-label">
        <span>01</span>
        <span>{t('fitting.sample')}</span>
      </div>
      <div className="fitting-mode" role="group" aria-label={t('fitting.previewMode')}>
        <button type="button" aria-pressed={mode === '3d'} onClick={open3d}>
          3D
        </button>
        <button
          type="button"
          aria-pressed={mode === 'images'}
          onClick={openImages}
          disabled={!hasImages}
        >
          {t('fitting.images')}
        </button>
      </div>
      <div
        className="fitting-canvas"
        ref={host}
        data-state={mode === '3d' ? status : 'images'}
        aria-hidden={mode !== '3d' || status !== 'ready'}
      />
      {showImages ? (
        <PreparedImage
          imageUrl={imageUrl}
          failed={imageFailed}
          alt={imageAlt}
          showEmpty={mode === 'images'}
          onError={(url) => setFailedImages((previous) => new Set(previous).add(url))}
        />
      ) : null}
      <RequestLoader />
      <div className="fitting-stage-bottom">
        <PreviewMessage
          mode={mode}
          status={status}
          imageFailed={showImages && imageFailed}
          hasImages={hasImages}
          modelBytes={modelBytes}
          onRetry={open3d}
        />
        {mode === 'images' ? (
          <div
            className="fitting-views fitting-image-views"
            role="group"
            aria-label={t('fitting.imageViews')}
          >
            {views.map((view) => (
              <button
                type="button"
                key={view.angle}
                aria-pressed={selected === view.angle || (selected === null && view.angle === 0)}
                aria-label={t('fitting.imageView', { 0: view.angle })}
                onClick={() => setSelected(view.angle)}
              >
                {view.angle}°
              </button>
            ))}
          </div>
        ) : (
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
        )}
      </div>
      {mode === '3d' ? (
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
      ) : null}
    </section>
  );
}
