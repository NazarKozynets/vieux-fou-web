import { FittingViewer } from '../../features/fitting-preview/ui/FittingViewer';
import { useState } from 'react';
import { preparedProfiles } from '../../features/fitting-preview/model/prepared-profiles';
import type { PreparedProfile } from '../../features/fitting-preview/model/match-profile';
import { FittingMeasurements } from '../../features/fitting-preview/ui/FittingMeasurements';
import { LanguageSwitch } from '../../shared/i18n/LanguageSwitch';
import { useI18n } from '../../shared/i18n/useI18n';
import { BrandIcon } from '../../shared/ui/BrandIcon';
import { Wordmark } from '../../widgets/brand/Brand';
import './fitting-preview.css';

export function FittingPreviewPage() {
  const { t } = useI18n();
  const [profile, setProfile] = useState<PreparedProfile | null>(() => preparedProfiles[0] ?? null);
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
        <FittingViewer modelUrl={profile?.modelUrl} />
        <aside className="fitting-details">
          <p className="fitting-eyebrow">{t('fitting.eyebrow')}</p>
          <h1>{t('fitting.title')}</h1>
          <p className="fitting-description">{t('fitting.description')}</p>
          <div className="fitting-fabric">
            <span className="fitting-fabric-swatch" />
            <div>
              <span>{t('fitting.cream')}</span>
              <small>{t('fitting.sampleSize')}</small>
            </div>
          </div>
          <FittingMeasurements
            profiles={preparedProfiles}
            selected={profile}
            onSelect={setProfile}
          />
          <p className="fitting-note">{t(profile ? 'fitting.approximate' : 'fitting.note')}</p>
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
        <span>{t('fitting.footer')}</span>
        <span>VIEUX FOU</span>
      </footer>
    </div>
  );
}
