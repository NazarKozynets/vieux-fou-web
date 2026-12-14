import type { MouseEventHandler } from 'react';
import { useI18n } from '../../shared/i18n/useI18n';
import { LanguageSwitch } from '../../shared/i18n/LanguageSwitch';
import { privacyHref, storefrontHref } from '../../shared/lib/storefront-view';
import './footer.css';

export function Wordmark({ className = '' }: { className?: string }) {
  return <span className={'brand-wordmark ' + className} role="img" aria-label="VIEUX FOU" />;
}
export function Monogram() {
  const { t } = useI18n();
  return <span className="brand-monogram" role="img" aria-label={t('Монограмма Vieux Fou')} />;
}
export type Info = 'story' | 'delivery' | 'contact' | null;

// Feather shapes. See public/Feather-LICENSE.txt.
function HeaderIcon({ name }: { name: 'heart' | 'bag' }) {
  return (
    <svg
      width="20"
      height="20"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      focusable="false"
    >
      {name === 'heart' ? (
        <path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78l1.06 1.06L12 21.23l7.78-7.78 1.06-1.06a5.5 5.5 0 0 0 0-7.78z" />
      ) : (
        <>
          <path d="M6 2L3 6v14a2 2 0 0 0 2 2h14a2 2 0 0 0 2-2V6l-3-4z" />
          <path d="M3 6h18M16 10a4 4 0 0 1-8 0" />
        </>
      )}
    </svg>
  );
}

interface HeaderProps {
  count: number;
  favorites: number;
  onHome: () => void;
  onCart: () => void;
  onFavorites: () => void;
}
export function Header({ count, favorites, onHome, onCart, onFavorites }: HeaderProps) {
  const { t } = useI18n();
  return (
    <>
      <header className="store-header">
        <div className="store-container header-main">
          <div className="header-start">
            <LanguageSwitch compact />
          </div>
          <a
            href={storefrontHref('catalog')}
            className="header-logo"
            aria-label={t('Vieux Fou — главная')}
            onClick={(event) => {
              if (
                event.metaKey ||
                event.ctrlKey ||
                event.shiftKey ||
                event.altKey ||
                event.button !== 0
              )
                return;
              event.preventDefault();
              onHome();
            }}
          >
            <Wordmark />
          </a>
          <div className="header-actions">
            <div className="header-bag-actions">
              <button
                className="header-action"
                aria-label={t('Показать избранное')}
                onClick={onFavorites}
              >
                <HeaderIcon name="heart" />
                {favorites ? <b>{favorites}</b> : null}
              </button>
              <button
                className="header-action"
                aria-label={t('Открыть корзину, товаров:') + ' ' + count}
                onClick={onCart}
              >
                <HeaderIcon name="bag" />
                {count ? <b>{count}</b> : null}
              </button>
            </div>
          </div>
        </div>
      </header>
    </>
  );
}
export function Footer({
  onInfo,
  onPrivacy,
  privacyActive = false,
  motionEnabled,
  onMotionChange,
}: {
  onInfo: (info: Info) => void;
  onPrivacy: MouseEventHandler<HTMLAnchorElement>;
  privacyActive?: boolean;
  motionEnabled: boolean;
  onMotionChange: (enabled: boolean) => void;
}) {
  const { t } = useI18n();
  return (
    <footer className="store-footer">
      <div className="store-container footer-main">
        <div className="footer-brand">
          <Monogram />
          <span className="footer-copyright">© 2026</span>
        </div>
        <div className="footer-details">
          <nav aria-label={t('Информация о магазине')}>
            <button onClick={() => onInfo('story')}>{t('О бренде')}</button>
            <button onClick={() => onInfo('delivery')}>{t('Доставка и возврат')}</button>
            <button onClick={() => onInfo('contact')}>{t('Контакты')}</button>
            <a
              href={privacyHref}
              onClick={onPrivacy}
              aria-current={privacyActive ? 'page' : undefined}
            >
              {t('Конфиденциальность')}
            </a>
          </nav>
          <button
            type="button"
            className="motion-switch"
            role="switch"
            aria-checked={motionEnabled}
            onClick={() => onMotionChange(!motionEnabled)}
          >
            <span>{t('Фонова анімація')}</span>
            <span className="motion-switch-track" aria-hidden="true">
              <span />
            </span>
          </button>
        </div>
      </div>
    </footer>
  );
}
