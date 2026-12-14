// @vitest-environment jsdom
import { act, cleanup, fireEvent, render } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { PortraitSwipeHint } from './PortraitSwipeHint';
import { usePortraitSwipe } from './usePortraitSwipe';

function renderPortrait(enabled = true) {
  const onStep = vi.fn();

  function Portrait() {
    const { handlers, hintVisible, dismissHint } = usePortraitSwipe({ enabled, onStep });
    return (
      <>
        <div {...handlers}>
          <PortraitSwipeHint visible={hintVisible} />
        </div>
        <button type="button" onClick={dismissHint}>
          Choose portrait
        </button>
      </>
    );
  }

  const view = render(<Portrait />);
  const photo = view.container.firstElementChild!;
  return {
    photo,
    onStep,
    hintVisible: () => photo.firstElementChild?.getAttribute('data-visible') === 'true',
    choose: () => fireEvent.click(view.getByRole('button', { name: 'Choose portrait' })),
    unmount: view.unmount,
  };
}

function touch(target: Element, event: string, options: PointerEventInit = {}) {
  return fireEvent(
    target,
    new PointerEvent(event, {
      bubbles: true,
      cancelable: true,
      pointerId: 1,
      pointerType: 'touch',
      isPrimary: true,
      ...options,
    }),
  );
}

function viewport({ coarse = true, reduced = false } = {}) {
  let reportVisibility: (inView: boolean) => void;
  vi.stubGlobal('matchMedia', (query: string) => ({
    matches: query.includes('any-pointer') ? coarse : reduced,
  }));
  vi.stubGlobal(
    'IntersectionObserver',
    class {
      constructor(callback: IntersectionObserverCallback) {
        reportVisibility = (inView) => {
          const entry = { isIntersecting: inView, intersectionRatio: Number(inView) };
          callback([entry as IntersectionObserverEntry], this as unknown as IntersectionObserver);
        };
      }
      observe = vi.fn();
      disconnect = vi.fn();
    },
  );
  return (inView: boolean) => act(() => reportVisibility(inView));
}

function advance(milliseconds: number) {
  act(() => vi.advanceTimersByTime(milliseconds));
}

beforeEach(() => vi.useFakeTimers());

afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.useRealTimers();
});

it('advances on a left swipe and goes back on a right swipe', () => {
  const { photo, onStep } = renderPortrait();
  touch(photo, 'pointerdown', { clientX: 150 });
  touch(photo, 'pointermove', { clientX: 100, clientY: 7 });
  touch(photo, 'pointerup', { clientX: 69, clientY: 8 });
  touch(photo, 'pointerdown', { clientX: 69 });
  touch(photo, 'pointermove', { clientX: 110, clientY: 10 });
  touch(photo, 'pointerup', { clientX: 150, clientY: 11 });
  expect(onStep.mock.calls).toEqual([[1], [-1]]);
});

it('leaves vertical scroll and rejects tapping, short, diagonal, mouse and cancelled gestures', () => {
  const { photo, onStep } = renderPortrait();

  touch(photo, 'pointerdown');
  expect(touch(photo, 'pointermove', { clientX: 3, clientY: 30 })).toBe(true);
  touch(photo, 'pointerup', { clientX: 80, clientY: 30 });

  for (const end of [{}, { clientX: 35 }, { clientX: 80, clientY: 75 }]) {
    touch(photo, 'pointerdown');
    touch(photo, 'pointerup', end);
  }

  touch(photo, 'pointerdown', { pointerType: 'mouse' });
  touch(photo, 'pointerup', { pointerType: 'mouse', clientX: 90 });

  for (const cancelled of ['pointercancel', 'lostpointercapture']) {
    touch(photo, 'pointerdown');
    touch(photo, 'pointermove', { clientX: 55 });
    touch(photo, cancelled);
    touch(photo, 'pointerup', { clientX: 90 });
  }

  expect(onStep).not.toHaveBeenCalled();
});

it('ignores multitouch when the second finger lands outside the photograph', () => {
  const { photo, onStep } = renderPortrait();
  touch(photo, 'pointerdown', { clientX: 175 });
  touch(photo, 'pointermove', { clientX: 125 });
  touch(document.body, 'pointerdown', { pointerId: 2, isPrimary: false });
  touch(photo, 'pointerup', { clientX: 90 });
  touch(photo, 'pointerdown', { pointerId: 2, isPrimary: false });
  touch(photo, 'pointerup', { pointerId: 2, isPrimary: false, clientX: 90 });
  expect(onStep).not.toHaveBeenCalled();

  touch(photo, 'pointerdown', { pointerId: 3 });
  touch(photo, 'pointerup', { pointerId: 3, clientX: 80 });
  expect(onStep).toHaveBeenCalledExactlyOnceWith(-1);
});

it('waits for the photo to stay in view, then hides and remembers the completed hint', () => {
  const setVisible = viewport();
  const first = renderPortrait();
  advance(4000);
  expect(first.hintVisible()).toBe(false);
  setVisible(true);
  advance(100);
  expect(first.hintVisible()).toBe(false);
  setVisible(false);
  advance(4000);
  expect(first.hintVisible()).toBe(false);
  setVisible(true);
  advance(800);
  expect(first.hintVisible()).toBe(true);
  advance(3000);
  expect(first.hintVisible()).toBe(false);
  first.unmount();

  const next = renderPortrait();
  setVisible(true);
  advance(800);
  expect(next.hintVisible()).toBe(false);
});

it.each([{ coarse: false }, { reduced: true }])('skips the hint on %o', (settings) => {
  const setVisible = viewport(settings);
  const portrait = renderPortrait();
  setVisible(true);
  advance(800);
  expect(portrait.hintVisible()).toBe(false);
});

it.each(['swipe', 'button'])('dismisses the visible hint on a %s', (input) => {
  const setVisible = viewport();
  const portrait = renderPortrait();
  setVisible(true);
  advance(800);
  expect(portrait.hintVisible()).toBe(true);
  if (input === 'swipe') {
    touch(portrait.photo, 'pointerdown');
    touch(portrait.photo, 'pointerup', { clientX: 85 });
  } else {
    portrait.choose();
  }
  expect(portrait.hintVisible()).toBe(false);
});

it.each(['scrolling away', 'unmounting'])(
  'does not restart a partially shown hint after %s',
  (exit) => {
    const setVisible = viewport();
    const portrait = renderPortrait();
    setVisible(true);
    advance(1700);
    expect(portrait.hintVisible()).toBe(true);

    if (exit === 'unmounting') portrait.unmount();
    else setVisible(false);
    const returning = exit === 'unmounting' ? renderPortrait() : portrait;
    setVisible(true);
    advance(800);
    expect(returning.hintVisible()).toBe(false);
  },
);
