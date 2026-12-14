import type { FormEventHandler } from 'react';
import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import { privacyHref } from '../../../shared/lib/storefront-view';
import type { Customer } from '../../../shared/api/types';
import {
  type Branch,
  type Carrier,
  type City,
  type PaymentMethod,
  type Selection,
} from '../api/commerce';
import { PlacePicker } from './PlacePicker';
import type { CommerceOptionsState } from '../model/useCommerceOptions';
import './checkout.css';

interface Props {
  customer: Customer;
  pending: boolean;
  onChange: (key: keyof Customer, value: string) => void;
  onBack: () => void;
  submit: FormEventHandler<HTMLFormElement>;
  selection: Selection;
  onSelection: (value: Selection) => void;
  commerce: CommerceOptionsState;
}
export function CheckoutForm({
  customer,
  pending,
  onChange,
  onBack,
  submit,
  selection,
  onSelection,
  commerce,
}: Props) {
  const { t } = useI18n();
  const { options, failed, retry } = commerce;
  return (
    <form id="checkout-form" className="checkout-form" onSubmit={submit}>
      <button type="button" className="text-button back-to-bag" disabled={pending} onClick={onBack}>
        <BrandIcon name="arrow-left" size={16} /> {t('Вернуться в корзину')}
      </button>
      <p className="checkout-intro">
        {t('checkout.contact')}{' '}
        <a className="checkout-privacy" href={privacyHref} target="_blank" rel="noopener">
          {t('privacy.title')}
          <span className="sr-only"> ({t('privacy.newTab')})</span>
        </a>
      </p>
      {(
        [
          ['name', t('Имя и фамилия'), 'text', 'name', t('Александр Иванов')],
          ['email', t('checkout.email'), 'email', 'email', 'you@example.com'],
          ['phone', t('Телефон'), 'tel', 'tel', '+380 99 123 45 67'],
        ] as const
      ).map(([key, label, type, autocomplete, placeholder]) => (
        <label key={key} className="field">
          <span>{label}</span>
          <input
            name={key}
            type={type}
            autoComplete={autocomplete}
            placeholder={placeholder}
            required
            minLength={key === 'phone' ? 9 : 2}
            maxLength={key === 'email' ? 254 : key === 'phone' ? 22 : 100}
            disabled={pending}
            pattern={key === 'phone' ? '\\+?[0-9\\s\\(\\)\\-]{9,22}' : undefined}
            value={customer[key]}
            onChange={(event) => onChange(key, event.target.value)}
          />
        </label>
      ))}
      <DeliveryFields
        pending={pending}
        selection={selection}
        onSelection={onSelection}
        options={options}
      />
      <PaymentFields
        pending={pending}
        selection={selection}
        onSelection={onSelection}
        options={options}
      />
      {failed ? (
        <div role="alert" className="form-error">
          <p>{t('checkout.unavailable')}</p>
          <button
            type="button"
            className="text-button"
            disabled={pending}
            onClick={() => {
              retry();
            }}
          >
            {t('checkout.retry')}
          </button>
        </div>
      ) : !options ? (
        <p role="status" className="checkout-help">
          {t('checkout.loadingOptions')}
        </p>
      ) : null}
    </form>
  );
}

interface SelectionFieldsProps {
  pending: boolean;
  selection: Selection;
  onSelection: (value: Selection) => void;
  options: CommerceOptionsState['options'];
}
function DeliveryFields({ pending, selection, onSelection, options }: SelectionFieldsProps) {
  const { t } = useI18n();
  const carrierNames: Record<Carrier, string> = {
    nova_poshta: t('checkout.novaPoshta'),
    ukrposhta: t('checkout.ukrposhta'),
  };
  return (
    <fieldset className="checkout-section" disabled={pending}>
      <legend>{t('checkout.delivery')}</legend>
      <p className="checkout-help">{t('checkout.ukraineOnly')}</p>
      {(['nova_poshta', 'ukrposhta'] as const).map((carrier) => (
        <label key={carrier} className="checkout-choice">
          <input
            type="radio"
            name="carrier"
            value={carrier}
            checked={selection.carrier === carrier}
            disabled={!options?.carriers[carrier]}
            onChange={() => onSelection({ ...selection, carrier, city: null, branch: null })}
          />
          <span>
            {carrierNames[carrier]}
            {!options?.carriers[carrier] ? ` · ${t('checkout.unavailableShort')}` : ''}
          </span>
        </label>
      ))}
      <PlacePicker<City>
        key={selection.carrier || 'city'}
        kind="cities"
        carrier={selection.carrier}
        selected={selection.city}
        disabled={pending || !selection.carrier || !options?.carriers[selection.carrier]}
        onChange={(city) => onSelection({ ...selection, city, branch: null })}
      />
      <PlacePicker<Branch>
        key={`${selection.carrier}:${selection.city?.id ?? ''}`}
        kind="branches"
        carrier={selection.carrier}
        cityId={selection.city?.id}
        selected={selection.branch}
        disabled={pending || !selection.carrier || !options?.carriers[selection.carrier]}
        onChange={(branch) => onSelection({ ...selection, branch })}
      />
    </fieldset>
  );
}

function PaymentFields({ pending, selection, onSelection, options }: SelectionFieldsProps) {
  const { t } = useI18n();
  const methodNames: Record<PaymentMethod, string> = {
    monobank: 'monobank',
    liqpay: 'LiqPay',
    cod: t('checkout.cod'),
  };
  return (
    <fieldset className="checkout-section" disabled={pending}>
      <legend>{t('checkout.payment')}</legend>
      {(['monobank', 'liqpay', 'cod'] as const).map((method) => (
        <label key={method} className="checkout-choice">
          <input
            type="radio"
            name="paymentMethod"
            value={method}
            checked={selection.paymentMethod === method}
            disabled={!options?.methods[method]}
            onChange={() => onSelection({ ...selection, paymentMethod: method })}
          />
          <span>
            {methodNames[method]}
            {!options?.methods[method] ? ` · ${t('checkout.unavailableShort')}` : ''}
          </span>
        </label>
      ))}
      <p className="checkout-help">
        {t(selection.paymentMethod === 'cod' ? 'checkout.codHelp' : 'checkout.bankHelp')}
      </p>
    </fieldset>
  );
}
