import { useEffect, useId, useRef, useState } from 'react';
import { BrandIcon } from '../ui/BrandIcon';
import { useI18n } from './useI18n';
import type { Locale } from './locale';

function LanguageMenu() {
  const { locale, setLocale, t } = useI18n();
  const [open, setOpen] = useState(false);
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const options = useRef<(HTMLButtonElement | null)[]>([]);
  const pendingFocus = useRef(0);
  const id = useId();
  const locales: Locale[] = ['uk', 'en'];
  useEffect(() => {
    if (!open) return;
    options.current[pendingFocus.current]?.focus();
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) setOpen(false);
    }
    document.addEventListener('pointerdown', outside);
    return () => document.removeEventListener('pointerdown', outside);
  }, [open]);
  function close(restore = true) {
    setOpen(false);
    if (restore) trigger.current?.focus();
  }
  return (
    <div
      className="language-menu"
      ref={root}
      onBlur={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
      }}
    >
      <button
        type="button"
        className="language-trigger"
        ref={trigger}
        aria-label={t('Мова сайту')}
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? id : undefined}
        onClick={() => {
          pendingFocus.current = locale === 'uk' ? 0 : 1;
          setOpen(!open);
        }}
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            pendingFocus.current = event.key === 'ArrowDown' ? 0 : 1;
            setOpen(true);
          }
        }}
      >
        {locale.toUpperCase()} <BrandIcon name="chevron-down" size={12} />
      </button>
      {open ? (
        <div id={id} role="menu" aria-label={t('Мова сайту')} className="language-options">
          {locales.map((value, index) => (
            <button
              type="button"
              key={value}
              role="menuitemradio"
              aria-checked={locale === value}
              lang={value}
              tabIndex={-1}
              ref={(node) => {
                options.current[index] = node;
              }}
              onClick={() => {
                setLocale(value);
                close();
              }}
              onKeyDown={(event) => {
                const target =
                  event.key === 'Home'
                    ? 0
                    : event.key === 'End'
                      ? 1
                      : event.key === 'ArrowDown'
                        ? (index + 1) % 2
                        : event.key === 'ArrowUp'
                          ? (index + 1) % 2
                          : null;
                if (target !== null) {
                  event.preventDefault();
                  options.current[target]?.focus();
                }
                if (event.key === 'Escape') {
                  event.preventDefault();
                  event.stopPropagation();
                  close();
                }
              }}
            >
              {value.toUpperCase()}
              <span aria-hidden="true">
                {locale === value ? <BrandIcon name="check" size={12} /> : null}
              </span>
            </button>
          ))}
        </div>
      ) : null}
    </div>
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
