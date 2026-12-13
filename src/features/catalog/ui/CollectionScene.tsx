import { useId, useRef, useState } from 'react';
import { catalogPresentation } from '../../../entities/product/model/catalog-presentation';
import type { Product } from '../../../entities/product/model/types';
import { modelKey } from '../../../entities/product/model/variants';
import { useI18n } from '../../../shared/i18n/useI18n';
import { money } from '../../../shared/lib/money';
import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { campaignImageDirectory, campaignLooks } from '../model/campaign';

interface Props {
  products: readonly Product[];
  modelCount: number;
  onSelect: (product: Product) => void;
  onShowCards: () => void;
}

export function CollectionScene({ products, modelCount, onSelect, onShowCards }: Props) {
  const { t } = useI18n();
  const [activeId, setActiveId] = useState<string | null>(null);
  const activePin = useRef<HTMLButtonElement>(null);
  const previewId = useId();
  const pins = campaignLooks.flatMap((look) => {
    const product = products.find((candidate) => candidate.id === look.productId);
    return product ? [{ look, product }] : [];
  });
  const active = pins.find(({ product }) => product.id === activeId)?.product;
  const markedModels = new Set(pins.map(({ product }) => modelKey(product)));
  const sceneImage = `${campaignImageDirectory}/scene`;

  function dismissPreview() {
    setActiveId(null);
    activePin.current?.focus();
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
      <div className="campaign-scene-body">
        <div className="campaign-scene-frame">
          <div className="campaign-scene-canvas">
            <img
              className="campaign-scene-image"
              src={`${sceneImage}-1600.webp`}
              srcSet={`${sceneImage}-960.webp 960w, ${sceneImage}-1600.webp 1600w`}
              sizes="(max-width: 767px) 130vw, (max-width: 1439px) 92vw, 1312px"
              alt={t('store.lookbook.scene.alt')}
              width={1600}
              height={900}
              decoding="async"
            />
            {pins.map(({ look, product }) => {
              const selected = product.id === active?.id;
              return (
                <button
                  key={product.id}
                  type="button"
                  className="campaign-pin"
                  style={{ left: `${look.x}%`, top: `${look.y}%` }}
                  aria-label={t('store.lookbook.scene.pin', {
                    0: t(product.modelName ?? product.name),
                    1: t(product.color),
                  })}
                  aria-pressed={selected}
                  aria-controls={selected ? previewId : undefined}
                  onClick={(event) => {
                    activePin.current = event.currentTarget;
                    setActiveId(selected ? null : product.id);
                  }}
                  onKeyDown={(event) => {
                    if (selected && event.key === 'Escape') dismissPreview();
                  }}
                >
                  <span aria-hidden="true">+</span>
                </button>
              );
            })}
          </div>
        </div>
        {active && (
          <div
            className="campaign-preview"
            id={previewId}
            role="group"
            aria-label={t(active.modelName ?? active.name)}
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
                onKeyDown={(event) => {
                  if (event.key === 'Escape') dismissPreview();
                }}
              >
                {t('store.lookbook.scene.details')} <BrandIcon name="arrow-right" size={16} />
              </button>
            </div>
            <button
              type="button"
              className="icon-button campaign-preview-close"
              aria-label={t('store.lookbook.scene.close')}
              onClick={dismissPreview}
              onKeyDown={(event) => {
                if (event.key === 'Escape') dismissPreview();
              }}
            >
              <BrandIcon name="close" size={16} />
            </button>
          </div>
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
