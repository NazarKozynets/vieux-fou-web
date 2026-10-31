import { useEffect, useRef, useState, type KeyboardEvent } from 'react';
import { ChevronRight, Search, X } from 'lucide-react';

interface Props {
  query: string;
  onQuery: (value: string) => void;
  onSearch: () => void;
}
export function HeaderSearch({ query, onQuery, onSearch }: Props) {
  const [open, setOpen] = useState(false);
  const input = useRef<HTMLInputElement>(null);
  const toggle = useRef<HTMLButtonElement>(null);
  useEffect(() => {
    if (open) input.current?.focus();
  }, [open]);
  function close() {
    setOpen(false);
    toggle.current?.focus();
  }
  function onEscape(event: KeyboardEvent<HTMLElement>) {
    if (event.key === 'Escape') {
      event.preventDefault();
      close();
    }
  }
  return (
    <>
      <button
        ref={toggle}
        className={'header-action' + (query ? ' is-active' : '')}
        aria-label="Поиск товаров"
        aria-expanded={open}
        aria-controls="header-search-panel"
        onClick={() => setOpen(!open)}
      >
        <Search size={17} strokeWidth={1.5} />
      </button>
      {open ? (
        <div id="header-search-panel" className="header-search-panel">
          <form
            className="header-search store-container"
            role="search"
            onBlur={(event) => {
              if (
                !event.currentTarget.contains(event.relatedTarget) &&
                event.relatedTarget !== toggle.current
              ) {
                setOpen(false);
              }
            }}
            onSubmit={(event) => {
              event.preventDefault();
              onSearch();
              close();
            }}
          >
            <Search size={22} />
            <label className="sr-only" htmlFor="catalog-search">
              Поиск по каталогу
            </label>
            <input
              ref={input}
              id="catalog-search"
              type="search"
              placeholder="Найти товар"
              value={query}
              onChange={(event) => onQuery(event.target.value)}
              onKeyDown={onEscape}
            />
            <button className="search-submit" type="submit" onKeyDown={onEscape}>
              Найти <ChevronRight size={16} />
            </button>
            <button
              type="button"
              className="icon-button"
              aria-label="Закрыть поиск"
              onClick={close}
              onKeyDown={onEscape}
            >
              <X size={20} />
            </button>
          </form>
        </div>
      ) : null}
    </>
  );
}
