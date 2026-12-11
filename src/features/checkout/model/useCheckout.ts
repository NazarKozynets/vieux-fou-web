import { useEffect, useEffectEvent, useRef, useState, type FormEvent } from 'react';
import type { CartItem, Customer } from '../../../shared/api/types';
import { ApiError } from '../../../shared/api/http';
import { confirmsSelection, createOrder, lookupOrder } from '../api/orders';
import {
  emptySelection,
  paymentRequest,
  type CheckoutOrder,
  type CheckoutReceipt,
  type Payment,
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
  onComplete: (receipt: CheckoutReceipt) => void,
  active = false,
  onStockConflict?: (affected: CartItem | undefined, orderedItems: CartItem[]) => void,
) {
  const [saved] = useState(readCheckout);
  const [initialPending] = useState(() => (saved ? null : readPendingRequest()));
  const [recoveryId, setRecoveryId] = useState(initialPending);
  const [recoveryPending, setRecoveryPending] = useState(Boolean(initialPending));
  const [recoveryError, setRecoveryError] = useState('');
  const [recoveryVersion, setRecoveryVersion] = useState(0);
  const unresolved = useRef(Boolean(initialPending));
  const [receipt, setReceipt] = useState(saved?.receipt ?? null);
  const [awaitingReservation, setAwaitingReservation] = useState(
    saved?.awaitingReservation === true,
  );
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
  const completed = useRef<string | null>(null);
  const [customer, setCustomer] = useState<Customer>({
    name: '',
    email: '',
    phone: '',
    city: '',
    address: '',
  });
  function resetRequest() {
    if (!receipt && !unresolved.current) {
      requestId.current = '';
      setError('');
    }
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
  function completeMatchingBag(result: CheckoutReceipt) {
    if (completed.current === result.id || !confirmsSelection(result, items)) return;
    completed.current = result.id;
    onComplete(result);
  }
  function saveReceipt(id: string, result: CheckoutReceipt, waitForStock: boolean) {
    if (saveCheckout(id, result, waitForStock)) clearPendingRequest();
    setAwaitingReservation(waitForStock);
  }
  function confirmReservation(result: CheckoutReceipt) {
    if (!awaitingReservation) return;
    saveReceipt(requestId.current, result, false);
    completeMatchingBag(result);
  }
  function releasePendingRequest() {
    clearPendingRequest();
    unresolved.current = false;
    requestId.current = '';
    submittedOrder.current = null;
  }
  function handleStockConflict(caught: ApiError, orderedItems: CartItem[]) {
    const conflict = orderedItems.find(
      (item) =>
        item.productId === caught.stockConflict?.productId &&
        item.size === caught.stockConflict?.size,
    );
    onStockConflict?.(conflict, orderedItems);
    setError('checkout.stockChanged');
  }
  async function startPayment(id: string, orderReceipt: CheckoutReceipt) {
    if (paymentFlight.current || !orderReceipt.paymentMethod) return 'unknown';
    paymentFlight.current = true;
    setPaymentPending(true);
    setPaymentError('');
    try {
      const result = await paymentRequest('session', id, orderReceipt.paymentMethod);
      setPayment({
        ...result,
        checkout: ['pending', 'failed'].includes(result.status) ? result.checkout : undefined,
      });
      return 'confirmed';
    } catch (caught) {
      if (caught instanceof ApiError && caught.stockConflict) {
        clearCheckout();
        releasePendingRequest();
        setReceipt(null);
        setPayment(null);
        setAwaitingReservation(false);
        handleStockConflict(caught, orderReceipt.items);
        return 'stock-conflict';
      }
      setPaymentError('checkout.paymentError');
      return 'unknown';
    } finally {
      paymentFlight.current = false;
      setPaymentPending(false);
    }
  }
  async function retryPayment() {
    if (receipt?.paymentMethod && (!payment || ['creating', 'pending'].includes(payment.status))) {
      if ((await startPayment(requestId.current, receipt)) === 'confirmed')
        confirmReservation(receipt);
      setPollVersion((version) => version + 1);
    }
  }
  const acceptStatus = useEffectEvent((result: Payment, orderReceipt: CheckoutReceipt) => {
    setPayment({
      ...result,
      checkout: ['pending', 'failed'].includes(result.status) ? result.checkout : undefined,
    });
    if (result.checkout || !['pending', 'creating'].includes(result.status)) setPaymentError('');
    confirmReservation(orderReceipt);
  });
  useEffect(() => {
    if (!receipt?.paymentMethod || pending || paymentPending) return;
    const orderReceipt = receipt;
    const method = receipt.paymentMethod;
    const controller = new AbortController();
    let cancelled = false;
    let timer: ReturnType<typeof setTimeout> | undefined;
    let attempts = 0;
    async function poll() {
      try {
        const result = await paymentRequest('status', requestId.current, method, controller.signal);
        if (cancelled || paymentFlight.current) return;
        acceptStatus(result, orderReceipt);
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
    saveReceipt(requestId.current, result, result.paymentMethod !== 'cod');
    unresolved.current = false;
    setReceipt(result);
    setRecoveryId(null);
    setRecoveryPending(false);
    setRecoveryError('');
    if (result.paymentMethod === 'cod') completeMatchingBag(result);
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
      const id = requestId.current;
      const atDoor = result.paymentMethod === 'cod';
      const outcome = atDoor ? 'confirmed' : await startPayment(id, result);
      if (outcome !== 'stock-conflict') {
        saveReceipt(id, result, outcome === 'unknown');
        unresolved.current = false;
        setReceipt(result);
        if (outcome === 'confirmed') completeMatchingBag(result);
        if (atDoor) {
          await startPayment(id, result);
        }
      }
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'Не удалось сохранить заказ.');
      if (
        caught instanceof ApiError &&
        (caught.stockConflict ||
          caught.message === 'Этот размер недоступен' ||
          caught.message === 'Вещь не найдена')
      ) {
        releasePendingRequest();
        handleStockConflict(caught, items);
      } else if (caught instanceof ApiError && caught.status === 400) {
        releasePendingRequest();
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
      setAwaitingReservation(false);
      setPayment(null);
      setPaymentError('');
      setError('');
      setSelection(emptySelection);
    },
    finishViewing: () => {
      if (receipt?.paymentMethod === 'cod' || payment?.status === 'paid') clearCheckout();
    },
    receipt,
    bagMatchesReceipt: awaitingReservation && receipt !== null && confirmsSelection(receipt, items),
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
