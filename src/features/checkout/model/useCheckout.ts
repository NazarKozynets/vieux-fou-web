import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from 'react';
import type { CartItem, Customer } from '../../../shared/api/types';
import { ApiError } from '../../../shared/api/http';
import { confirmsSelection, createOrder, lookupOrder } from '../api/orders';
import {
  emptySelection,
  paymentRequest,
  type CheckoutOrder,
  type Payment,
  type PaymentMethod,
  type Selection,
} from '../api/commerce';
import {
  clearCheckout,
  clearPendingRequest,
  readCheckout,
  readPendingRequest,
  saveCheckout,
  savePendingRequest,
} from './session';
import { useCommerceOptions } from './useCommerceOptions';

export function useCheckout(
  items: CartItem[],
  ready: boolean,
  onComplete: () => void,
  active = false,
) {
  const [saved] = useState(readCheckout);
  const [initialPending] = useState(() => (saved ? null : readPendingRequest()));
  const [recoveryId, setRecoveryId] = useState(initialPending);
  const [recoveryPending, setRecoveryPending] = useState(Boolean(initialPending));
  const [recoveryError, setRecoveryError] = useState('');
  const [recoveryVersion, setRecoveryVersion] = useState(0);
  const unresolved = useRef(Boolean(initialPending));
  const [receipt, setReceipt] = useState(saved?.receipt ?? null);
  const [payment, setPayment] = useState<Payment | null>(null);
  const [pending, setPending] = useState(false);
  const [paymentPending, setPaymentPending] = useState(false);
  const [error, setError] = useState('');
  const [paymentError, setPaymentError] = useState('');
  const [pollVersion, setPollVersion] = useState(0);
  const [selection, setSelection] = useState<Selection>(emptySelection);
  const commerce = useCommerceOptions(active && !receipt && !recoveryId);
  const options = commerce.options;
  const commerceReady = Boolean(
    options &&
    selection.carrier &&
    options.carriers[selection.carrier] &&
    selection.paymentMethod &&
    options.methods[selection.paymentMethod] &&
    selection.city &&
    selection.branch,
  );
  const requestId = useRef(saved?.requestId ?? initialPending ?? '');
  const inFlight = useRef(false);
  const paymentFlight = useRef(false);
  const submittedOrder = useRef<CheckoutOrder | null>(null);
  const [customer, setCustomer] = useState<Customer>({
    name: '',
    email: '',
    phone: '',
    city: '',
    address: '',
  });
  function resetRequest() {
    if (!receipt && !unresolved.current) requestId.current = '';
  }
  function changeCustomer(key: keyof Customer, value: string) {
    if (inFlight.current || receipt || unresolved.current) return;
    setCustomer((current) => ({ ...current, [key]: value }));
    resetRequest();
  }
  function changeSelection(value: Selection) {
    if (inFlight.current || receipt || unresolved.current) return;
    setSelection(value);
    resetRequest();
  }
  async function startPayment(id: string, method: PaymentMethod) {
    if (paymentFlight.current) return;
    paymentFlight.current = true;
    setPaymentPending(true);
    setPaymentError('');
    try {
      const result = await paymentRequest('session', id, method);
      setPayment({
        ...result,
        checkout: ['pending', 'failed'].includes(result.status) ? result.checkout : undefined,
      });
    } catch {
      setPaymentError('checkout.paymentError');
    } finally {
      paymentFlight.current = false;
      setPaymentPending(false);
    }
  }
  async function retryPayment() {
    if (
      receipt?.paymentMethod &&
      (!payment || ['creating', 'pending', 'failed'].includes(payment.status))
    ) {
      await startPayment(requestId.current, receipt.paymentMethod);
      setPollVersion((version) => version + 1);
    }
  }
  useEffect(() => {
    if (!receipt?.paymentMethod || pending || paymentPending) return;
    const controller = new AbortController();
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    async function poll() {
      try {
        const result = await paymentRequest(
          'status',
          requestId.current,
          receipt!.paymentMethod!,
          controller.signal,
        );
        if (cancelled) return;
        setPayment((current) => ({
          ...result,
          checkout: ['pending', 'failed'].includes(result.status)
            ? (result.checkout ??
              (current && ['pending', 'failed'].includes(current.status)
                ? current.checkout
                : undefined))
            : undefined,
        }));
        if (['creating', 'pending'].includes(result.status) && ++attempts < 8)
          timer = setTimeout(() => void poll(), 3000);
      } catch {
        if (cancelled) return;
        setPaymentError('checkout.statusError');
      }
    }
    void poll();
    return () => {
      cancelled = true;
      controller.abort();
      clearTimeout(timer);
    };
  }, [receipt, pending, paymentPending, pollVersion]);
  const acceptRecovered = useEffectEvent((result: Awaited<ReturnType<typeof lookupOrder>>) => {
    const expected = submittedOrder.current;
    if (expected && !confirmsSelection(result, expected.items, expected)) {
      setRecoveryPending(false);
      setRecoveryError('checkout.recoveryError');
      return;
    }
    if (saveCheckout(requestId.current, result)) clearPendingRequest();
    unresolved.current = false;
    setReceipt(result);
    setRecoveryId(null);
    setRecoveryPending(false);
    setRecoveryError('');
    if (confirmsSelection(result, items)) onComplete();
  });
  useEffect(() => {
    if (!recoveryId) return;
    const controller = new AbortController();
    void lookupOrder(recoveryId, controller.signal)
      .then((result) => {
        if (!controller.signal.aborted) acceptRecovered(result);
      })
      .catch(() => {
        if (controller.signal.aborted) return;
        setRecoveryPending(false);
        setRecoveryError('checkout.recoveryError');
      });
    return () => controller.abort();
  }, [recoveryId, recoveryVersion]);
  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (
      inFlight.current ||
      receipt ||
      recoveryId ||
      unresolved.current ||
      !ready ||
      !commerceReady ||
      !items.length ||
      !selection.paymentMethod ||
      !selection.carrier ||
      !selection.city ||
      !selection.branch
    )
      return;
    if (!requestId.current) requestId.current = crypto.randomUUID();
    if (!savePendingRequest(requestId.current)) {
      setError('checkout.recoveryStorageError');
      return;
    }
    unresolved.current = true;
    inFlight.current = true;
    setPending(true);
    setError('');
    try {
      const order: CheckoutOrder = {
        customer: { ...customer, city: selection.city.name, address: selection.branch.address },
        items,
        requestId: requestId.current,
        paymentMethod: selection.paymentMethod,
        delivery: {
          country: 'UA',
          carrier: selection.carrier,
          cityId: selection.city.id,
          branchId: selection.branch.id,
        },
      };
      submittedOrder.current = order;
      const result = await createOrder(order);
      if (saveCheckout(requestId.current, result)) clearPendingRequest();
      unresolved.current = false;
      setReceipt(result);
      onComplete();
      await startPayment(requestId.current, selection.paymentMethod);
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Не удалось сохранить заказ.');
      if (caught instanceof ApiError && caught.status === 400) {
        clearPendingRequest();
        unresolved.current = false;
        resetRequest();
      } else {
        setRecoveryPending(true);
        setRecoveryError('');
        setRecoveryId(requestId.current);
      }
    } finally {
      inFlight.current = false;
      setPending(false);
    }
  }
  return {
    recovering: recoveryId !== null,
    recoveryPending,
    recoveryError,
    retryRecovery: () => {
      setRecoveryPending(true);
      setRecoveryError('');
      setRecoveryVersion((value) => value + 1);
    },
    abandonRecovery: () => {
      if (recoveryPending) return;
      clearPendingRequest();
      unresolved.current = false;
      requestId.current = '';
      submittedOrder.current = null;
      setRecoveryId(null);
      setRecoveryError('');
      setError('');
    },
    startNewOrder: () => {
      if (inFlight.current || paymentFlight.current) return;
      clearCheckout();
      unresolved.current = false;
      requestId.current = '';
      submittedOrder.current = null;
      setReceipt(null);
      setPayment(null);
      setPaymentError('');
      setError('');
      setSelection(emptySelection);
    },
    finishViewing: () => {
      if (receipt?.paymentMethod === 'cod' || payment?.status === 'paid') clearCheckout();
    },
    receipt,
    payment,
    paymentPending,
    paymentError,
    retryPayment,
    refreshPayment: () => {
      setPaymentError('');
      setPollVersion((version) => version + 1);
    },
    pending,
    error,
    customer,
    changeCustomer,
    resetRequest,
    submit,
    selection,
    changeSelection,
    commerceReady,
    commerce,
  };
}
