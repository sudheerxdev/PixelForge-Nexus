const Modal = ({ open, title, onClose, children }) => {
  if (!open) {
    return null;
  }

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4">
      <div className="w-full max-w-lg rounded-2xl border border-border bg-panel p-6 shadow-card">
        <div className="mb-4 flex items-center justify-between">
          <h3 className="font-heading text-xl text-text">{title}</h3>
          <button
            type="button"
            className="rounded-lg border border-border px-3 py-1 text-sm text-muted hover:bg-surface"
            onClick={onClose}
          >
            Close
          </button>
        </div>
        {children}
      </div>
    </div>
  );
};

export default Modal;
