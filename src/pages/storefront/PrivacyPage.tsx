import { useEffect, useRef, type MouseEventHandler } from 'react';
import { useI18n } from '../../shared/i18n/useI18n';
import { storefrontHref } from '../../shared/lib/storefront-view';
import './privacy.css';

export function PrivacyPage({ onCatalog }: { onCatalog: MouseEventHandler<HTMLAnchorElement> }) {
  const { t } = useI18n();
  const title = useRef<HTMLHeadingElement>(null);

  useEffect(() => {
    title.current?.focus({ preventScroll: true });
  }, []);

  return (
    <article className="privacy-page store-container" aria-labelledby="privacy-title">
      <div className="privacy-intro">
        <a className="privacy-catalog-link" href={storefrontHref('catalog')} onClick={onCatalog}>
          {t('privacy.catalog')}
        </a>
        <h1 id="privacy-title" tabIndex={-1} ref={title}>
          {t('privacy.title')}
        </h1>
        <p>{t('privacy.demo')}</p>
      </div>

      <section>
        <h2>{t('privacy.newsletter.title')}</h2>
        <p>{t('privacy.newsletter.storage')}</p>
        <p>{t('privacy.newsletter.consent')}</p>
      </section>

      <section>
        <h2>{t('privacy.orders.title')}</h2>
        <p>{t('privacy.orders.storage')}</p>
        <p>{t('privacy.orders.basis')}</p>
      </section>

      <section>
        <h2>{t('privacy.recipients.title')}</h2>
        <p>{t('privacy.recipients.shop')}</p>
        <p>{t('privacy.recipients.delivery')}</p>
        <p>{t('privacy.recipients.payment')}</p>
      </section>

      <section>
        <h2>{t('privacy.retention.title')}</h2>
        <p>{t('privacy.retention.rules')}</p>
      </section>

      <section>
        <h2>{t('privacy.rights.title')}</h2>
        <p>{t('privacy.rights.access')}</p>
        <p>{t('privacy.rights.requests')}</p>
      </section>

      <section>
        <h2>{t('privacy.browser.title')}</h2>
        <p>{t('privacy.browser.storage')}</p>
        <p>{t('privacy.browser.session')}</p>
      </section>

      <section className="privacy-sources">
        <h2>{t('privacy.laws.title')}</h2>
        <ul>
          <li>
            <a href="https://zakon.rada.gov.ua/laws/show/2297-17#Text">{t('privacy.laws.data')}</a>
          </li>
          <li>
            <a href="https://zakon.rada.gov.ua/laws/show/675-19#Text">
              {t('privacy.laws.commerce')}
            </a>
          </li>
        </ul>
      </section>
    </article>
  );
}
