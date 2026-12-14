import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  useSyncExternalStore,
} from 'react';
import { catalogPresentation } from '../../../entities/product/model/catalog-presentation';
import type { Product } from '../../../entities/product/model/types';
import { modelKey } from '../../../entities/product/model/variants';
import { useI18n } from '../../../shared/i18n/useI18n';
import { money } from '../../../shared/lib/money';
import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { campaignImageDirectory, campaignLooks } from '../model/campaign';
import { MobileCollectionScene } from './MobileCollectionScene';

interface Props {
  products: readonly Product[];
  modelCount: number;
  onSelect: (product: Product) => void;
  onShowCards: () => void;
}

type Preview = { productId: string; mode: 'hover' | 'pinned' | 'closed' };
const hoverCloseDelay = 420;
const mobileSceneQuery = '(max-width: 767px)';
const sceneImage = `${campaignImageDirectory}/scene-mist-restored`;

function subscribeToSceneWidth(onChange: () => void) {
  const media = window.matchMedia?.(mobileSceneQuery);
  media?.addEventListener?.('change', onChange);
  return () => media?.removeEventListener?.('change', onChange);
}

function isMobileScene() {
  return window.matchMedia?.(mobileSceneQuery).matches ?? false;
}

export function CollectionScene(props: Props) {
  const mobile = useSyncExternalStore(subscribeToSceneWidth, isMobileScene, () => false);
  return mobile ? <MobileCollectionScene {...props} /> : <PanoramaScene {...props} />;
}

function trackPreviewLeader(
  body: HTMLElement,
  frame: HTMLElement,
  pin: HTMLButtonElement,
  slot: HTMLElement,
  line: SVGLineElement,
) {
  const site = body.closest('.store-site');
  const header = site?.querySelector('.store-header');
  const masthead = [site, header, site?.querySelector('.store-intro')];
  const rail = slot.parentElement;
  let animationFrame = 0;

  function scheduleUpdate() {
    if (!animationFrame) animationFrame = window.requestAnimationFrame(update);
  }

  function update() {
    animationFrame = 0;
    const bounds = body.getBoundingClientRect();
    const crop = frame.getBoundingClientRect();
    const marker = pin.getBoundingClientRect();
    const x = marker.left + marker.width / 2;
    const y = marker.top + marker.height / 2;
    const slotStyle = getComputedStyle(slot);
    const railBounds =
      rail && getComputedStyle(rail).position === 'absolute' ? rail.getBoundingClientRect() : null;
    const floating = !railBounds && slotStyle.position === 'fixed';
    const headerBottom = floating ? (header?.getBoundingClientRect().bottom ?? 80) : 0;
    const focused = slot.contains(document.activeElement);
    // The rail can run out of room while the card still owns keyboard focus.
    const obscured = railBounds
      ? railBounds.bottom + 1 < Number.parseFloat(slotStyle.top) + slot.offsetHeight
      : floating && (crop.bottom <= headerBottom || crop.top >= window.innerHeight);
    if (obscured && railBounds && focused) {
      slot.style.setProperty('--campaign-preview-dock-left', `${railBounds.left}px`);
      slot.style.setProperty('--campaign-preview-dock-width', `${railBounds.width}px`);
    }
    if (floating && window.innerWidth < 768) {
      const cardHeight = slot.offsetHeight;
      const topLimit = headerBottom + 12;
      const bottomLimit = window.innerHeight - cardHeight - 12;
      const belowPin = marker.bottom + 12;
      const nearPin = belowPin <= bottomLimit ? belowPin : marker.top - cardHeight - 12;
      const top = Math.max(topLimit, Math.min(bottomLimit, nearPin));
      slot.style.setProperty('--campaign-preview-floating-top', `${top}px`);
    }
    slot.toggleAttribute('data-obscured', obscured);
    const card = slot.getBoundingClientRect();
    const markerVisible = x >= crop.left && x <= crop.right && y >= crop.top && y <= crop.bottom;
    const positioned = markerVisible && card.height > 0 && (!obscured || focused);
    line.toggleAttribute('data-positioned', positioned);
    if (positioned) {
      line.setAttribute('x1', String(x - bounds.left));
      line.setAttribute('y1', String(y - bounds.top));
      line.setAttribute('x2', String(Math.min(card.right, Math.max(card.left, x)) - bounds.left));
      line.setAttribute('y2', String(Math.min(card.bottom, Math.max(card.top, y)) - bounds.top));
    }

    if (
      masthead.some((element) =>
        element
          ?.getAnimations?.()
          .some(
            (animation) => 'transitionProperty' in animation && animation.playState === 'running',
          ),
      )
    ) {
      scheduleUpdate();
    }
  }

  function onMastheadTransition(event: Event) {
    if (masthead.some((element) => element === event.target)) scheduleUpdate();
  }

  const resizeObserver =
    typeof ResizeObserver === 'undefined' ? undefined : new ResizeObserver(scheduleUpdate);
  for (const element of [body, frame, slot, ...masthead]) {
    if (element) resizeObserver?.observe(element);
  }
  window.addEventListener('resize', scheduleUpdate);
  window.addEventListener('scroll', scheduleUpdate, { capture: true, passive: true });
  window.visualViewport?.addEventListener('resize', scheduleUpdate);
  window.visualViewport?.addEventListener('scroll', scheduleUpdate);
  slot.addEventListener('focusin', scheduleUpdate);
  slot.addEventListener('focusout', scheduleUpdate);
  site?.addEventListener('transitionrun', onMastheadTransition);
  site?.addEventListener('transitionend', onMastheadTransition);
  site?.addEventListener('transitioncancel', onMastheadTransition);
  update();

  return () => {
    resizeObserver?.disconnect();
    window.removeEventListener('resize', scheduleUpdate);
    window.removeEventListener('scroll', scheduleUpdate, true);
    window.visualViewport?.removeEventListener('resize', scheduleUpdate);
    window.visualViewport?.removeEventListener('scroll', scheduleUpdate);
    slot.removeEventListener('focusin', scheduleUpdate);
    slot.removeEventListener('focusout', scheduleUpdate);
    site?.removeEventListener('transitionrun', onMastheadTransition);
    site?.removeEventListener('transitionend', onMastheadTransition);
    site?.removeEventListener('transitioncancel', onMastheadTransition);
    window.cancelAnimationFrame(animationFrame);
  };
}

