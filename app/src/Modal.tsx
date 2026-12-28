import { Suspense, useLayoutEffect, useRef, type MouseEvent, type ReactNode } from 'react';
import { Icon } from './Icons';

/** Native modal dialog that returns focus to the control that opened it. */
export function Modal({
  title,
  close,
  label,
  loading,
  children,
}: {
  title: string;
  close: () => void;
  label: string;
  loading?: ReactNode;
  children: ReactNode;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  // Set while a press started on the backdrop, so a drag that began inside the dialog cannot close it.
  const pressed = useRef(false);
  // The backdrop belongs to the dialog element, so a press on it lands outside the dialog's own box.
  const onBackdrop = (e: MouseEvent<HTMLDialogElement>) => {
    const box = e.currentTarget.getBoundingClientRect();
    return (
      e.target === e.currentTarget &&
      (e.clientX < box.left || e.clientX > box.right || e.clientY < box.top || e.clientY > box.bottom)
    );
  };
  useLayoutEffect(() => {
    const dialog = ref.current!,
      opener = document.activeElement;
    dialog.showModal();
    return () => {
      dialog.close();
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true });
    };
  }, []);
  const content = (
    <>
      <div className="dialog-heading">
        <h2 id="dialog-heading">{title}</h2>
        <button aria-label={label} title={label} className="plain" onClick={close}>
          <Icon name="close" />
        </button>
      </div>
      <div className="dialog-body">{children}</div>
    </>
  );
  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-heading"
      onCancel={close}
      onPointerDown={(e) => {
        pressed.current = onBackdrop(e);
      }}
      onClick={(e) => {
        if (pressed.current && onBackdrop(e)) close();
        pressed.current = false;
      }}
    >
      {loading ? <Suspense fallback={<div id="dialog-heading">{loading}</div>}>{content}</Suspense> : content}
    </dialog>
  );
}
