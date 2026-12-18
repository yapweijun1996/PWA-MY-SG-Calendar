import { useEffect, useRef, type ReactNode } from 'react';
import { Icon } from './Icons';

/** Native modal dialog that returns focus to the control that opened it. */
export function Modal({
  title,
  close,
  label,
  children,
}: {
  title: string;
  close: () => void;
  label: string;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!,
      opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);
  return (
    <dialog ref={ref} aria-labelledby="dialog-heading" onCancel={close}>
      <div className="dialog-heading">
        <h2 id="dialog-heading">{title}</h2>
        <button aria-label={label} title={label} className="plain" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="dialog-body">{children}</div>
    </dialog>
  );
}
