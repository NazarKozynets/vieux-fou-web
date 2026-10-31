import { useState, type FormEvent } from 'react';
import { Check } from 'lucide-react';

import { subscribeNewsletter } from '../api/newsletter';

export function Newsletter({ onPrivacy }: { onPrivacy: () => void }) {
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
        <h2 id="newsletter-title">Подписка на обновления</h2>
        <p>Оставьте email для новостей о товарах. Отправка писем пока не подключена.</p>
      </div>
      <div className="newsletter-right">
        {state === 'done' ? (
          <div className="newsletter-done" role="status">
            <Check size={24} strokeWidth={1.2} />
            <div>
              <strong>Email сохранён</strong>
              <span>Спасибо за подписку.</span>
            </div>
          </div>
        ) : (
          <form onSubmit={subscribe}>
            <label className="sr-only" htmlFor="newsletter-email">
              Ваш email
            </label>
            <div className="newsletter-input">
              <input
                id="newsletter-email"
                name="email"
                type="email"
                placeholder="Ваш email"
                autoComplete="email"
                maxLength={254}
                disabled={state === 'pending'}
                required
              />
              <button type="submit" aria-label="Подписаться" disabled={state === 'pending'}>
                {state === 'pending' ? 'Сохраняем…' : 'Подписаться'}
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
                  Согласен на сохранение email в списке Vieux Fou.
                </label>{' '}
                <button type="button" onClick={onPrivacy}>
                  Подробнее
                </button>
              </span>
            </div>
            {error ? (
              <p className="form-error" role="alert">
                {error}
              </p>
            ) : null}
          </form>
        )}
      </div>
    </section>
  );
}
