import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import { useState, type FormEvent } from 'react';

import { subscribeNewsletter } from '../api/newsletter';
import './newsletter.css';

export function Newsletter({ onPrivacy }: { onPrivacy: () => void }) {
  const { t } = useI18n();
  const [state, setState] = useState<'idle' | 'pending' | 'done'>('idle');
  const [error, setError] = useState('');
  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'pending' || !event.currentTarget.reportValidity()) return;
    const email = String(new FormData(event.currentTarget).get('email') ?? '');
    setState('pending');
    setError('');
    try {
      await subscribeNewsletter(email);
      setState('done');
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Попробуйте ещё раз.');
      setState('idle');
    }
  }
  return (
    <section className="newsletter" aria-labelledby="newsletter-title">
      <div className="newsletter-copy">
        <h2 id="newsletter-title">{t('Подписка на обновления')}</h2>
        <p id="newsletter-description">
          {t('Оставьте email для новостей о товарах. Отправка писем пока не подключена.')}
        </p>
      </div>
      <div className="newsletter-right">
        {state === 'done' ? (
          <div className="newsletter-done" role="status">
            <BrandIcon name="check" size={24} />
            <div>
              <strong>{t('Email сохранён')}</strong>
              <span>{t('Спасибо за подписку.')}</span>
            </div>
          </div>
        ) : (
          <form onSubmit={subscribe} aria-busy={state === 'pending'}>
            <label className="sr-only" htmlFor="newsletter-email">
              {t('Ваш email')}
            </label>
            <div className="newsletter-input">
              <input
                id="newsletter-email"
                name="email"
                type="email"
                placeholder={t('Ваш email')}
                autoComplete="email"
                aria-describedby={
                  error ? 'newsletter-description newsletter-error' : 'newsletter-description'
                }
                maxLength={254}
                disabled={state === 'pending'}
                required
              />
              <button type="submit" disabled={state === 'pending'}>
                <span>{state === 'pending' ? t('Сохраняем…') : t('Подписаться')}</span>
                <BrandIcon name="arrow-right" size={20} />
              </button>
            </div>
            <div className="newsletter-consent">
              <label className="newsletter-consent-label">
                <span className="newsletter-checkbox">
                  <input
                    id="newsletter-consent"
                    name="consent"
                    type="checkbox"
                    disabled={state === 'pending'}
                    required
                  />
                  <BrandIcon name="check" size={14} />
                </span>
                <span>{t('Согласен на сохранение email в списке Vieux Fou.')}</span>
              </label>
              <button type="button" onClick={onPrivacy}>
                {t('Подробнее')}
              </button>
            </div>
            {error ? (
              <p id="newsletter-error" className="form-error" role="alert">
                {t(error)}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </section>
  );
}
