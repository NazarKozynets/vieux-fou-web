import { expect, it } from 'vitest';
import { getAvailableCategories } from './available-categories';
it('derives categories from the full catalogue without duplicates', () => {
  expect(getAvailableCategories([]).map((c) => c.id)).toEqual(['all']);
  expect(getAvailableCategories([{ category: 'knit' }]).map((c) => c.id)).toEqual(['all', 'knit']);
  expect(
    getAvailableCategories([{ category: 'knit' }, { category: 'tees' }, { category: 'tees' }]).map(
      (c) => c.id,
    ),
  ).toEqual(['all', 'tees', 'knit']);
});
