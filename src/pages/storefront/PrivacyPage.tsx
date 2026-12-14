import { useEffect, useRef, useState, type MouseEventHandler } from 'react';
import { useI18n } from '../../shared/i18n/useI18n';
import { storefrontHref } from '../../shared/lib/storefront-view';
import { BrandIcon } from '../../shared/ui/BrandIcon';
import './privacy.css';

const policySections = [
  {
    id: 'privacy-newsletter',
    title: 'privacy.newsletter.title',
    paragraphs: ['privacy.newsletter.storage', 'privacy.newsletter.consent'],
  },
  {
    id: 'privacy-orders',
    title: 'privacy.orders.title',
    paragraphs: ['privacy.orders.storage', 'privacy.orders.basis'],
  },
  {
    id: 'privacy-recipients',
    title: 'privacy.recipients.title',
    paragraphs: [
      'privacy.recipients.shop',
      'privacy.recipients.delivery',
      'privacy.recipients.payment',
    ],
  },
  {
    id: 'privacy-retention',
    title: 'privacy.retention.title',
    paragraphs: ['privacy.retention.rules'],
  },
  {
    id: 'privacy-rights',
    title: 'privacy.rights.title',
    paragraphs: ['privacy.rights.access', 'privacy.rights.requests'],
  },
  {
    id: 'privacy-browser',
    title: 'privacy.browser.title',
    paragraphs: ['privacy.browser.storage', 'privacy.browser.session'],
  },
  { id: 'privacy-laws', title: 'privacy.laws.title', paragraphs: [] },
] as const;

function sectionFromHash() {
  return policySections.find(({ id }) => window.location.hash === `#${id}`)?.id;
}

function focusSection(id: string) {
  const target = document.getElementById(id);
  if (!target) return;
  target.focus({ preventScroll: true });
  const offset = Number.parseFloat(getComputedStyle(target).scrollMarginTop) || 0;
  window.scrollTo({
    top: window.scrollY + target.getBoundingClientRect().top - offset,
    behavior: 'instant',
  });
}

export function PrivacyPage({ onCatalog }: { onCatalog: MouseEventHandler<HTMLAnchorElement> }) {
  const { t } = useI18n();
  const title = useRef<HTMLHeadingElement>(null);
  const [current, setCurrent] = useState(() => sectionFromHash() ?? policySections[0].id);

  useEffect(() => {
    const id = sectionFromHash();
    if (id) focusSection(id);
    else title.current?.focus({ preventScroll: true });

    const sync = () => {
      const next = sectionFromHash();
      setCurrent(next ?? policySections[0].id);
      if (next) focusSection(next);
    };
    window.addEventListener('hashchange', sync);
    return () => window.removeEventListener('hashchange', sync);
  }, []);

  return (
    <article className="privacy-page store-container" aria-labelledby="privacy-title">
      <div className="privacy-intro">
        <a className="privacy-catalog-link" href={storefrontHref('catalog')} onClick={onCatalog}>
          <BrandIcon name="arrow-left" size={16} />
          {t('privacy.catalog')}
        </a>
        <h1 id="privacy-title" tabIndex={-1} ref={title}>
          {t('privacy.title')}
        </h1>
        <p>{t('privacy.demo')}</p>
      </div>

      <nav className="privacy-contents" aria-labelledby="privacy-contents-title">
        <h2 id="privacy-contents-title">{t('privacy.contents')}</h2>
        <ul>
          {policySections.map(({ id, title }) => (
            <li key={id}>
              <a href={`#${id}`} aria-current={current === id ? 'location' : undefined}>
                {t(title)}
              </a>
            </li>
          ))}
        </ul>
      </nav>

      <div className="privacy-sections">
        {policySections.map(({ id, title, paragraphs }) => (
          <section key={id} id={id} tabIndex={-1} aria-labelledby={`${id}-title`}>
            <h2 id={`${id}-title`}>{t(title)}</h2>
            {paragraphs.map((paragraph) => (
              <p key={paragraph}>{t(paragraph)}</p>
            ))}
            {id === 'privacy-laws' && (
              <ul>
                <li>
                  <a href="https://zakon.rada.gov.ua/laws/show/2297-17#Text">
                    {t('privacy.laws.data')}
                  </a>
                </li>
                <li>
                  <a href="https://zakon.rada.gov.ua/laws/show/675-19#Text">
                    {t('privacy.laws.commerce')}
                  </a>
                </li>
              </ul>
            )}
          </section>
        ))}
      </div>
    </article>
  );
}
