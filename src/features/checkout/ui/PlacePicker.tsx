import { useEffect, useId, useState } from 'react';
import { useI18n } from '../../../shared/i18n/useI18n';
import { loadPlaces, type Branch, type Carrier, type City } from '../api/commerce';

interface Props<T extends City | Branch> {
  kind: 'cities' | 'branches';
  carrier: Carrier | '';
  cityId?: string;
  selected: T | null;
  disabled: boolean;
  onChange: (value: T | null) => void;
}
export function PlacePicker<T extends City | Branch>({
  kind,
  carrier,
  cityId = '',
  selected,
  disabled,
  onChange,
}: Props<T>) {
  const { t } = useI18n();
  const id = useId();
  const [query, setQuery] = useState('');
  const [page, setPage] = useState(1);
  const [retry, setRetry] = useState(0);
  const [state, setState] = useState<{
    items: T[];
    hasMore: boolean;
    loading: boolean;
    error: boolean;
  }>({ items: [], hasMore: false, loading: true, error: false });
  const enabled = !disabled && Boolean(carrier) && (kind === 'cities' || Boolean(cityId));
  useEffect(() => {
    if (!enabled || !carrier) return;
    const controller = new AbortController();
    const timer = setTimeout(() => {
      void loadPlaces<T>(kind, carrier, cityId, query.trim(), page, controller.signal)
        .then((result) => {
          if (!controller.signal.aborted) setState({ ...result, loading: false, error: false });
        })
        .catch(() => {
          if (!controller.signal.aborted)
            setState({ items: [], hasMore: false, loading: false, error: true });
        });
    }, 300);
    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [enabled, carrier, cityId, kind, query, page, retry]);
  function search(value: string) {
    setQuery(value);
    setPage(1);
    setState({ items: [], hasMore: false, loading: true, error: false });
    onChange(null);
  }
  function changePage(value: number) {
    setPage(value);
    setState({ items: [], hasMore: false, loading: true, error: false });
  }
  const label = t(kind === 'cities' ? 'checkout.city' : 'checkout.branch');
  const options =
    selected && !state.items.some((item) => item.id === selected.id)
      ? [selected, ...state.items]
      : state.items;
  return (
    <div className="checkout-picker">
      <label className="field" htmlFor={`${id}-query`}>
        <span>{label}</span>
        <input
          id={`${id}-query`}
          type="search"
          value={query}
          maxLength={100}
          disabled={!enabled}
          placeholder={t('checkout.search')}
          autoComplete="off"
          onChange={(event) => search(event.target.value)}
          aria-describedby={`${id}-help`}
        />
      </label>
      <label className="field" htmlFor={`${id}-selection`}>
        <span className="sr-only">
          {t('checkout.select')} {label}
        </span>
        <select
          id={`${id}-selection`}
          size={5}
          value={selected?.id ?? ''}
          disabled={!enabled || state.loading || state.error}
          onChange={(event) =>
            onChange(options.find((item) => item.id === event.target.value) ?? null)
          }
        >
          <option value="" disabled>
            {t('checkout.select')}
          </option>
          {options.map((item) => (
            <option key={item.id} value={item.id}>
              {item.name}
              {'region' in item ? (item.region ? ` · ${item.region}` : '') : ` · ${item.address}`}
            </option>
          ))}
        </select>
      </label>
      <p id={`${id}-help`} className="checkout-help" role="status">
        {!enabled
          ? t(kind === 'cities' ? 'checkout.chooseCarrier' : 'checkout.chooseCity')
          : state.loading
            ? t('checkout.searching')
            : state.error
              ? t('checkout.directoryError')
              : state.items.length === 0
                ? t('checkout.noPlaces')
                : selected
                  ? selected.name
                  : t('checkout.chooseResult')}
      </p>
      {enabled && state.error ? (
        <button
          type="button"
          className="text-button"
          onClick={() => {
            setState({ ...state, loading: true, error: false });
            setRetry((value) => value + 1);
          }}
        >
          {t('checkout.retry')}
        </button>
      ) : null}
      {enabled && (page > 1 || state.hasMore) ? (
        <div className="checkout-pagination">
          <button
            type="button"
            className="text-button"
            disabled={state.loading || page === 1}
            onClick={() => changePage(page - 1)}
          >
            {t('checkout.previous')}
          </button>
          <span>{t('checkout.page', { 0: page })}</span>
          <button
            type="button"
            className="text-button"
            disabled={state.loading || !state.hasMore}
            onClick={() => changePage(page + 1)}
          >
            {t('checkout.next')}
          </button>
        </div>
      ) : null}
    </div>
  );
}
