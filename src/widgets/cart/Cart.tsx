import { useI18n } from '../../shared/i18n/useI18n';
import { useState } from 'react';
import type { CartItem, Product, StoreConfig } from '../../shared/api/types';
import { Modal } from '../../shared/ui/Modal';
import { CartHeader } from './CartHeader';
import { EmptyCart } from '../../features/cart/ui/EmptyCart';
import { CartLines, type CartLine } from '../../features/cart/ui/CartLines';
import { canBuySize } from '../../entities/product/model/variants';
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
  const productsById = new Map(products.map((product) => [product.id, product]));
  const lines = items.map<CartLine>((item) => {
    const product = productsById.get(item.productId);
    return { ...item, product, available: canBuySize(product, item.size) };
  });
  const soldOut = lines.some((line) => !line.available);
  const ready = config !== null && !soldOut;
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
  } = useCheckout(items, ready, onComplete, step === 'checkout');
  const subtotal = lines.reduce((sum, item) => sum + (item.product?.price ?? 0) * item.quantity, 0);
  const hasPrices = lines.every((line) => line.product);
  const shipping =
    config && hasPrices ? (subtotal >= config.freeShippingFrom ? 0 : config.shippingPrice) : null;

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
      ) : !lines.length || (!config && !lines.some((line) => line.product)) ? (
        <EmptyCart waiting={lines.length > 0} onClose={onClose} />
      ) : (
        <>
          {step === 'bag' ? (
            <>
              <ShippingProgress subtotal={subtotal} config={hasPrices ? config : null} />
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
            error={error || (soldOut ? 'cart.checkAvailability' : '')}
            pending={pending}
            ready={ready && (step === 'bag' || commerceReady)}
            onCheckout={() => setStep('checkout')}
          />
        </>
      )}
    </Modal>
  );
}
