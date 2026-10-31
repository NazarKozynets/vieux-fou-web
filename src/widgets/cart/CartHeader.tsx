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
      <p className="eyebrow">VIEUX FOU / YOUR SELECTION</p>
      <h2>
        {saved ? (
          'C’est fait.'
        ) : step === 'checkout' ? (
          'ПОЧТИ ТВОЁ.'
        ) : (
          <>
            КОРЗИНА <sup>({count})</sup>
          </>
        )}
      </h2>
    </div>
  );
}
