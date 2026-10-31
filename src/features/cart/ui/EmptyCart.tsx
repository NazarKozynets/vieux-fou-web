import { ArrowRight, ShoppingBag } from 'lucide-react';

export function EmptyCart({ waiting, onClose }: { waiting: boolean; onClose: () => void }) {
  return (
    <div className="empty-bag">
      <ShoppingBag size={48} strokeWidth={1} />
      <h3>{waiting ? 'Корзина сохранена.' : 'Здесь пока тихо.'}</h3>
      <p>
        {waiting
          ? 'Для оформления дождитесь загрузки коллекции и условий доставки.'
          : 'Но ненадолго. Найди вещь со своим характером.'}
      </p>
      <button className="button dark full" onClick={onClose}>
        К КОЛЛЕКЦИИ <ArrowRight size={18} />
      </button>
    </div>
  );
}
