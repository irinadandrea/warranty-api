import { X } from 'lucide-react';
import { type ReactNode, useEffect, useRef } from 'react';

export function Modal({ title, onClose, children }: { title: string; onClose: () => void; children: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const dialog = ref.current!;
    if (!dialog.open) dialog.showModal();
    return () => dialog.close();
  }, []);

  return (
    <dialog
      ref={ref}
      aria-label={title}
      onCancel={(e) => {
        if (e.target !== ref.current) return;
        e.preventDefault();
        onClose();
      }}
      className="max-h-[94dvh] w-[min(32rem,calc(100vw-1.5rem))] overflow-y-auto rounded-[4px] bg-paper p-6 sm:p-8"
    >
      <div className="mb-5 flex items-start justify-between gap-4">
        <h2 className="text-2xl">{title}</h2>
        <button type="button" onClick={onClose} aria-label="Cerrar" className="-m-2 grid size-11 place-items-center">
          <X aria-hidden="true" />
        </button>
      </div>
      {children}
    </dialog>
  );
}
