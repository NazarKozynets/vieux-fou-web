// @vitest-environment jsdom
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, beforeEach, expect, it, vi } from 'vitest';
import { BrandMotion as Actor } from './BrandMotion';
import { useMotionPreference } from './useMotionPreference';
function BrandMotion() {
  const { enabled, setEnabled } = useMotionPreference();
  return (
    <>
      <Actor enabled={enabled} />
      <button
        type="button"
        role="switch"
        aria-checked={enabled}
        onClick={() => setEnabled(!enabled)}
      >
        Фонова анімація
      </button>
    </>
  );
}
import { RequestLoader } from '../../shared/ui/RequestLoader';
import { requestActivity } from '../../shared/api/request-activity';
import {
  pauseMs,
  sceneTiming,
  gestureMs,
  walkFrameMs,
  throwStartMs,
  sweaterGestureMs,
} from './scene';

beforeEach(() => {
  vi.useFakeTimers();
  localStorage.clear();
});
afterEach(() => {
  cleanup();
  vi.useRealTimers();
  vi.unstubAllGlobals();
});
function ready(container: HTMLElement) {
  container
    .querySelectorAll('.brand-pose-preload[data-sequence]')
    .forEach((image) => fireEvent.load(image));
}
function actor(container: HTMLElement) {
  return container.querySelector('.brand-actor')!;
}

it('shows one loader until the last pending request completes', () => {
  render(<RequestLoader />);
  let first!: () => void;
  let second!: () => void;
  act(() => {
    first = requestActivity.begin();
    second = requestActivity.begin();
  });
  expect(screen.getAllByRole('status')).toHaveLength(1);
  act(first);
  expect(screen.getByRole('status')).toBeTruthy();
  act(second);
  expect(screen.queryByRole('status')).toBeNull();
});
it('keeps one idle actor while loading and starts automatically only once ready', () => {
  const { container } = render(<BrandMotion />);
  act(() => vi.advanceTimersByTime(30000));
  expect(container.querySelectorAll('.brand-actor')).toHaveLength(1);
  expect(actor(container).getAttribute('data-active')).toBe('false');
  ready(container);
  act(() => vi.advanceTimersByTime(15000));
  expect(actor(container).getAttribute('data-active')).toBe('true');
  expect(container.querySelectorAll('.brand-actor')).toHaveLength(1);
});
it.each([false, true])('uses reduced motion=%s as the default autoplay preference', (reduced) => {
  vi.stubGlobal('matchMedia', () => ({ matches: reduced }));
  const { container, unmount } = render(<BrandMotion />);
  ready(container);
  if (reduced) {
    act(() => vi.advanceTimersByTime(60000));
    expect(actor(container).getAttribute('data-active')).toBe('false');
    expect(screen.getByRole('switch').getAttribute('aria-checked')).toBe('false');
    unmount();
    expect(vi.getTimerCount()).toBe(0);
    return;
  }
  act(() => vi.advanceTimersByTime(14900));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  act(() => vi.advanceTimersByTime(100));
  expect(actor(container).getAttribute('data-active')).toBe('true');
  act(() => vi.advanceTimersByTime(sceneTiming(window.innerWidth).duration));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  act(() => vi.advanceTimersByTime(pauseMs));
  expect(actor(container).getAttribute('data-active')).toBe('true');
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});
it('stop persists and leaves one idle actor', () => {
  const first = render(<BrandMotion />);
  ready(first.container);
  act(() => vi.advanceTimersByTime(18000));
  fireEvent.click(screen.getByRole('switch'));
  expect(actor(first.container).getAttribute('data-active')).toBe('false');
  first.unmount();
  const next = render(<BrandMotion />);
  ready(next.container);
  act(() => vi.advanceTimersByTime(60000));
  expect(actor(next.container).getAttribute('data-active')).toBe('false');
  expect(vi.getTimerCount()).toBe(0);
});
it('pauses when hidden and resumes the same pose instead of restarting', () => {
  const { container } = render(<BrandMotion />);
  ready(container);
  act(() => vi.advanceTimersByTime(15300));
  const pose = actor(container).getAttribute('data-pose');
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  fireEvent(document, new Event('visibilitychange'));
  expect(actor(container).getAttribute('data-active')).toBe('true');
  expect(actor(container).getAttribute('data-paused')).toBe('true');
  act(() => vi.advanceTimersByTime(60000));
  expect(actor(container).getAttribute('data-pose')).toBe(pose);
  expect(vi.getTimerCount()).toBe(0);
  hidden.mockReturnValue(false);
  fireEvent(document, new Event('visibilitychange'));
  expect(actor(container).getAttribute('data-pose')).toBe(pose);
  act(() => vi.advanceTimersByTime(140));
  expect(actor(container).getAttribute('data-pose')).toBe('3');
  hidden.mockRestore();
});
it('resuming waits from idle and each complete cycle includes one thrown prop', () => {
  const { container } = render(<BrandMotion />);
  ready(container);
  act(() => vi.advanceTimersByTime(18000));
  fireEvent.click(screen.getByRole('switch'));
  fireEvent.click(screen.getByRole('switch'));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  const t = sceneTiming(window.innerWidth);
  for (let cycle = 0; cycle < 2; cycle++) {
    act(() => vi.advanceTimersByTime(pauseMs + t.sweaterStart + 700));
    expect(actor(container).getAttribute('data-sheet')).toBe('sweater');
    expect(container.querySelector('.brand-sweater')).toBeNull();
    act(() => vi.advanceTimersByTime(throwStartMs - 700));
    expect(container.querySelectorAll('.brand-sweater')).toHaveLength(1);
    expect(container.querySelectorAll('.brand-actor')).toHaveLength(1);
    act(() => vi.advanceTimersByTime(t.duration - t.sweaterStart - throwStartMs));
    expect(container.querySelector('.brand-sweater')).toBeNull();
  }
});

