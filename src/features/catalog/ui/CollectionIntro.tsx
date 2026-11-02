import { useI18n } from '../../../shared/i18n/useI18n';
export function CollectionIntro({ favoritesOnly }: { favoritesOnly: boolean }) {
  const { t } = useI18n();
  return (
    <div className={'store-intro' + (favoritesOnly ? ' store-intro--compact' : '')}>
      <div className="store-intro-copy">
        <h1 id="catalog-title">{favoritesOnly ? t('Избранное') : t('Коллекция')}</h1>
      </div>
    </div>
  );
}
