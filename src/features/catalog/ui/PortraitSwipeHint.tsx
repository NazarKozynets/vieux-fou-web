import './portrait-swipe-hint.css';

export function PortraitSwipeHint({ visible }: { visible: boolean }) {
  return (
    <span className="portrait-swipe-hint" data-visible={visible} aria-hidden="true">
      <svg
        width="43"
        height="43"
        viewBox="0 0 32 32"
        fill="none"
        stroke="currentColor"
        strokeWidth="1.3"
        strokeLinecap="round"
        strokeLinejoin="round"
        focusable="false"
      >
        <path d="M10 18V6a2 2 0 1 1 4 0v8a2 2 0 0 1 4 0v1a2 2 0 0 1 4 0v2a2 2 0 0 1 4 0v3c0 3.8-1.4 5.4-2.2 7.2L23 30h-9l-1.5-3.6-5.2-6.8a2 2 0 0 1 3-2.7l2.5 2.3" />
        <path d="M6.5 5.5H2.5m0 0 1.8-1.8M2.5 5.5l1.8 1.8" />
      </svg>
    </span>
  );
}