function PanoramaScene({ products, modelCount, onSelect, onShowCards }: Props) {
  const { t } = useI18n();
  const [preview, setPreview] = useState<Preview | null>(null);
  const bodyRef = useRef<HTMLDivElement>(null);
  const frameRef = useRef<HTMLDivElement>(null);
  const slotRef = useRef<HTMLDivElement>(null);
  const lineRef = useRef<SVGLineElement>(null);
  const pinRefs = useRef(new Map<string, HTMLButtonElement>());
  const hoverTimeout = useRef<number | undefined>(undefined);
  const pointerOnCard = useRef(false);
  const revealFrame = useRef(0);
  const previewId = useId();
  const pins = campaignLooks.flatMap((look) => {
    const product = products.find((candidate) => candidate.id === look.productId);
    return product ? [{ look, product }] : [];
  });
  const active = pins.find(({ product }) => product.id === preview?.productId)?.product;
  const activeId = active?.id;
  const open = Boolean(active && preview?.mode !== 'closed');
  const markedModels = new Set(pins.map(({ product }) => modelKey(product)));
  const dismissPreview = useCallback((productId: string, restoreFocus = true) => {
    window.clearTimeout(hoverTimeout.current);
    window.cancelAnimationFrame(revealFrame.current);
    pointerOnCard.current = false;
    setPreview({ productId, mode: 'closed' });
    if (restoreFocus) pinRefs.current.get(productId)?.focus();
  }, []);

  if (preview && !active) setPreview(null);

  useLayoutEffect(() => {
    const body = bodyRef.current;
    const frame = frameRef.current;
    const slot = slotRef.current;
    const line = lineRef.current;
    const pin = activeId && pinRefs.current.get(activeId);
    if (open && body && frame && pin && slot && line) {
      return trackPreviewLeader(body, frame, pin, slot, line);
    }
  }, [activeId, open]);

  useEffect(() => {
    if (!open || !activeId) return;
    const onEscape = (event: KeyboardEvent) => {
      if (
        event.key !== 'Escape' ||
        event.defaultPrevented ||
        document.querySelector('dialog[open]')
      )
        return;
      const focused = document.activeElement;
      const focusedInScene = bodyRef.current?.contains(focused) ?? false;
      if (!focusedInScene && focused !== document.body) return;
      event.preventDefault();
      dismissPreview(activeId, focusedInScene);
    };

    window.addEventListener('keydown', onEscape);
    return () => window.removeEventListener('keydown', onEscape);
  }, [activeId, dismissPreview, open]);

  useEffect(
    () => () => {
      window.clearTimeout(hoverTimeout.current);
      window.cancelAnimationFrame(revealFrame.current);
    },
    [],
  );

  function scheduleHoverClose(productId: string) {
    window.clearTimeout(hoverTimeout.current);
    hoverTimeout.current = window.setTimeout(() => {
      if (
        pointerOnCard.current ||
        slotRef.current?.contains(document.activeElement) ||
        document.querySelector('dialog[open]')
      )
        return;
      setPreview((current) =>
        current?.mode === 'hover' && current.productId === productId
          ? { productId, mode: 'closed' }
          : current,
      );
    }, hoverCloseDelay);
  }

  function togglePin(productId: string, pointerClick: boolean) {
    if (preview?.mode === 'pinned' && preview.productId === productId) {
      dismissPreview(productId);
      return;
    }
    window.clearTimeout(hoverTimeout.current);
    setPreview({ productId, mode: 'pinned' });
    if (pointerClick) {
      window.cancelAnimationFrame(revealFrame.current);
      revealFrame.current = window.requestAnimationFrame(() => {
        const slot = slotRef.current;
        if (slot?.dataset.open === 'true' && getComputedStyle(slot).position === 'relative') {
          slot.scrollIntoView?.({ block: 'nearest', inline: 'nearest' });
        }
      });
    }
  }

  if (!pins.length) {
    return (
      <div className="catalog-message">
        <p role="status">{t('store.lookbook.scene.empty')}</p>
        <button type="button" className="button" onClick={onShowCards}>
          {t('store.lookbook.view.allCards')}
        </button>
      </div>
    );
  }

  return (
    <section className="campaign-scene" aria-label={t('store.lookbook.scene.label')}>
      <div className="campaign-scene-body" ref={bodyRef}>
        <div className="campaign-scene-frame" ref={frameRef}>
          <div className="campaign-scene-canvas">
            <img
              className="campaign-scene-image"
              src={`${sceneImage}-2061.webp`}
              srcSet={`${sceneImage}-1440.webp 1440w, ${sceneImage}-2061.webp 2061w`}
              sizes="(max-width: 2061px) 100vw, 2061px"
              alt={t('store.lookbook.scene.alt')}
              width={2061}
              height={763}
              decoding="async"
            />
            {pins.map(({ look, product }) => {
              const { left, top, width, height } = look.hotspot;
              const shown = open && product.id === activeId;
              return (
                <div
                  key={product.id}
                  className="campaign-hotspot"
                  style={{
                    left: `${left}%`,
                    top: `${top}%`,
                    width: `${width}%`,
                    height: `${height}%`,
                  }}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'mouse') return;
                    window.clearTimeout(hoverTimeout.current);
                    setPreview((current) => {
                      if (
                        current?.mode === 'pinned' ||
                        slotRef.current?.contains(document.activeElement)
                      )
                        return current;
                      return { productId: product.id, mode: 'hover' };
                    });
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType === 'mouse') scheduleHoverClose(product.id);
                  }}
                >
                  <button
                    ref={(pin) => {
                      if (pin) pinRefs.current.set(product.id, pin);
                      else pinRefs.current.delete(product.id);
                    }}
                    type="button"
                    className="campaign-pin"
                    style={{
                      left: `${((look.x - left) / width) * 100}%`,
                      top: `${((look.y - top) / height) * 100}%`,
                    }}
                    aria-label={t('store.lookbook.scene.pin', {
                      0: t(product.modelName ?? product.name),
                      1: t(product.color),
                    })}
                    aria-pressed={shown && preview?.mode === 'pinned'}
                    aria-controls={shown ? previewId : undefined}
                    data-previewed={shown}
                    onClick={(event) => togglePin(product.id, event.detail > 0)}
                  >
                    <span>
                      <BrandIcon name="plus" size={16} />
                    </span>
                  </button>
                </div>
              );
            })}
          </div>
        </div>
        {active && (
          <>
            <svg className="campaign-preview-leader" data-open={open} aria-hidden="true">
              <line ref={lineRef} />
            </svg>
            <div className="campaign-preview-rail">
              <div className="campaign-preview-slot" ref={slotRef} data-open={open}>
                <div
                  className="campaign-preview"
                  id={previewId}
                  role="group"
                  aria-label={t(active.modelName ?? active.name)}
                  aria-hidden={!open}
                  inert={!open}
                  onPointerEnter={(event) => {
                    if (event.pointerType !== 'mouse') return;
                    pointerOnCard.current = true;
                    window.clearTimeout(hoverTimeout.current);
                  }}
                  onPointerLeave={(event) => {
                    if (event.pointerType !== 'mouse') return;
                    pointerOnCard.current = false;
                    scheduleHoverClose(active.id);
                  }}
                  onBlur={(event) => {
                    if (!event.currentTarget.contains(event.relatedTarget)) {
                      scheduleHoverClose(active.id);
                    }
                  }}
                >
                  <img
                    key={active.id}
                    className="campaign-preview-image"
                    src={catalogPresentation(active.image)?.src ?? active.image}
                    alt=""
                    decoding="async"
                    onError={(event) => {
                      if (event.currentTarget.getAttribute('src') !== active.image) {
                        event.currentTarget.src = active.image;
                      }
                    }}
                  />
                  <div className="campaign-preview-details">
                    <h3>{t(active.modelName ?? active.name)}</h3>
                    <p>{t(active.color)}</p>
                    <strong>{money(active.price)}</strong>
                    <button
                      type="button"
                      className="campaign-preview-action"
                      onClick={() => onSelect(active)}
                    >
                      {t('store.lookbook.scene.details')} <BrandIcon name="arrow-right" size={16} />
                    </button>
                  </div>
                  <button
                    type="button"
                    className="icon-button campaign-preview-close"
                    aria-label={t('store.lookbook.scene.close')}
                    onClick={() => dismissPreview(active.id)}
                  >
                    <BrandIcon name="close" size={16} />
                  </button>
                </div>
              </div>
            </div>
          </>
        )}
      </div>
      {markedModels.size < modelCount && (
        <button type="button" className="campaign-view-all" onClick={onShowCards}>
          {t('store.lookbook.view.allCards')} <BrandIcon name="arrow-right" size={16} />
        </button>
      )}
    </section>
  );
}