it('advances the rendered walk from the scene clock and never rolls back with wall time', () => {
  const { container } = render(<BrandMotion />);
  ready(container);
  act(() => vi.advanceTimersByTime(pauseMs + gestureMs + 160));
  const walk = container.querySelector('.brand-actor-walk') as HTMLElement;
  expect(actor(container).getAttribute('data-pose')).toBe('1');
  expect(walk.style.backgroundImage).toContain('walk-v7.webp');
  expect(walk.style.backgroundSize).toBe('1000% 100%');
  vi.setSystemTime(Date.now() - 3600000);
  act(() => vi.advanceTimersByTime(walkFrameMs + 10));
  expect(actor(container).getAttribute('data-pose')).toBe('2');
  expect(actor(container).getAttribute('data-travel')).toBe('left');
});

it.each([false, true])(
  'keeps the active route and frames when the scrollbar changes (autoplay=%s)',
  (autoplay) => {
    const initialWidth = window.innerWidth - 15;
    const layout = vi.spyOn(document.documentElement, 'clientWidth', 'get');
    layout.mockReturnValue(initialWidth);
    const { container, rerender } = render(<Actor enabled={autoplay} />);
    ready(container);
    const button = screen.getByRole('button', { name: 'Запустити анімацію діда' });
    if (autoplay) act(() => vi.advanceTimersByTime(pauseMs));
    else fireEvent.click(button);

    const before = actor(container) as HTMLElement;
    const originalRoute = sceneTiming(initialWidth);
    let elapsed = gestureMs + 160;
    act(() => vi.advanceTimersByTime(elapsed));
    expect(before.getAttribute('data-pose')).toBe('1');

    for (const [index, width] of [window.innerWidth, initialWidth, window.innerWidth].entries()) {
      layout.mockReturnValue(width);
      rerender(<Actor enabled={autoplay} />);
      expect(actor(container)).toBe(before);
      expect(before.getAttribute('data-travel')).toBe('left');
      expect(before.style.getPropertyValue('--home-x')).toBe(`${originalRoute.home}px`);
      expect(before.style.getPropertyValue('--travel-time')).toBe(`${originalRoute.travel}ms`);
      act(() => vi.advanceTimersByTime(walkFrameMs));
      elapsed += walkFrameMs;
      expect(before.getAttribute('data-pose')).toBe(String(index + 2));
    }

    act(() => vi.advanceTimersByTime(originalRoute.duration - elapsed));
    expect(before.getAttribute('data-active')).toBe('false');
    const newRoute = sceneTiming(window.innerWidth);
    expect(before.style.getPropertyValue('--home-x')).toBe(`${newRoute.home}px`);
    if (autoplay) act(() => vi.advanceTimersByTime(pauseMs));
    else fireEvent.click(button);
    expect(before.getAttribute('data-active')).toBe('true');
    expect(before.style.getPropertyValue('--travel-time')).toBe(`${newRoute.travel}ms`);
    layout.mockRestore();
  },
);

