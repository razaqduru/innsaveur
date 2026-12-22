export function FilterDrawer({ open, onClose, children }: {
  open: boolean;
  onClose: () => void;
  children: React.ReactNode;
}) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40" onClick={onClose}>
      <aside role="dialog" aria-modal="true" aria-label="Filters" onClick={(e) => e.stopPropagation()} className="ml-auto h-full w-full max-w-sm overflow-y-auto bg-white p-6">
        <div className="mb-5 flex justify-between"><h2 className="text-xl font-bold">Filters</h2><button onClick={onClose} aria-label="Close filters">✕</button></div>
        {children}
      </aside>
    </div>
  );
}
