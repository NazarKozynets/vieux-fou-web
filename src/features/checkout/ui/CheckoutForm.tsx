import { BrandIcon } from '../../../shared/ui/BrandIcon';
import { useI18n } from '../../../shared/i18n/useI18n';
import type { FormEventHandler } from 'react';
import type { Customer } from '../../../shared/api/types';

interface Props {
  customer: Customer;
  pending: boolean;
  onChange: (key: keyof Customer, value: string) => void;
  onBack: () => void;
  submit: FormEventHandler<HTMLFormElement>;
}
export function CheckoutForm({ customer, pending, onChange, onBack, submit }: Props) {
  const { t } = useI18n();
  return (
    <form id="checkout-form" className="checkout-form" onSubmit={submit}>
      <button type="button" className="text-button back-to-bag" disabled={pending} onClick={onBack}>
        <BrandIcon name="arrow-left" size={16} /> {t('Вернуться в корзину')}
      </button>
      <p className="checkout-intro">{t('Контактные данные и адрес')}</p>
      {(
        [
          ['name', t('Имя и фамилия'), 'text', 'name', t('Александр Иванов')],
          ['email', 'Email', 'email', 'email', 'you@example.com'],
          ['phone', t('Телефон'), 'tel', 'tel', '+380 99 123 45 67'],
          ['city', t('Город'), 'text', 'address-level2', t('Киев')],
          ['address', t('Улица, дом, квартира'), 'text', 'street-address', t('Адрес доставки')],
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
            minLength={key === 'address' ? 5 : key === 'phone' ? 9 : 2}
            maxLength={key === 'email' ? 254 : key === 'address' ? 250 : key === 'phone' ? 22 : 100}
            disabled={pending}
            pattern={key === 'phone' ? '\\+?[0-9\\s\\(\\)\\-]{9,22}' : undefined}
            value={customer[key]}
            onChange={(event) => onChange(key, event.target.value)}
          />
        </label>
      ))}
      <p className="demo-note">
        {t('Тестовое оформление · Украина')}
        <br />
        {t('Оплата и реальная доставка пока не подключены.')}
      </p>
    </form>
  );
}
