import { useCallback, useEffect, useId, useRef, useState } from 'react';
import type { CSSProperties, KeyboardEvent } from 'react';
import { BrandIcon } from './BrandIcon';
import './dropdown.css';

export interface DropdownOption<Value extends string> {
  value: Value;
  label: string;
  lang?: string;
  disabled?: boolean;
}

export function Dropdown<Value extends string>({
  label,
  value,
  options,
  onChange,
  placeholder = '',
  disabled = false,
  className = '',
  triggerClassName = '',
  align = 'start',
  minWidth = 180,
}: {
  label: string;
  value: Value;
  options: readonly DropdownOption<Value>[];
  onChange: (value: Value) => void;
  placeholder?: string;
  disabled?: boolean;
  className?: string;
  triggerClassName?: string;
  align?: 'start' | 'end';
  minWidth?: number;
}) {
  const id = useId();
  const nativePopover =
    typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.showPopover === 'function';
  const root = useRef<HTMLDivElement>(null);
  const trigger = useRef<HTMLButtonElement>(null);
  const panel = useRef<HTMLDivElement>(null);
  const items = useRef<(HTMLButtonElement | null)[]>([]);
  const pendingFocus = useRef(0);
  const letters = useRef({ text: '', at: 0 });
  const [open, setOpen] = useState(false);
  const [placement, setPlacement] = useState<CSSProperties>({ left: 0, top: 0 });
  const unavailable = disabled || !options.some((option) => !option.disabled);
  if (open && unavailable) setOpen(false);

  const focus = useCallback((index: number) => {
    const item = items.current[index];
    const menu = panel.current;
    if (!item || !menu) return;
    item.focus({ preventScroll: true });
    if (item.offsetTop < menu.scrollTop) menu.scrollTop = item.offsetTop;
    else if (item.offsetTop + item.offsetHeight > menu.scrollTop + menu.clientHeight)
      menu.scrollTop = item.offsetTop + item.offsetHeight - menu.clientHeight;
  }, []);

  const measure = useCallback(() => {
    if (!trigger.current) return;
    const rect = trigger.current.getBoundingClientRect();
    const width = Math.min(Math.max(rect.width, minWidth), window.innerWidth - 32);
    const desiredHeight = Math.min(options.length * 48 + 20, 320);
    const below = window.innerHeight - rect.bottom - 20;
    const above = rect.top - 20;
    const upward = below < desiredHeight && above > below;
    const maxHeight = Math.max(48, Math.min(desiredHeight, upward ? above : below));
    setPlacement({
      left: Math.max(
        16,
        Math.min(align === 'end' ? rect.right - width : rect.left, window.innerWidth - width - 16),
      ),
      top: upward ? Math.max(16, rect.top - maxHeight - 8) : rect.bottom + 8,
      width,
      maxHeight,
      transformOrigin: upward ? 'bottom center' : 'top center',
    });
  }, [align, minWidth, options.length]);

  const dismiss = useCallback((restore = true) => {
    setOpen(false);
    if (panel.current?.hidePopover && panel.current.matches(':popover-open'))
      panel.current.hidePopover();
    if (restore) trigger.current?.focus({ preventScroll: true });
  }, []);

  useEffect(() => {
    if (!open) return;
    focus(pendingFocus.current);
    function outside(event: PointerEvent) {
      if (event.target instanceof Node && !root.current?.contains(event.target)) dismiss(false);
    }
    function reposition(event: Event) {
      if (event.target instanceof Node && panel.current?.contains(event.target)) return;
      measure();
    }
    document.addEventListener('pointerdown', outside);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', reposition, { capture: true, passive: true });
    return () => {
      document.removeEventListener('pointerdown', outside);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', reposition, true);
    };
  }, [open, dismiss, measure, focus]);

  useEffect(() => {
    if (unavailable && panel.current?.hidePopover && panel.current.matches(':popover-open'))
      panel.current.hidePopover();
  }, [unavailable]);

  function edge(last = false) {
    for (let i = 0; i < options.length; i++) {
      const index = last ? options.length - 1 - i : i;
      if (!options[index].disabled) return index;
    }
    return -1;
  }
  function reveal(index: number) {
    if (unavailable || index < 0) return;
    pendingFocus.current = index;
    measure();
    setOpen(true);
    if (panel.current?.showPopover && !panel.current.matches(':popover-open'))
      panel.current.showPopover();
  }
  function typed(key: string, now: number) {
    const text = (now - letters.current.at < 650 ? letters.current.text : '') + key;
    letters.current = { text: text.toLocaleLowerCase(), at: now };
    return options.findIndex(
      (option) =>
        !option.disabled && option.label.toLocaleLowerCase().startsWith(letters.current.text),
    );
  }
  function optionKey(event: KeyboardEvent<HTMLButtonElement>, index: number) {
    if (event.key === 'Escape') {
      event.preventDefault();
      event.stopPropagation();
      dismiss();
    } else if (event.key === 'Tab') dismiss(false);
    else if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault();
      focus(edge(event.key === 'End'));
    } else if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      for (let offset = 1; offset <= options.length; offset++) {
        const next = (index + step * offset + options.length) % options.length;
        if (!options[next].disabled) {
          focus(next);
          break;
        }
      }
    } else if (
      event.key.length === 1 &&
      event.key !== ' ' &&
      !event.ctrlKey &&
      !event.metaKey &&
      !event.altKey
    ) {
      event.preventDefault();
      const next = typed(event.key, event.timeStamp);
      if (next >= 0) focus(next);
    }
  }

  return (
    <div
      ref={root}
      className={'dropdown ' + className}
      onBlur={(event) => {
        if (
          event.relatedTarget instanceof Node &&
          !event.currentTarget.contains(event.relatedTarget)
        )
          dismiss(false);
      }}
    >
      <button
        type="button"
        ref={trigger}
        className={'dropdown-trigger ' + triggerClassName}
        aria-labelledby={`${id}-label ${id}-value`}
        aria-haspopup="menu"
        aria-expanded={open && !unavailable}
        aria-controls={id}
        disabled={unavailable}
        onClick={() =>
          open
            ? dismiss()
            : reveal(
                Math.max(
                  edge(),
                  options.findIndex((option) => option.value === value && !option.disabled),
                ),
              )
        }
        onKeyDown={(event) => {
          if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
            event.preventDefault();
            reveal(edge(event.key === 'ArrowUp'));
          } else if (
            event.key.length === 1 &&
            event.key !== ' ' &&
            !event.ctrlKey &&
            !event.metaKey &&
            !event.altKey
          ) {
            const next = typed(event.key, event.timeStamp);
            if (next >= 0) {
              event.preventDefault();
              reveal(next);
            }
          }
        }}
      >
        <span id={`${id}-label`} className="sr-only">
          {label}
        </span>
        <span id={`${id}-value`}>
          {options.find((option) => option.value === value)?.label ?? placeholder}
        </span>
        <BrandIcon name="chevron-down" size={14} />
      </button>
      <div
        ref={panel}
        id={id}
        role="menu"
        aria-label={label}
        popover={nativePopover ? 'auto' : undefined}
        aria-hidden={!open || unavailable}
        inert={!open || unavailable}
        data-open={open && !unavailable}
        className="dropdown-panel"
        style={placement}
        onToggle={(event) => {
          if (event.newState === 'closed') setOpen(false);
        }}
      >
        {options.map((option, index) => (
          <button
            key={option.value}
            type="button"
            role="menuitemradio"
            aria-checked={option.value === value}
            disabled={option.disabled}
            lang={option.lang}
            tabIndex={-1}
            className="dropdown-option"
            ref={(node) => {
              items.current[index] = node;
            }}
            onKeyDown={(event) => optionKey(event, index)}
            onClick={() => {
              onChange(option.value);
              dismiss();
            }}
          >
            <span className="dropdown-choice-mark" aria-hidden="true" />
            <span className="dropdown-option-label">{option.label}</span>
          </button>
        ))}
      </div>
    </div>
  );
}
