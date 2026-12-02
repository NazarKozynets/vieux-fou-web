import { FittingViewer } from '../../features/fitting-preview/ui/FittingViewer';
import { useState } from 'react';
import { preparedProfiles } from '../../features/fitting-preview/model/prepared-profiles';
import type { PreparedProfile } from '../../features/fitting-preview/model/match-profile';
import { FittingMeasurements } from '../../features/fitting-preview/ui/FittingMeasurements';
import { LanguageSwitch } from '../../shared/i18n/LanguageSwitch';
import { useI18n } from '../../shared/i18n/useI18n';
import { BrandIcon } from '../../shared/ui/BrandIcon';
import { Wordmark } from '../../widgets/brand/Brand';
import {
  useFittingPublication,
  type FittingPublication,
  type PublishedVariant,
} from '../../shared/api/fitting-publication';
import './fitting-preview.css';

export function FittingPreviewPage() {
  const query = new URLSearchParams(window.location.search);
  const product = query.get('product');
  return product ? (
    <PublishedPreview product={product} size={query.get('size')} color={query.get('color')} />
  ) : (
    <PreviewContent profiles={preparedProfiles} />
  );
}

function PublishedPreview({
  product,
  size,
  color,
}: {
  product: string;
  size: string | null;
  color: string | null;
}) {
  const { t } = useI18n();
  const publication = useFittingPublication(product);
  if (!publication.data)
    return (
      <div className="fitting-page">
        <header className="fitting-header">
          <a className="fitting-back" href="/">
            {t('fitting.collection')}
          </a>
          <LanguageSwitch />
        </header>
        <main className="fitting-details">
          <p role="status">{t(publication.loading ? 'fitting.loading' : 'fitting.unavailable')}</p>
        </main>
      </div>
    );
  return <PublishedContent publication={publication.data} size={size} color={color} />;
}

function PublishedContent({
  publication,
  size,
  color,
}: {
  publication: FittingPublication;
  size: string | null;
  color: string | null;
}) {
  const { t, locale } = useI18n();
  const [variant, setVariant] = useState<PublishedVariant | null>(
    () =>
      publication.variants.find(
        (v) => (!size || v.size === size.toLowerCase()) && (!color || v.color === color),
      ) ?? null,
  );
  return (
    <PreviewContent
      profiles={variant?.profiles ?? []}
      title={publication.product.name[locale]}
      color={variant?.colorName[locale]}
      size={variant?.size}
    >
      {!variant ? <p role="status">{t('fitting.unavailable')}</p> : null}
      <label className="fitting-profile-select">
        <span>{t('fitting.variant')}</span>
        <select
          value={variant ? `${variant.size}/${variant.color}` : ''}
          onChange={(event) => {
            setVariant(
              publication.variants.find((v) => `${v.size}/${v.color}` === event.target.value) ??
                null,
            );
          }}
        >
          {!variant ? (
            <option value="" disabled>
              {t('fitting.chooseVariant')}
            </option>
          ) : null}
          {publication.variants.map((v) => (
            <option key={`${v.size}/${v.color}`} value={`${v.size}/${v.color}`}>
              {v.size.toUpperCase()} · {v.colorName[locale]}
            </option>
          ))}
        </select>
      </label>
    </PreviewContent>
  );
}

function PreviewContent({
  profiles,
  title,
  color,
  size,
  children,
}: {
  profiles: readonly PreparedProfile[];
  title?: string;
  color?: string;
  size?: string;
  children?: import('react').ReactNode;
}) {
  const { t } = useI18n();
  const [selected, setProfile] = useState<PreparedProfile | null>(() => profiles[0] ?? null);
  const profile = profiles.find((p) => p.id === selected?.id) ?? profiles[0] ?? null;
  return (
    <div className="fitting-page">
      <header className="fitting-header">
        <a href="/" className="fitting-back">
          <BrandIcon name="arrow-left" />
          <span>{t('fitting.collection')}</span>
        </a>
        <a href="/" className="fitting-wordmark" aria-label={t('Vieux Fou — главная')}>
          <Wordmark />
        </a>
        <LanguageSwitch />
      </header>
      <main className="fitting-layout">
        {profile ? (
          <FittingViewer
            modelUrl={profile.modelUrl}
            posterUrl={profile.posterUrl}
            views={profile.views}
            modelBytes={profile.modelBytes}
          />
        ) : (
          <section className="fitting-stage">
            <p className="fitting-stage-message" role="status">
              {t('fitting.unavailable')}
            </p>
          </section>
        )}
        <aside className="fitting-details">
          <p className="fitting-eyebrow">{t('fitting.eyebrow')}</p>
          <h1>{title ?? t('fitting.title')}</h1>
          <p className="fitting-description">{t('fitting.description')}</p>
          {!title || color ? (
            <div className="fitting-fabric">
              {!title ? <span className="fitting-fabric-swatch" /> : null}
              <div>
                <span>{color ?? t('fitting.cream')}</span>
                <small>
                  {size
                    ? `${t('fitting.preparedSize')} ${size.toUpperCase()}`
                    : t('fitting.sampleSize')}
                </small>
              </div>
            </div>
          ) : null}
          {children}
          <FittingMeasurements profiles={profiles} selected={profile} onSelect={setProfile} />
          <p className="fitting-note">
            {t(profile ? 'fitting.approximate' : title ? 'fitting.unavailable' : 'fitting.note')}
          </p>
          <div className="fitting-instructions">
            <p>{t('fitting.how')}</p>
            <ol>
              <li>{t('fitting.drag')}</li>
              <li>{t('fitting.pinch')}</li>
              <li>{t('fitting.buttons')}</li>
            </ol>
          </div>
        </aside>
      </main>
      <footer className="fitting-footer">
        <span>{t(title ? 'fitting.preparedFooter' : 'fitting.footer')}</span>
        <span>VIEUX FOU</span>
      </footer>
    </div>
  );
}
