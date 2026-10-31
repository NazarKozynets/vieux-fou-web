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
  function toggleFavorite(id: string) {
    setFavorites((items) =>
      items.includes(id) ? items.filter((item) => item !== id) : [...items, id],
    );
  }
  return { favorites, setFavorites, toggleFavorite };
}
