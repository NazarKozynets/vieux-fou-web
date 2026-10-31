import { useRef, useState, type FormEvent } from 'react';
import type { CartItem, Customer, OrderReceipt } from '../../../shared/api/types';
import { ApiError } from '../../../shared/api/http';
import { createOrder } from '../api/orders';

export function useCheckout(items: CartItem[], ready: boolean, onComplete: () => void) {
  const [receipt, setReceipt] = useState<OrderReceipt | null>(null);
  const [pending, setPending] = useState(false);
  const [error, setError] = useState('');
  const requestId = useRef('');
  const inFlight = useRef(false);
  const [customer, setCustomer] = useState<Customer>({
    name: '',
    email: '',
    phone: '',
    city: '',
    address: '',
  });
  function resetRequest() {
    requestId.current = '';
  }
  function changeCustomer(key: keyof Customer, value: string) {
    if (inFlight.current) return;
    setCustomer((current) => ({ ...current, [key]: value }));
    resetRequest();
  }
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (inFlight.current || !ready || !items.length) return;
    if (!requestId.current) requestId.current = crypto.randomUUID();
    inFlight.current = true;
    setPending(true);
    setError('');
    try {
      const result = await createOrder({ customer, items, requestId: requestId.current });
      setReceipt(result);
      onComplete();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Не удалось сохранить заказ.');
      if (caught instanceof ApiError && caught.status === 409) resetRequest();
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }
  return { receipt, pending, error, customer, changeCustomer, resetRequest, submit };
}
