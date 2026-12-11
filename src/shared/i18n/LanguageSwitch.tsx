import { useEffect } from 'react';
import { Dropdown } from '../ui/Dropdown';
import { useI18n } from './useI18n';
import type { Locale } from './locale';

function LanguageMenu() {
  const { locale, setLocale, t } = useI18n();
  return (
    <Dropdown<Locale>
      label={t('Мова сайту')}
      value={locale}
      options={[
        { value: 'uk', label: 'UK', lang: 'uk' },
        { value: 'en', label: 'EN', lang: 'en' },
      ]}
      onChange={setLocale}
      className="language-menu"
      triggerClassName="language-trigger"
      minWidth={140}
    />
  );
}

export function LanguageSwitch({ compact = false }: { compact?: boolean }) {
  const { locale, setLocale } = useI18n();
  useEffect(() => {
    document.documentElement.lang = locale;
    document.title = 'VIEUX FOU';
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute(
        'content',
        locale === 'uk'
          ? 'Vieux Fou. Відкрийте колекцію та світ бренду.'
          : 'Vieux Fou. Discover the collection and the world of the brand.',
      );
  }, [locale]);
  if (compact) return <LanguageMenu />;
  return (
    <div
      className="language-switch"
      role="group"
      aria-label={locale === 'uk' ? 'Мова сайту' : 'Site language'}
    >
      <button
        type="button"
        lang="uk"
        aria-label="Українська"
        aria-pressed={locale === 'uk'}
        onClick={() => setLocale('uk')}
      >
        UK
      </button>
      <span aria-hidden="true">/</span>
      <button
        type="button"
        lang="en"
        aria-label="English"
        aria-pressed={locale === 'en'}
        onClick={() => setLocale('en')}
      >
        EN
      </button>
    </div>
  );
}
