import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import { useState, type FormEvent } from 'react';

import { subscribeNewsletter } from '../api/newsletter';

export function Newsletter({ onPrivacy }: { onPrivacy: () => void }) {
  const { t } = useI18n();
  const [state, setState] = useState<'idle' | 'pending' | 'done'>('idle');
  const [error, setError] = useState('');
  async function subscribe(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (state === 'pending') return;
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
      <div>
        <h2 id="newsletter-title">{t('Подписка на обновления')}</h2>
        <p>{t('Оставьте email для новостей о товарах. Отправка писем пока не подключена.')}</p>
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
          <form onSubmit={subscribe}>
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
                maxLength={254}
                disabled={state === 'pending'}
                required
              />
              <button type="submit" aria-label={t('Подписаться')} disabled={state === 'pending'}>
                {state === 'pending' ? t('Сохраняем…') : t('Подписаться')}
              </button>
            </div>
            <div className="consent">
              <input
                id="newsletter-consent"
                type="checkbox"
                disabled={state === 'pending'}
                required
              />
              <span>
                <label htmlFor="newsletter-consent">
                  {t('Согласен на сохранение email в списке Vieux Fou.')}
                </label>{' '}
                <button type="button" onClick={onPrivacy}>
                  {t('Подробнее')}
                </button>
              </span>
            </div>
            {error ? (
              <p className="form-error" role="alert">
                {t(error)}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </section>
  );
}
