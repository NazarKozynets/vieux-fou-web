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
import type { CheckoutReceipt } from '../../features/checkout/api/commerce';
import { OrderRecovery } from '../../features/checkout/ui/OrderRecovery';
import { CheckoutForm } from '../../features/checkout/ui/CheckoutForm';

interface Props {
  items: CartItem[];
  products: Product[];
  config: StoreConfig | null;
  onQuantity: (id: string, size: string, quantity: number) => void;
  onClose: () => void;
  onComplete: (receipt: CheckoutReceipt) => void;
  onStockConflict?: () => void;
  onRestore?: (items: CartItem[]) => void;
}

export function Cart({
  items,
  products,
  config,
  onQuantity,
  onClose,
  onComplete,
  onStockConflict,
  onRestore,
}: Props) {
  const { t } = useI18n();
  const [step, setStep] = useState<'bag' | 'checkout'>('bag');
  const [stockIssue, setStockIssue] = useState<{ item: CartItem; snapshot: Product[] }>();
  const productsById = new Map(products.map((product) => [product.id, product]));
  const lines = items.map<CartLine>((item) => {
    const product = productsById.get(item.productId);
    return {
      ...item,
      product,
      available: canBuySize(product, item.size),
      short:
        stockIssue?.item.productId === item.productId &&
        stockIssue.item.size === item.size &&
        stockIssue.item.quantity === item.quantity &&
        (item.quantity > 1 || stockIssue.snapshot === products),
    };
  });
  const soldOut = lines.some((line) => !line.available);
  const ready = config !== null && !lines.some((line) => !line.available || line.short);
  const {
    receipt,
    bagMatchesReceipt,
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
  } = useCheckout(items, ready, onComplete, step === 'checkout', (conflict, orderedItems) => {
    setStockIssue(conflict ? { item: conflict, snapshot: products } : undefined);
    setStep('bag');
    if (!items.length) onRestore?.(orderedItems);
    onStockConflict?.();
  });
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
      dismissible={!pending && !paymentPending}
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
            items.length && !bagMatchesReceipt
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
              <CartLines
                lines={lines}
                onQuantity={(id, size, quantity) => {
                  if (stockIssue?.item.productId === id && stockIssue.item.size === size)
                    setStockIssue(undefined);
                  onQuantity(id, size, quantity);
                  resetRequest();
                }}
              />
            </>
          ) : (
            <CheckoutForm
              customer={customer}
              pending={pending}
              onChange={changeCustomer}
              onBack={() => {
                setStep('bag');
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
