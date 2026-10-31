import type { FormEventHandler } from 'react';
import { ArrowLeft } from 'lucide-react';
import type { Customer } from '../../../shared/api/types';

interface Props {
  customer: Customer;
  pending: boolean;
  onChange: (key: keyof Customer, value: string) => void;
  onBack: () => void;
  submit: FormEventHandler<HTMLFormElement>;
}
export function CheckoutForm({ customer, pending, onChange, onBack, submit }: Props) {
  return (
    <form id="checkout-form" className="checkout-form" onSubmit={submit}>
      <button type="button" className="text-button back-to-bag" disabled={pending} onClick={onBack}>
        <ArrowLeft size={16} /> Вернуться в корзину
      </button>
      <p className="checkout-intro">Куда отправить твой характер?</p>
      {(
        [
          ['name', 'Имя и фамилия', 'text', 'name', 'Александр Иванов'],
          ['email', 'Email', 'email', 'email', 'you@example.com'],
          ['phone', 'Телефон', 'tel', 'tel', '+380 99 123 45 67'],
          ['city', 'Город', 'text', 'address-level2', 'Киев'],
          ['address', 'Улица, дом, квартира', 'text', 'street-address', 'Адрес доставки'],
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
        Тестовое оформление · Украина
        <br />
        Оплата и реальная доставка пока не подключены.
      </p>
    </form>
  );
}
