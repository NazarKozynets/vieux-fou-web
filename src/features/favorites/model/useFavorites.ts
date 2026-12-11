import { useEffect, useState } from 'react';
import { readStorage, writeStorage } from '../../../shared/lib/storage';

function initialFavorites(): string[] {
  try {
    const data: unknown = JSON.parse(readStorage('vf-favorites-v1') ?? '[]');
    return Array.isArray(data)
      ? data.filter((id): id is string => typeof id === 'string').slice(0, 50)
      : [];
  } catch {
    return [];
  }
}
export function useFavorites() {
  const [favorites, setFavorites] = useState(initialFavorites);
  useEffect(() => {
    writeStorage('vf-favorites-v1', JSON.stringify(favorites));
  }, [favorites]);
  function toggleFavorite(id: string, colors: readonly string[] = [id]) {
    setFavorites((items) =>
      items.some((item) => colors.includes(item))
        ? items.filter((item) => !colors.includes(item))
        : [...items, id],
    );
  }
  return { favorites, toggleFavorite };
}
