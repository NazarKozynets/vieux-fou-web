import { useI18n } from '../../shared/i18n/useI18n';
import { useState } from 'react';
import type { CartItem, Product, StoreConfig } from '../../shared/api/types';
import { Modal } from '../../shared/ui/Modal';
import { CartHeader } from './CartHeader';
import { EmptyCart } from '../../features/cart/ui/EmptyCart';
import { CartLines } from '../../features/cart/ui/CartLines';
import { CartSummary } from '../../features/cart/ui/CartSummary';
import { ShippingProgress } from '../../features/cart/ui/ShippingProgress';
import { OrderSuccess } from '../../features/checkout/ui/OrderSuccess';
import { useCheckout } from '../../features/checkout/model/useCheckout';
import { OrderRecovery } from '../../features/checkout/ui/OrderRecovery';
import { CheckoutForm } from '../../features/checkout/ui/CheckoutForm';

interface Props {
  items: CartItem[];
  products: Product[];
  config: StoreConfig | null;
  onQuantity: (id: string, size: string, quantity: number) => void;
  onClose: () => void;
  onComplete: () => void;
}

export function Cart({ items, products, config, onQuantity, onClose, onComplete }: Props) {
  const { t } = useI18n();
  const [step, setStep] = useState<'bag' | 'checkout'>('bag');
  const {
    receipt,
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
    payment,
    paymentPending,
    paymentError,
    retryPayment,
    refreshPayment,
    startNewOrder,
    finishViewing,
    recovering,
    recoveryPending,
    recoveryError,
    retryRecovery,
    abandonRecovery,
  } = useCheckout(items, config !== null, onComplete, step === 'checkout');
  const lines = items.flatMap((item) => {
    const product = products.find((product) => product.id === item.productId);
    return product ? [{ ...item, product }] : [];
  });
  const subtotal = lines.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const shipping = config ? (subtotal >= config.freeShippingFrom ? 0 : config.shippingPrice) : null;

  return (
    <Modal
      title={
        receipt ? t('Заказ сохранён') : step === 'checkout' ? t('Оформление заказа') : t('Корзина')
      }
      className="drawer cart-drawer"
      onClose={onClose}
      dismissible={!pending}
    >
      <CartHeader
        saved={receipt !== null}
        step={step}
        count={items.reduce((sum, item) => sum + item.quantity, 0)}
      />
      {receipt ? (
        <OrderSuccess
          receipt={receipt}
          payment={payment}
          paymentPending={paymentPending}
          paymentError={paymentError}
          onRetryPayment={() => void retryPayment()}
          onRefreshPayment={refreshPayment}
          onClose={() => {
            finishViewing();
            onClose();
          }}
          onNewOrder={
            items.length
              ? () => {
                  startNewOrder();
                  setStep('bag');
                }
              : undefined
          }
        />
      ) : recovering ? (
        <OrderRecovery
          pending={recoveryPending}
          error={recoveryError}
          onRetry={retryRecovery}
          onAbandon={abandonRecovery}
        />
      ) : !lines.length ? (
        <EmptyCart waiting={items.length > 0} onClose={onClose} />
      ) : (
        <>
          {step === 'bag' ? (
            <>
              <ShippingProgress subtotal={subtotal} config={config} />
              <CartLines lines={lines} onQuantity={onQuantity} />
            </>
          ) : (
            <CheckoutForm
              customer={customer}
              pending={pending}
              onChange={changeCustomer}
              onBack={() => {
                setStep('bag');
                resetRequest();
              }}
              selection={selection}
              onSelection={changeSelection}
              commerce={commerce}
              submit={submit}
            />
          )}
          <CartSummary
            subtotal={subtotal}
            shipping={shipping}
            step={step}
            error={error}
            pending={pending}
            ready={config !== null && (step === 'bag' || commerceReady)}
            onCheckout={() => setStep('checkout')}
          />
        </>
      )}
    </Modal>
  );
}
