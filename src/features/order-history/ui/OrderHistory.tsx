import { useId } from 'react';
import {
  useOrderHistory,
  type OrderHistoryEntry,
} from '../../../entities/order/model/order-history';
import type { Product } from '../../../shared/api/types';
import { useI18n } from '../../../shared/i18n/useI18n';
import { money } from '../../../shared/lib/money';
import { BrandIcon } from '../../../shared/ui/BrandIcon';
import './order-history.css';

interface Props {
  products: readonly Product[];
  onCatalog: () => void;
}

export function OrderHistory({ products, onCatalog }: Props) {
  const { t } = useI18n();
  const orders = useOrderHistory();
  const images = new Map(products.map((product) => [product.id, product.image]));
  return (
    <div className="order-history">
      <div className="catalog-heading history-heading">
        <span className="catalog-count" role="status">
          {t('history.count', { 0: orders.length })}
        </span>
        <span className="history-scope">{t('history.scope')}</span>
      </div>
      {orders.length ? (
        <>
          <ol className="order-history-list">
            {orders.map((order) => (
              <li key={order.id}>
                <SavedOrder order={order} image={images.get(order.items[0].productId)} />
              </li>
            ))}
          </ol>
          <p className="history-footnote">{t('history.localNote')}</p>
        </>
      ) : (
        <div className="catalog-message">
          <h2>{t('history.empty')}</h2>
          <p>{t('history.emptyHelp')}</p>
          <button className="button" type="button" onClick={onCatalog}>
            {t('history.backToCollection')} <BrandIcon name="arrow-right" size={17} />
          </button>
        </div>
      )}
    </div>
  );
}

function SavedOrder({ order, image }: { order: OrderHistoryEntry; image?: string }) {
  const { t, locale } = useI18n();
  const titleId = useId();
  const date = new Intl.DateTimeFormat(locale === 'uk' ? 'uk-UA' : 'en-GB', {
    day: 'numeric',
    month: 'long',
    year: 'numeric',
  }).format(new Date(order.createdAt));
  const quantity = order.items.reduce((sum, item) => sum + item.quantity, 0);
  return (
    <article className="history-order" aria-labelledby={titleId}>
      <header className="history-order-heading">
        <div className="history-order-image" aria-hidden="true">
          {image ? (
            <img src={image} alt="" loading="lazy" width="80" height="100" />
          ) : (
            <BrandIcon name="bag" size={30} />
          )}
        </div>
        <div className="history-order-reference">
          <h2 id={titleId}>{order.number}</h2>
          <time dateTime={order.createdAt}>{date}</time>
          <span>{t('history.quantity', { 0: quantity })}</span>
        </div>
        <div className="history-order-total">
          <span>{t('history.saved')}</span>
          <strong>{money(order.total)}</strong>
        </div>
      </header>
      <details className="history-order-details">
        <summary>
          {t('history.details')} <BrandIcon name="chevron-down" size={16} />
        </summary>
        <ul className="history-order-lines">
          {order.items.map((item) => (
            <li key={`${item.productId}:${item.size}`}>
              <div>
                <span>{t(item.name)}</span>
                <small>
                  {t('Размер')} {item.size} · {item.quantity} × {money(item.unitPrice)}
                </small>
              </div>
              <span>{money(item.unitPrice * item.quantity)}</span>
            </li>
          ))}
        </ul>
        <dl className="history-order-breakdown">
          <div>
            <dt>{t('history.subtotal')}</dt>
            <dd>{money(order.subtotal)}</dd>
          </div>
          <div>
            <dt>{t('history.shipping')}</dt>
            <dd>{money(order.shipping)}</dd>
          </div>
          <div>
            <dt>{t('Итого:')}</dt>
            <dd>{money(order.total)}</dd>
          </div>
        </dl>
        {order.delivery ? (
          <p className="history-delivery">
            {t(
              order.delivery.carrier === 'nova_poshta' ? 'history.novaPoshta' : 'history.ukrposhta',
            )}
            <br />
            {order.delivery.cityName} · {order.delivery.branchName}
            <br />
            {order.delivery.address}
          </p>
        ) : null}
        {order.paymentMethod ? (
          <p className="history-method">
            {t('history.paymentMethod')} {t(`history.method.${order.paymentMethod}`)}
          </p>
        ) : null}
        <p className="history-payment-note">{t('history.paymentNote')}</p>
      </details>
    </article>
  );
}
