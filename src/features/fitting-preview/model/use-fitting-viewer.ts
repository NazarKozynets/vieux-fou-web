import { useEffect, useRef, useState, type RefObject } from 'react';
import { requestActivity } from '../../../shared/api/request-activity';
import {
  createViewer,
  type FittingViewer,
  type ViewerCamera,
  type ViewPreset,
} from '../lib/create-viewer';

export type PreviewMode = '3d' | 'images';
export type PreviewStatus = 'loading' | 'ready' | 'error';

/** Owns each GPU/download session; images and locale changes never keep one alive. */
export function useFittingViewer(
  modelUrl: string,
  camera: RefObject<ViewerCamera | null>,
  label: string,
  mode: PreviewMode,
  onModeChange: (mode: PreviewMode) => void,
) {
  const host = useRef<HTMLDivElement>(null);
  const viewer = useRef<FittingViewer | null>(null);
  const [status, setStatus] = useState<PreviewStatus>('loading');
  const [preset, setPreset] = useState<ViewPreset | null>(null);
  useEffect(() => {
    if (!host.current || mode !== '3d') return;
    const finish = requestActivity.begin();
    let active = true;
    let failed = false;
    const initialCamera = camera.current;
    const releaseViewer = () => {
      const instance = viewer.current;
      viewer.current = null;
      if (instance) {
        camera.current = instance.getCamera();
        instance.dispose();
      }
    };
    const fail = () => {
      finish();
      if (!active || failed) return;
      failed = true;
      releaseViewer();
      setStatus('error');
      onModeChange('images');
    };
    void createViewer(
      host.current,
      '',
      () => {
        finish();
        if (active && !failed) {
          setStatus('ready');
          setPreset(initialCamera ? null : 'front');
        }
      },
      fail,
      () => {
        if (active && !failed) setPreset(null);
      },
      modelUrl,
      initialCamera,
    )
      .then((instance) => {
        if (active && !failed) viewer.current = instance;
        else instance.dispose();
      })
      .catch(fail);
    return () => {
      active = false;
      finish();
      releaseViewer();
    };
  }, [modelUrl, camera, mode, onModeChange]);
  // Label updates preserve the download, rotation and zoom.
  useEffect(() => {
    host.current?.querySelector('canvas')?.setAttribute('aria-label', label);
  }, [label, status]);
  const selectView = (next: ViewPreset) => {
    setPreset(next);
    viewer.current?.view(next);
  };
  const open3d = () => {
    if (mode === '3d') return;
    setStatus('loading');
    onModeChange('3d');
  };
  return {
    host,
    viewer,
    mode,
    status,
    preset,
    selectView,
    open3d,
    openImages: () => onModeChange('images'),
  };
}
