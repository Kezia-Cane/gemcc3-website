import { useEffect, useRef } from "react";
import { animate, useReducedMotion } from "motion/react";

interface SheetProps {
  open: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  footer: React.ReactNode;
}

/**
 * Native modal dialog presented as a bottom sheet on phones.
 * showModal() traps focus and restores it to the trigger; Escape closes.
 */
export function Sheet({ open, onClose, title, children, footer }: SheetProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const reduced = useReducedMotion();
  const closing = useRef(false);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (open && !d.open) {
      d.showModal();
      document.documentElement.classList.add("sheet-open");
      if (!reduced) {
        animate(
          d,
          { opacity: [0, 1], transform: ["translateY(24px)", "translateY(0px)"] },
          { duration: 0.22, ease: [0.16, 1, 0.3, 1] },
        );
      }
    } else if (!open && d.open && !closing.current) {
      closing.current = true;
      const done = () => {
        d.close();
        closing.current = false;
      };
      if (reduced) done();
      else
        animate(
          d,
          { opacity: [1, 0], transform: ["translateY(0px)", "translateY(16px)"] },
          { duration: 0.16, ease: [0.4, 0, 1, 1] },
        ).then(done);
    }
  }, [open, reduced]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    const onCancel = (e: Event) => {
      e.preventDefault();
      onClose();
    };
    const onNativeClose = () => {
      document.documentElement.classList.remove("sheet-open");
      if (open) onClose();
    };
    d.addEventListener("cancel", onCancel);
    d.addEventListener("close", onNativeClose);
    return () => {
      d.removeEventListener("cancel", onCancel);
      d.removeEventListener("close", onNativeClose);
    };
  }, [onClose, open]);

  useEffect(
    () => () => {
      document.documentElement.classList.remove("sheet-open");
    },
    [],
  );

  return (
    <dialog
      ref={ref}
      className="sheet"
      aria-labelledby="sheet-title"
      onClick={(e) => {
        // A click on the backdrop lands on the dialog element itself.
        if (e.target === ref.current) onClose();
      }}
    >
      <div className="sheet__inner">
        <header className="sheet__header">
          <h2 id="sheet-title">{title}</h2>
          <button type="button" className="sheet__close" onClick={onClose}>
            Close
          </button>
        </header>
        <div className="sheet__body">{children}</div>
        <footer className="sheet__footer">{footer}</footer>
      </div>
    </dialog>
  );
}
