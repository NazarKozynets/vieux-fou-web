import { useI18n } from '../../../shared/i18n/useI18n';
import type { CatalogCategory } from '../../../entities/product/model/categories';
import type { Category } from '../../../entities/product/model/types';

export function CategoryRail({
  category,
  categories,
  favoritesOnly,
  onCategory,
}: {
  category: 'all' | Category;
  categories: readonly CatalogCategory[];
  favoritesOnly: boolean;
  onCategory: (category: 'all' | Category) => void;
}) {
  const { t } = useI18n();
  return (
    <div className="category-rail" role="group" aria-label={t('Выбрать категорию')}>
      {categories.map((item) => {
        const selected = !favoritesOnly && category === item.id;
        return (
          <button
            key={item.id}
            className={'category-tile' + (selected ? ' selected' : '')}
            aria-pressed={selected}
            onClick={() => onCategory(item.id)}
          >
            <span>{t(item.label)}</span>
          </button>
        );
      })}
    </div>
  );
}
