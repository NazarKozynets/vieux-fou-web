// @vitest-environment jsdom
import { useState } from 'react';
import { act, cleanup, fireEvent, render, screen } from '@testing-library/react';
import { afterEach, expect, it, vi } from 'vitest';
import { setLocale } from '../../../shared/i18n/locale';
import { FittingMeasurements } from './FittingMeasurements';
import type { PreparedProfile } from '../model/match-profile';

afterEach(() => {
  cleanup();
  setLocale('uk');
});
const profiles = [
  { id: 'small', stature: 178, height: 178, chest: 92, waist: 78, modelUrl: '/small.glb' },
  { id: 'medium', stature: 178, height: 178, chest: 102, waist: 88, modelUrl: '/medium.glb' },
];

it('applies a profile only on valid submit and preserves input across language changes', () => {
  const onSelect = vi.fn();
  render(<FittingMeasurements profiles={profiles} selected={null} onSelect={onSelect} />);
  fireEvent.change(screen.getByLabelText('Зріст, см'), { target: { value: '178,5' } });
  fireEvent.change(screen.getByLabelText('Обхват грудей, см'), { target: { value: '101' } });
  fireEvent.change(screen.getByLabelText('Обхват талії, см'), { target: { value: '87' } });
  expect(onSelect).not.toHaveBeenCalled();
  act(() => setLocale('en'));
  expect((screen.getByLabelText('Height, cm') as HTMLInputElement).value).toBe('178,5');
  fireEvent.click(screen.getByRole('button', { name: 'Find a mannequin' }));
  expect(onSelect).toHaveBeenCalledWith(profiles[1]);
});

it('marks only invalid fields and leaves the current figure intact', () => {
  const onSelect = vi.fn();
  render(<FittingMeasurements profiles={profiles} selected={profiles[0]} onSelect={onSelect} />);
  fireEvent.change(screen.getByLabelText('Зріст, см'), { target: { value: '178' } });
  fireEvent.change(screen.getByLabelText('Обхват грудей, см'), { target: { value: '101' } });
  fireEvent.click(screen.getByRole('button', { name: 'Підібрати манекен' }));
  expect(screen.getByLabelText('Зріст, см').getAttribute('aria-invalid')).toBe('false');
  expect(screen.getByLabelText('Обхват талії, см').getAttribute('aria-invalid')).toBe('true');
  expect(onSelect).not.toHaveBeenCalled();
});

it('shows the matched actual measurements and allows comparing a different profile', () => {
  function Harness() {
    const [selected, setSelected] = useState<PreparedProfile | null>(null);
    return <FittingMeasurements profiles={profiles} selected={selected} onSelect={setSelected} />;
  }
  render(<Harness />);
  fireEvent.change(screen.getByLabelText('Зріст, см'), { target: { value: '184' } });
  fireEvent.change(screen.getByLabelText('Обхват грудей, см'), { target: { value: '101' } });
  fireEvent.change(screen.getByLabelText('Обхват талії, см'), { target: { value: '87' } });
  fireEvent.click(screen.getByRole('button', { name: 'Підібрати манекен' }));
  expect(screen.getByText('102 см')).toBeTruthy();
  expect(screen.getByText(/Ваші мірки виходять/)).toBeTruthy();
  fireEvent.change(screen.getByRole('combobox'), { target: { value: 'small' } });
  expect(screen.getByText('92 см')).toBeTruthy();
  expect((screen.getByLabelText('Зріст, см') as HTMLInputElement).value).toBe('184');
});

it('keeps the current model when measurements are invalid or no prepared fits exist', () => {
  const onSelect = vi.fn();
  const { rerender } = render(
    <FittingMeasurements profiles={profiles} selected={null} onSelect={onSelect} />,
  );
  fireEvent.click(screen.getByRole('button', { name: 'Підібрати манекен' }));
  expect(screen.getByRole('alert').textContent).toContain('Заповніть');
  expect(onSelect).not.toHaveBeenCalled();
  rerender(<FittingMeasurements profiles={[]} selected={null} onSelect={onSelect} />);
  expect(
    (screen.getByRole('button', { name: 'Підібрати манекен' }) as HTMLButtonElement).disabled,
  ).toBe(true);
});
