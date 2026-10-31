import { ArrowRight, ShoppingBag } from 'lucide-react';

export function EmptyCart({ waiting, onClose }: { waiting: boolean; onClose: () => void }) {
  return (
    <div className="empty-bag">
      <ShoppingBag size={48} strokeWidth={1} />
      <h3>{waiting ? 'Корзина сохранена' : 'Корзина пуста'}</h3>
      <p>
        {waiting
          ? 'Для оформления дождитесь загрузки товаров и условий доставки.'
          : 'Добавьте товары из каталога.'}
      </p>
      <button className="button dark full" onClick={onClose}>
        Перейти в каталог <ArrowRight size={18} />
      </button>
    </div>
  );
}
