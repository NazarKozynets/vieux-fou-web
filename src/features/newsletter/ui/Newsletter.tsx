import { useState, type FormEvent } from 'react';
import { ArrowUpRight, Check } from 'lucide-react';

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
        <p className="eyebrow">LA CORRESPONDANCE</p>
        <h2 id="newsletter-title">
          Продолжим
          <br />
          <i>знакомство?</i>
        </h2>
      </div>
      <div className="newsletter-right">
        <p>
          Новые вещи. Заметки из ателье.
          <br />
          Письма тем, кому близок наш почерк.
        </p>
        {state === 'done' ? (
          <div className="newsletter-done" role="status">
            <Check size={24} strokeWidth={1.2} />
            <div>
              <strong>Ты в списке.</strong>
              <span>Email сохранён. До новых встреч.</span>
            </div>
          </div>
        ) : (
          <form onSubmit={subscribe}>
            <label className="sr-only" htmlFor="newsletter-email">
              Твой email
            </label>
            <div className="newsletter-input">
              <input
                id="newsletter-email"
                name="email"
                type="email"
                placeholder="Твой email"
                autoComplete="email"
                maxLength={254}
                disabled={state === 'pending'}
                required
              />
              <button type="submit" aria-label="Подписаться" disabled={state === 'pending'}>
                {state === 'pending' ? '…' : <ArrowUpRight size={29} strokeWidth={1} />}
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
