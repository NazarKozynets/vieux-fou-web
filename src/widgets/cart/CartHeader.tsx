export function CartHeader({
  saved,
  step,
  count,
}: {
  saved: boolean;
  step: 'bag' | 'checkout';
  count: number;
}) {
  return (
    <div className="drawer-header">
      <p className="eyebrow">Vieux Fou</p>
      <h2>
        {saved ? (
          'Заказ сохранён'
        ) : step === 'checkout' ? (
          'Оформление заказа'
        ) : (
          <>
            КОРЗИНА <sup>({count})</sup>
          </>
        )}
      </h2>
    </div>
  );
}
