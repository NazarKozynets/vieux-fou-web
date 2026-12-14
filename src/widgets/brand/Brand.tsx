import type { MouseEventHandler } from 'react';
import { useI18n } from '../../shared/i18n/useI18n';
import { LanguageSwitch } from '../../shared/i18n/LanguageSwitch';
import { privacyHref, storefrontHref } from '../../shared/lib/storefront-view';
import { BrandIcon } from '../../shared/ui/BrandIcon';
import './footer.css';

export function Wordmark({ className = '' }: { className?: string }) {
  return <span className={'brand-wordmark ' + className} role="img" aria-label="VIEUX FOU" />;
}
export function Monogram() {
  const { t } = useI18n();
  return <span className="brand-monogram" role="img" aria-label={t('Монограмма Vieux Fou')} />;
}
export type Info = 'story' | 'delivery' | 'contact' | null;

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
                <BrandIcon name="heart" />
                {favorites ? <b>{favorites}</b> : null}
              </button>
              <button
                className="header-action"
                aria-label={t('Открыть корзину, товаров:') + ' ' + count}
                onClick={onCart}
              >
                <BrandIcon name="bag" />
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