it('waits for all motion atlases and restarts from idle when resizing away and back', () => {
  const { container, unmount } = render(<BrandMotion />);
  const images = container.querySelectorAll('.brand-pose-preload[data-sequence]');
  fireEvent.load(images[0]);
  fireEvent.load(images[1]);
  act(() => vi.advanceTimersByTime(30000));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  images.forEach((image) => fireEvent.load(image));
  act(() => vi.advanceTimersByTime(18000));
  expect(actor(container).getAttribute('data-active')).toBe('true');
  const original = window.innerWidth;
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: 390 });
  fireEvent(window, new Event('resize'));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  act(() => vi.advanceTimersByTime(250));
  Object.defineProperty(window, 'innerWidth', { configurable: true, value: original });
  fireEvent(window, new Event('resize'));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  expect(screen.getByRole('button', { name: 'Запустити анімацію діда' })).toHaveProperty(
    'disabled',
    false,
  );
  act(() => vi.advanceTimersByTime(pauseMs - 1));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  act(() => vi.advanceTimersByTime(1));
  expect(actor(container).getAttribute('data-active')).toBe('true');
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it('starts by clicking the actor, ignores repeats and preserves the automatic pause preference', () => {
  localStorage.setItem('vf-background-motion-v1', 'off');
  const { container, unmount } = render(<BrandMotion />);
  const button = screen.getByRole('button', { name: 'Запустити анімацію діда' });
  expect(button.getAttribute('aria-disabled')).toBe('true');
  expect(container.querySelector('.brand-motion-settings')).toBeNull();
  fireEvent.click(button);
  expect(actor(container).getAttribute('data-active')).toBe('false');
  ready(container);
  fireEvent.click(button);
  expect(actor(container).getAttribute('data-active')).toBe('true');
  act(() => vi.advanceTimersByTime(700));
  fireEvent.click(button);
  expect(actor(container).getAttribute('data-pose')).toBe('5');
  act(() => vi.advanceTimersByTime(sceneTiming(window.innerWidth).duration - 700));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  expect(localStorage.getItem('vf-background-motion-v1')).toBe('off');
  act(() => vi.advanceTimersByTime(30000));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it('resumes a preview during sweater flight with its recovery pose intact', () => {
  localStorage.setItem('vf-background-motion-v1', 'off');
  const { container, unmount } = render(<BrandMotion />);
  ready(container);
  fireEvent.click(screen.getByRole('button', { name: 'Запустити анімацію діда' }));
  const t = sceneTiming(window.innerWidth);
  act(() => vi.advanceTimersByTime(t.sweaterStart + sweaterGestureMs));
  expect(actor(container).getAttribute('data-sheet')).toBe('recover');
  expect(container.querySelector('.brand-sweater')).not.toBeNull();
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  fireEvent(document, new Event('visibilitychange'));
  act(() => vi.advanceTimersByTime(300000));
  hidden.mockReturnValue(false);
  fireEvent(document, new Event('visibilitychange'));
  expect(actor(container).getAttribute('data-sheet')).toBe('recover');
  expect(actor(container).getAttribute('data-pose')).toBe('0');
  expect(container.querySelector('.brand-sweater')).not.toBeNull();
  act(() => vi.advanceTimersByTime(140));
  expect(actor(container).getAttribute('data-pose')).toBe('1');
  act(() => vi.advanceTimersByTime(820));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  expect(localStorage.getItem('vf-background-motion-v1')).toBe('off');
  unmount();
  expect(vi.getTimerCount()).toBe(0);
  hidden.mockRestore();
});

it('a manual start just before the automatic deadline owns the cycle and restarts the idle gap', () => {
  const { container, unmount } = render(<BrandMotion />);
  ready(container);
  act(() => vi.advanceTimersByTime(pauseMs - 100));
  const button = screen.getByRole('button', { name: 'Запустити анімацію діда' });
  act(() => {
    fireEvent.click(button);
    fireEvent.click(button);
  });
  expect(vi.getTimerCount()).toBe(1);
  act(() => vi.advanceTimersByTime(700));
  expect(actor(container).getAttribute('data-pose')).toBe('5');
  fireEvent.click(button);
  expect(actor(container).getAttribute('data-pose')).toBe('5');
  act(() => vi.advanceTimersByTime(sceneTiming(window.innerWidth).duration - 700));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  expect(vi.getTimerCount()).toBe(1);
  act(() => vi.advanceTimersByTime(pauseMs - 20));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  act(() => vi.advanceTimersByTime(20));
  expect(actor(container).getAttribute('data-active')).toBe('true');
  unmount();
  expect(vi.getTimerCount()).toBe(0);
});

it('clicking during an automatic pass never interrupts or queues a second pass', () => {
  const { container } = render(<BrandMotion />);
  ready(container);
  act(() => vi.advanceTimersByTime(pauseMs + 700));
  fireEvent.click(screen.getByRole('button', { name: 'Запустити анімацію діда' }));
  expect(actor(container).getAttribute('data-pose')).toBe('5');
  expect(vi.getTimerCount()).toBe(1);
  act(() => vi.advanceTimersByTime(sceneTiming(window.innerWidth).duration - 700));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  act(() => vi.advanceTimersByTime(pauseMs - 20));
  expect(actor(container).getAttribute('data-active')).toBe('false');
});

it('preserves the remaining wall-contact hold when the tab is hidden', () => {
  localStorage.setItem('vf-background-motion-v1', 'off');
  const { container } = render(<BrandMotion />);
  ready(container);
  fireEvent.click(screen.getByRole('button', { name: 'Запустити анімацію діда' }));
  act(() => vi.advanceTimersByTime(sceneTiming(window.innerWidth).edgeStart + 600));
  expect(actor(container).getAttribute('data-sheet')).toBe('edge');
  expect(actor(container).getAttribute('data-pose')).toBe('4');
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  fireEvent(document, new Event('visibilitychange'));
  act(() => vi.advanceTimersByTime(5000));
  hidden.mockReturnValue(false);
  fireEvent(document, new Event('visibilitychange'));
  expect(actor(container).getAttribute('data-pose')).toBe('4');
  act(() => vi.advanceTimersByTime(480));
  expect(actor(container).getAttribute('data-pose')).toBe('4');
  act(() => vi.advanceTimersByTime(20));
  expect(actor(container).getAttribute('data-pose')).toBe('5');
  hidden.mockRestore();
});

it('does no polling during the idle gap and pauses the remaining wait when hidden', () => {
  const { container, unmount } = render(<BrandMotion />);
  ready(container);
  const timeout = vi.spyOn(globalThis, 'setTimeout');
  act(() => vi.advanceTimersByTime(5000));
  expect(timeout).not.toHaveBeenCalled();
  const hidden = vi.spyOn(document, 'hidden', 'get').mockReturnValue(true);
  fireEvent(document, new Event('visibilitychange'));
  act(() => vi.advanceTimersByTime(60000));
  hidden.mockReturnValue(false);
  fireEvent(document, new Event('visibilitychange'));
  act(() => vi.advanceTimersByTime(9999));
  expect(actor(container).getAttribute('data-active')).toBe('false');
  act(() => vi.advanceTimersByTime(1));
  expect(actor(container).getAttribute('data-active')).toBe('true');
  unmount();
  timeout.mockRestore();
  hidden.mockRestore();
});
