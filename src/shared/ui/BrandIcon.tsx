export type BrandIconName =
  | 'heart'
  | 'bag'
  | 'filters'
  | 'close'
  | 'arrow-left'
  | 'arrow-right'
  | 'chevron-down'
  | 'chevron-up'
  | 'plus'
  | 'minus'
  | 'trash'
  | 'check'
  | 'ruler'
  | 'mail'
  | 'info'
  | 'search';

// Hand-drawn 24px SVG geometry informed by the approved generated study.
// Ornament is limited to pointed terminals so controls remain legible at small sizes.
const contours: Record<BrandIconName, string> = {
  heart: 'M12 21C10 17 3 14 3 8.5C3 3 9 2 12 7C15 2 21 3 21 8.5C21 14 14 17 12 21Z',
  bag: 'M5 8H19L20 21H4L5 8ZM8 8V6A4 4 0 0 1 16 6V8',
  filters: 'M3 5H21M3 12H21M3 19H21',
  close: 'M5 5L19 19M19 5L5 19',
  'arrow-left': 'M21 12H3M9 6L3 12L9 18',
  'arrow-right': 'M3 12H21M15 6L21 12L15 18',
  'chevron-down': 'M4 8L12 16L20 8',
  'chevron-up': 'M4 16L12 8L20 16',
  plus: 'M12 3V21M3 12H21',
  minus: 'M3 12H21',
  trash: 'M4 6H20M9 6V3H15V6M6 6L7 21H17L18 6M10 10V17M14 10V17',
  check: 'M4 12L9 18L21 4',
  ruler: 'M3 7H21V17H3ZM7 7V12M11 7V10M15 7V12M19 7V10',
  mail: 'M3 5H21V19H3ZM3 5L12 13L21 5',
  info: 'M10 10H13V20M10 20H16',
  search: 'M16 16L22 22M18 10A8 8 0 1 1 2 10A8 8 0 0 1 18 10Z',
};
const tips: Partial<Record<BrandIconName, string>> = {
  heart: 'M12 1L13 3L12 5L11 3Z',
  bag: 'M5 6L7 8L5 10L3 8ZM19 6L21 8L19 10L17 8ZM4 19L6 21L4 23L2 21ZM20 19L22 21L20 23L18 21Z',
  filters: 'M7 2L9 5L7 8L5 5ZM16 9L18 12L16 15L14 12ZM9 16L11 19L9 22L7 19Z',
  close: 'M3 3L7 4L4 7ZM21 3L20 7L17 4ZM3 21L4 17L7 20ZM21 21L17 20L20 17Z',
  'arrow-left': 'M2 12L8 9L6 12L8 15ZM19 12L21 11L23 12L21 13Z',
  'arrow-right': 'M22 12L16 9L18 12L16 15ZM1 12L3 11L5 12L3 13Z',
  'chevron-down': 'M2 6L7 8L4 10ZM22 6L20 10L17 8Z',
  'chevron-up': 'M2 18L4 14L7 16ZM22 18L17 16L20 14Z',
  plus: 'M12 1L13.5 4L12 6L10.5 4ZM12 23L10.5 20L12 18L13.5 20ZM1 12L4 10.5L6 12L4 13.5ZM23 12L20 13.5L18 12L20 10.5Z',
  minus: 'M1 12L4 10.5L6 12L4 13.5ZM23 12L20 13.5L18 12L20 10.5Z',
  check: 'M2 10L7 12L4 15ZM22 2L20 8L18 5Z',
  info: 'M12 2L14 5L12 8L10 5Z',
  search: 'M22 19L23 23L19 22Z',
};

export function BrandIcon({
  name,
  size = 20,
  filled = false,
  className = '',
}: {
  name: BrandIconName;
  size?: number;
  filled?: boolean;
  className?: string;
}) {
  return (
    <svg
      className={`brand-icon ${className}`}
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.35}
      strokeLinejoin="miter"
      strokeLinecap="square"
      aria-hidden="true"
      focusable="false"
    >
      <path d={contours[name]} fill={name === 'heart' && filled ? 'currentColor' : 'none'} />
      {tips[name] ? <path d={tips[name]} fill="currentColor" stroke="none" /> : null}
    </svg>
  );
}
