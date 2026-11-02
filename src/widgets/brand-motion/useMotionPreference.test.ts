// @vitest-environment jsdom
import { act, cleanup, renderHook } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { useMotionPreference } from './useMotionPreference';
afterEach(() => {
  cleanup();
  localStorage.clear();
  vi.restoreAllMocks();
  vi.unstubAllGlobals();
});
function system(reduced: boolean) {
  const target = new EventTarget();
  const source = Object.assign(target, { matches: reduced });
  vi.stubGlobal('matchMedia', () => source);
  return (value: boolean) => {
    source.matches = value;
    act(() => source.dispatchEvent(new Event('change')));
  };
}
it('follows system changes until a manual choice, then preserves that choice on remount', () => {
  localStorage.clear();
  const change = system(false);
  const first = renderHook(useMotionPreference);
  expect(first.result.current.enabled).toBe(true);
  change(true);
  expect(first.result.current.enabled).toBe(false);
  act(() => first.result.current.setEnabled(true));
  change(false);
  change(true);
  expect(first.result.current.enabled).toBe(true);
  first.unmount();
  expect(renderHook(useMotionPreference).result.current.enabled).toBe(true);
});
it('treats unavailable storage as optional for reading and writing', () => {
  system(true);
  vi.spyOn(Storage.prototype, 'getItem').mockImplementation(() => {
    throw new Error('denied');
  });
  vi.spyOn(Storage.prototype, 'setItem').mockImplementation(() => {
    throw new Error('denied');
  });
  const { result } = renderHook(useMotionPreference);
  expect(result.current.enabled).toBe(false);
  act(() => result.current.setEnabled(true));
  expect(result.current.enabled).toBe(true);
});
it('removes the system listener on unmount and honors a saved off preference', () => {
  system(false);
  localStorage.setItem('vf-background-motion-v1', 'off');
  const source = window.matchMedia('');
  const remove = vi.spyOn(source, 'removeEventListener');
  const { result, unmount } = renderHook(useMotionPreference);
  expect(result.current.enabled).toBe(false);
  unmount();
  expect(remove).toHaveBeenCalledWith('change', expect.any(Function));
});
