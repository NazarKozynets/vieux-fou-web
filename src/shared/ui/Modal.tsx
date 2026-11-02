import { BrandIcon } from './BrandIcon';
import { useI18n } from '../i18n/useI18n';
import { useEffect, useRef, type ReactNode } from 'react';
import { RequestLoader } from './RequestLoader';

interface Props {
  title: string;
  onClose: () => void;
  className?: string;
  dismissible?: boolean;
  children: ReactNode;
}

export function Modal({ title, onClose, children, className = '', dismissible = true }: Props) {
  const { t } = useI18n();
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    const opener = document.activeElement instanceof HTMLElement ? document.activeElement : null;
    dialog.showModal();
    const previous = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      dialog.close();
      document.body.style.overflow = previous;
      if (opener?.isConnected) opener.focus({ preventScroll: true });
    };
  }, []);

  return (
    // eslint-disable-next-line jsx-a11y/click-events-have-key-events -- Native dialog uses onCancel for Escape; this handler adds pointer backdrop dismissal.
    <dialog
      ref={ref}
      className={`modal ${className}`}
      aria-label={title}
      onCancel={(event) => {
        event.preventDefault();
        if (dismissible) onClose();
      }}
      onClick={(event) => {
        if (dismissible && event.target === ref.current) {
          const rect = ref.current.getBoundingClientRect();
          if (
            event.clientX < rect.left ||
            event.clientX > rect.right ||
            event.clientY < rect.top ||
            event.clientY > rect.bottom
          )
            onClose();
        }
      }}
    >
      <button
        className="icon-button modal-close"
        onClick={onClose}
        disabled={!dismissible}
        aria-label={t('Закрыть окно')}
      >
        <BrandIcon name="close" size={22} />
      </button>
      {children}
      <RequestLoader />
    </dialog>
  );
}
