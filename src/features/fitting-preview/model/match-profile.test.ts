import { describe, expect, it } from 'vitest';
import { matchProfile, parseMeasurements, type PreparedProfile } from './match-profile';

// Test fixtures, not published avatar measurements.
const profiles: PreparedProfile[] = [
  { id: '178-small', stature: 178, height: 178.02, chest: 92, waist: 78, modelUrl: '/small.glb' },
  {
    id: '178-medium',
    stature: 178,
    height: 178.01,
    chest: 102,
    waist: 88,
    modelUrl: '/medium.glb',
  },
  { id: '184-small', stature: 184, height: 184, chest: 92, waist: 78, modelUrl: '/tall.glb' },
];

describe('prepared avatar matching', () => {
  it('selects every measured target in a nine-profile grid without a baseline candidate', () => {
    // Synthetic actual measurements deliberately differ from requested preset values.
    const grid: PreparedProfile[] = [172, 178, 184].flatMap((stature) =>
      [36, 40, 44].map((preset, index) => ({
        id: `male-${stature}-${preset}`,
        stature,
        height: stature + 0.12,
        chest: 91.54 + index * 10.16,
        waist: 77.57 + index * 10.16,
        modelUrl: `/${stature}-${preset}.glb`,
      })),
    );
    for (const { id, height, chest, waist } of grid) {
      expect(matchProfile(grid, { height, chest, waist })?.id).toBe(id);
    }
    expect(matchProfile(grid, { height: 183, chest: 91.54, waist: 77.57 })?.id).toBe('male-184-36');
    expect(matchProfile(grid, { height: 173, chest: 111.86, waist: 97.89 })?.id).toBe(
      'male-172-44',
    );
  });

  it('chooses the nearest height group first, then chest and waist within that group', () => {
    expect(matchProfile(profiles, { height: 182, chest: 102, waist: 88 })?.id).toBe('184-small');
    expect(matchProfile(profiles, { height: 178, chest: 94, waist: 80 })?.id).toBe('178-small');
    expect(matchProfile(profiles, { height: 178, chest: 100, waist: 86 })?.id).toBe('178-medium');
  });

  it('is deterministic at ties without mutating the library', () => {
    const original = [...profiles];
    const input = { height: 181, chest: 97, waist: 83 };
    expect(matchProfile(profiles, input)?.id).toBe(
      matchProfile([...profiles].reverse(), input)?.id,
    );
    expect(profiles).toEqual(original);
  });

  it('has no fabricated fallback for an empty library or invalid measurements', () => {
    expect(matchProfile([], { height: 178, chest: 102, waist: 88 })).toBeNull();
    expect(matchProfile(profiles, { height: NaN, chest: 102, waist: 88 })).toBeNull();
  });
});

describe('measurement input', () => {
  it('accepts decimal commas and dots in centimetres', () => {
    expect(parseMeasurements({ height: ' 178,5 ', chest: '101.6', waist: '87' })).toEqual({
      height: 178.5,
      chest: 101.6,
      waist: 87,
    });
  });

  it.each(['', '0', '-178', '178cm', '1e2', 'Infinity', '178,2.4', '300'])(
    'rejects invalid height %s',
    (height) => {
      expect(parseMeasurements({ height, chest: '100', waist: '85' })).toBeNull();
    },
  );
});
