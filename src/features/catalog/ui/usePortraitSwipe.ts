import { useCallback, useEffect, useRef, useState } from 'react';
import type { PointerEventHandler, RefCallback } from 'react';
import { readStorage, writeStorage } from '../../../shared/lib/storage';

interface SwipeOptions {
  enabled: boolean;
  onStep: (direction: -1 | 1) => void;
}

interface SwipeGesture {
  id: number;
  x: number;
  y: number;
  horizontal: boolean;
}

interface SwipeHandlers {
  ref: RefCallback<HTMLDivElement>;
  onPointerDown: PointerEventHandler<HTMLDivElement>;
  onPointerMove: PointerEventHandler<HTMLDivElement>;
  onPointerUp: PointerEventHandler<HTMLDivElement>;
  onPointerCancel: PointerEventHandler<HTMLDivElement>;
  onLostPointerCapture: PointerEventHandler<HTMLDivElement>;
}

const axisThreshold = 10;
const swipeThreshold = 48;
const axisRatio = 1.25;
const hintKey = 'vf-portrait-swipe-hint-v1';
const hintDelay = 550;
const hintDuration = 2000;
const hintAreaVisibility = 0.9;
const fallbackPhotoVisibility = 0.6;
let hintSeenWithoutStorage = false;

function rememberHint() {
  writeStorage(hintKey, 'seen');
  hintSeenWithoutStorage = readStorage(hintKey) !== 'seen';
}

export function usePortraitSwipe({ enabled, onStep }: SwipeOptions) {
  const gesture = useRef<SwipeGesture | null>(null);
  const hintStarted = useRef(false);
  const [photo, setPhoto] = useState<HTMLDivElement | null>(null);
  const [shownOn, setShownOn] = useState<HTMLDivElement | null>(null);
  const [dismissed, setDismissed] = useState(
    () => hintSeenWithoutStorage || readStorage(hintKey) === 'seen',
  );

  const dismissHint = useCallback(() => {
    if (dismissed) return;
    setDismissed(true);
    if (!hintStarted.current) rememberHint();
  }, [dismissed]);

  useEffect(() => {
    if (!enabled || !photo) return;
    const document = photo.ownerDocument;

    // A second finger can land outside the photo while the first has implicit touch capture.
    function cancelOnAdditionalTouch(event: PointerEvent) {
      if (event.pointerType === 'touch' && gesture.current?.id !== event.pointerId) {
        gesture.current = null;
      }
    }

    document.addEventListener('pointerdown', cancelOnAdditionalTouch, { capture: true });
    return () => {
      document.removeEventListener('pointerdown', cancelOnAdditionalTouch, true);
      gesture.current = null;
    };
  }, [enabled, photo]);

  useEffect(() => {
    if (
      !enabled ||
      dismissed ||
      hintStarted.current ||
      !photo ||
      typeof IntersectionObserver !== 'function'
    )
      return;
    const hintArea = photo.querySelector('.portrait-swipe-hint');
    const threshold = hintArea ? hintAreaVisibility : fallbackPhotoVisibility;

    const document = photo.ownerDocument;
    const header = photo.closest('.store-site')?.querySelector<HTMLElement>('.store-header');
    const reducedMotion = window.matchMedia?.('(prefers-reduced-motion: reduce)');
    const coarsePointer = window.matchMedia?.('(any-pointer: coarse)');
    let inView = false;
    let showing = false;
    let observing = true;
    let timer: number | undefined;

    function hide() {
      window.clearTimeout(timer);
      timer = undefined;
      if (showing) {
        showing = false;
        setShownOn(null);
      }
    }

    function canShow() {
      return (
        inView &&
        (coarsePointer?.matches || navigator.maxTouchPoints > 0) &&
        !reducedMotion?.matches &&
        document.visibilityState !== 'hidden'
      );
    }

    function update() {
      if (!canShow()) {
        hide();
      } else if (timer === undefined && !hintStarted.current) {
        timer = window.setTimeout(() => {
          if (!canShow()) {
            hide();
            return;
          }
          showing = true;
          hintStarted.current = true;
          rememberHint();
          setShownOn(photo);
          timer = window.setTimeout(hide, hintDuration);
        }, hintDelay);
      }
    }

    // Observe the animation's fixed-size area so a very tall portrait can still show it.
    const observer = new IntersectionObserver(
      (entries) => {
        if (!observing) return;
        const entry = entries.at(-1);
        inView = Boolean(entry?.isIntersecting && entry.intersectionRatio >= threshold);
        update();
      },
      { rootMargin: `-${header?.offsetHeight ?? 0}px 0px 0px`, threshold },
    );
    observer.observe(hintArea ?? photo);
    document.addEventListener('visibilitychange', update);
    reducedMotion?.addEventListener?.('change', update);
    coarsePointer?.addEventListener?.('change', update);
    return () => {
      observing = false;
      observer.disconnect();
      document.removeEventListener('visibilitychange', update);
      reducedMotion?.removeEventListener?.('change', update);
      coarsePointer?.removeEventListener?.('change', update);
      hide();
    };
  }, [enabled, dismissed, photo]);

  const cancel: PointerEventHandler<HTMLDivElement> = (event) => {
    if (gesture.current?.id === event.pointerId) gesture.current = null;
  };

  const handlers: SwipeHandlers = {
    ref: setPhoto,
    onPointerDown(event) {
      if (!enabled || event.pointerType !== 'touch' || !event.isPrimary) return;
      gesture.current = {
        id: event.pointerId,
        x: event.clientX,
        y: event.clientY,
        horizontal: false,
      };
    },
    onPointerMove(event) {
      const active = gesture.current;
      if (!active || event.pointerId !== active.id || active.horizontal) return;
      const x = Math.abs(event.clientX - active.x);
      const y = Math.abs(event.clientY - active.y);
      if (y >= axisThreshold && y >= x * axisRatio) {
        gesture.current = null;
      } else if (x >= axisThreshold && x >= y * axisRatio) {
        active.horizontal = true;
      }
    },
    onPointerUp(event) {
      const active = gesture.current;
      if (!active || event.pointerId !== active.id) return;
      gesture.current = null;
      const x = event.clientX - active.x;
      const y = event.clientY - active.y;
      if (!enabled || Math.abs(x) < swipeThreshold || Math.abs(x) < Math.abs(y) * axisRatio) return;
      dismissHint();
      onStep(x < 0 ? 1 : -1);
    },
    onPointerCancel: cancel,
    onLostPointerCapture: cancel,
  };

  return {
    handlers,
    hintVisible: enabled && !dismissed && photo !== null && shownOn === photo,
    dismissHint,
  };
}
