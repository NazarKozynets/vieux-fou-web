export interface Measurements {
  height: number;
  chest: number;
  waist: number;
}

export interface PreparedProfile extends Measurements {
  id: string;
  /** Configured height group; measured height can differ by a few millimetres. */
  stature: number;
  modelUrl: string;
  posterUrl?: string;
  views?: readonly { angle: number; url: string }[];
  modelBytes?: number;
}

export const measurementLimits = {
  height: [140, 210],
  chest: [65, 150],
  waist: [50, 150],
} as const;

export type MeasurementField = keyof Measurements;
export type MeasurementInput = Record<MeasurementField, string>;

export function parseMeasurement(field: MeasurementField, input: string): number | null {
  const raw = input.trim().replace(',', '.');
  if (!/^\d+(?:\.\d{1,2})?$/.test(raw)) return null;
  const value = Number(raw);
  const [min, max] = measurementLimits[field];
  return Number.isFinite(value) && value >= min && value <= max ? value : null;
}

export function parseMeasurements(input: MeasurementInput): Measurements | null {
  const result = {} as Measurements;
  for (const field of Object.keys(measurementLimits) as MeasurementField[]) {
    const value = parseMeasurement(field, input[field]);
    if (value === null) return null;
    result[field] = value;
  }
  return result;
}

/** Never modifies geometry: selects an already simulated, measured asset. */
export function matchProfile(
  profiles: readonly PreparedProfile[],
  measurements: Measurements,
): PreparedProfile | null {
  if (!Object.values(measurements).every(Number.isFinite)) return null;
  const distance = (profile: PreparedProfile) =>
    (profile.chest - measurements.chest) ** 2 + (profile.waist - measurements.waist) ** 2;
  return (
    [...profiles].sort(
      (a, b) =>
        Math.abs(a.stature - measurements.height) - Math.abs(b.stature - measurements.height) ||
        a.stature - b.stature ||
        distance(a) - distance(b) ||
        a.id.localeCompare(b.id),
    )[0] ?? null
  );
}
