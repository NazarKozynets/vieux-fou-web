import { useId, useLayoutEffect, useRef, useState, type FocusEvent } from 'react';
import type { Product } from '../../../entities/product/model/types';
import { modelKey } from '../../../entities/product/model/variants';
import { useI18n } from '../../../shared/i18n/useI18n';
import { money } from '../../../shared/lib/money';
import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { campaignImageDirectory, campaignLooks } from '../model/campaign';
import { PortraitSwipeHint } from './PortraitSwipeHint';
import { usePortraitSwipe } from './usePortraitSwipe';
import './mobile-collection-scene.css';

interface Props {
  products: readonly Product[];
  modelCount: number;
  onSelect: (product: Product) => void;
  onShowCards: () => void;
}

interface PortraitSelection {
  activeId: string | undefined;
  pendingId?: string;
}

export function MobileCollectionScene({ products, modelCount, onSelect, onShowCards }: Props) {
  const { locale, t } = useI18n();
  const titleId = useId();
  const portraits = useRef(new Map<string, HTMLImageElement>());
  const decodedSources = useRef(new WeakMap<HTMLImageElement, string>());
  const focusedControl = useRef<HTMLElement>(null);
  const detailsButton = useRef<HTMLButtonElement>(null);
  const cardsButton = useRef<HTMLButtonElement>(null);
  // A null entry means only the campaign source failed. A URL identifies a failed catalog photo.
  const [photoFailures, setPhotoFailures] = useState<ReadonlyMap<string, string | null>>(
    () => new Map(),
  );
  const looks = campaignLooks.flatMap((look) => {
    const product = products.find((candidate) => candidate.id === look.productId);
    return product && photoFailures.get(product.id) !== product.image ? [{ look, product }] : [];
  });
  const [selection, setSelection] = useState<PortraitSelection>(() => ({
    activeId: looks[0]?.product.id,
  }));
  const activeIndex = Math.max(
    0,
    looks.findIndex(({ product }) => product.id === selection.activeId),
  );
  const active = looks[activeIndex]?.product;
  const hasMultipleLooks = looks.length > 1;
  const representedModels = new Set(looks.map(({ product }) => modelKey(product)));
  const showAllCards = !active || representedModels.size < modelCount;

  if (
    selection.activeId !== active?.id ||
    (selection.pendingId && !looks.some(({ product }) => product.id === selection.pendingId))
  ) {
    setSelection({ activeId: active?.id });
  }

  useLayoutEffect(() => {
    if (focusedControl.current && !focusedControl.current.isConnected) {
      focusedControl.current = null;
      if (document.activeElement === document.body) {
        (detailsButton.current ?? cardsButton.current)?.focus();
      }
    }
  }, [active?.id, hasMultipleLooks, showAllCards]);

  const focusHandlers = {
    onFocusCapture(event: FocusEvent<HTMLElement>) {
      focusedControl.current = event.target;
    },
    onBlurCapture(event: FocusEvent<HTMLElement>) {
      if (event.relatedTarget && !event.currentTarget.contains(event.relatedTarget)) {
        focusedControl.current = null;
      }
    },
  };

  function recordPhotoFailure(
    product: Product,
    portrait: HTMLImageElement,
    usingCatalogPhoto: boolean,
  ) {
    if (portraits.current.get(product.id) !== portrait) return;
    const failedSource = usingCatalogPhoto || !product.image ? product.image : null;
    setPhotoFailures((previous) => new Map(previous).set(product.id, failedSource));
  }

  function preparePortrait(
    product: Product,
    portrait: HTMLImageElement,
    usingCatalogPhoto: boolean,
  ) {
    const source = portrait.currentSrc || portrait.src;
    const stillCurrent = () =>
      portraits.current.get(product.id) === portrait &&
      (portrait.currentSrc || portrait.src) === source &&
      portrait.complete;

    function ready() {
      if (!stillCurrent() || !portrait.naturalWidth) return;
      decodedSources.current.set(portrait, source);
      setSelection((current) =>
        current.pendingId === product.id ? { activeId: product.id } : current,
      );
    }

    if (typeof portrait.decode === 'function') {
      void portrait.decode().then(ready, () => {
        if (stillCurrent()) recordPhotoFailure(product, portrait, usingCatalogPhoto);
      });
    } else {
      ready();
    }
  }

  function selectPortrait(product: Product) {
    const portrait = portraits.current.get(product.id);
    const loaded = portrait && portrait.complete && portrait.naturalWidth > 0;
    if (
      product.id === active?.id ||
      (loaded && decodedSources.current.get(portrait) === (portrait.currentSrc || portrait.src))
    ) {
      setSelection({ activeId: product.id });
    } else {
      setSelection({ activeId: active?.id, pendingId: product.id });
      if (loaded) preparePortrait(product, portrait, photoFailures.has(product.id));
    }
  }

  const { handlers, hintVisible, dismissHint } = usePortraitSwipe({
    enabled: hasMultipleLooks,
    onStep: (direction) => {
      const nextIndex = Math.max(0, Math.min(looks.length - 1, activeIndex + direction));
      const next = looks[nextIndex];
      if (next) selectPortrait(next.product);
    },
  });

  if (!active) {
    return (
      <div className="catalog-message" {...focusHandlers}>
        <p role="status">{t('store.lookbook.scene.empty')}</p>
        <button ref={cardsButton} type="button" className="button" onClick={onShowCards}>
          {t('store.lookbook.view.allCards')}
        </button>
      </div>
    );
  }

  const slideIndex = campaignLooks.findIndex(({ productId }) => productId === active.id);

  return (
    <section
      className="mobile-collection-scene"
      aria-label={t('store.lookbook.scene.label')}
      {...focusHandlers}
    >
      <div className="mobile-scene-art" {...handlers}>
        <div
          className="mobile-scene-portraits"
          data-switchable={hasMultipleLooks}
          style={{ transform: `translateX(${-slideIndex * 100}%)` }}
        >
          {/* Campaign positions stay fixed even when a filter removes the other portrait. */}
          {campaignLooks.map((look) => {
            const product = looks.find((item) => item.look === look)?.product;
            const image = `${campaignImageDirectory}/${look.image}`;
            const usingCatalogPhoto = photoFailures.has(look.productId);
            const source = usingCatalogPhoto ? product?.image : `${image}-384.webp`;
            return (
              <div className="mobile-scene-slide" key={look.productId} aria-hidden="true">
                {product && (
                  <img
                    key={usingCatalogPhoto ? `catalog:${source}` : 'campaign'}
                    ref={(portrait) => {
                      if (portrait) portraits.current.set(product.id, portrait);
                      else portraits.current.delete(product.id);
                    }}
                    className="mobile-scene-portrait"
                    src={source}
                    srcSet={
                      usingCatalogPhoto
                        ? undefined
                        : `${image}-384.webp 384w, ${image}-768.webp 768w`
                    }
                    sizes="100vw"
                    alt=""
                    width={768}
                    height={960}
                    loading="eager"
                    draggable={false}
                    onLoad={(event) =>
                      preparePortrait(product, event.currentTarget, usingCatalogPhoto)
                    }
                    onError={(event) =>
                      recordPhotoFailure(product, event.currentTarget, usingCatalogPhoto)
                    }
                  />
                )}
              </div>
            );
          })}
        </div>
        <div className="mobile-scene-caption" aria-live="polite" aria-atomic="true">
          <h3 id={titleId}>{t(active.modelName ?? active.name)}</h3>
          <div className="mobile-scene-facts">
            <p>{t(active.color)}</p>
            <strong>{money(active.price, locale)}</strong>
          </div>
        </div>
        {hasMultipleLooks && <PortraitSwipeHint visible={hintVisible} />}
      </div>
      <div className="mobile-scene-actions">
        {hasMultipleLooks &&
          looks.map(({ look, product }) => (
            <button
              key={product.id}
              type="button"
              aria-pressed={active.id === product.id}
              onClick={() => {
                dismissHint();
                selectPortrait(product);
              }}
            >
              {t(`store.lookbook.scene.portrait.${look.image}`)}
            </button>
          ))}
        <button
          ref={detailsButton}
          type="button"
          className="mobile-scene-details"
          aria-describedby={titleId}
          onClick={() => onSelect(active)}
        >
          {t('store.lookbook.scene.details')} <BrandIcon name="arrow-right" size={16} />
        </button>
      </div>
      {showAllCards && (
        <button ref={cardsButton} type="button" className="mobile-scene-all" onClick={onShowCards}>
          {t('store.lookbook.view.allCards')} <BrandIcon name="arrow-right" size={16} />
        </button>
      )}
    </section>
  );
}
