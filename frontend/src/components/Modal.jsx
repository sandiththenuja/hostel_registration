import { useEffect, useRef } from "react";

export default function Modal({ open, onClose, title, children, footer }) {
  const dialogRef = useRef(null);
  const previouslyFocused = useRef(null);

  // Lock body scroll and focus the dialog when open
  useEffect(() => {
    if (!open) return;

    previouslyFocused.current = document.activeElement;
    dialogRef.current?.focus();
    const originalOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";

    return () => {
      document.body.style.overflow = originalOverflow;
      previouslyFocused.current?.focus?.();
    };
  }, [open]);

  // Esc to close
  useEffect(() => {
    if (!open) return;
    const onKey = (e) => {
      if (e.key === "Escape") onClose();
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4"
      role="presentation"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-900/50 backdrop-blur-sm animate-fade-in" />

      {/* Panel */}
      <div
        ref={dialogRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-title"
        tabIndex={-1}
        className="relative w-full max-w-lg rounded-2xl bg-white shadow-xl border border-slate-200 animate-pop-in focus:outline-none"
      >
        <header className="flex items-center justify-between gap-3 px-5 py-4 border-b border-slate-200">
          <h2 id="modal-title" className="text-lg font-bold text-slate-900">
            {title}
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close dialog"
            className="inline-flex items-center justify-center w-8 h-8 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 transition"
          >
            ✕
          </button>
        </header>

        <div className="px-5 py-4 text-sm text-slate-700 max-h-[60vh] overflow-y-auto">
          {children}
        </div>

        {footer && (
          <footer className="px-5 py-3 border-t border-slate-200 flex justify-end gap-2">
            {footer}
          </footer>
        )}
      </div>
    </div>
  );
}