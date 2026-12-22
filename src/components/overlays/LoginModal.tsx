import { ROUTE_PATHS } from "@/routes/routePaths";
import { Link } from "react-router-dom";

export function LoginModal({ open, onClose }: { open: boolean; onClose: () => void }) {
  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 grid place-items-center bg-black/40 p-4" onClick={onClose}>
      <div role="dialog" aria-modal="true" aria-label="Login required" onClick={(e) => e.stopPropagation()} className="w-full max-w-sm rounded-xl bg-white p-6">
        <div className="flex justify-between"><h2 className="text-lg font-bold">Welcome back</h2><button onClick={onClose} aria-label="Close">✕</button></div>
        <p className="my-3 text-sm text-muted-foreground">Log in to continue with your order.</p>
        <Link to={ROUTE_PATHS.LOGIN} onClick={onClose} className="block rounded-lg bg-orange-500 p-3 text-center text-white">Log in</Link>
      </div>
    </div>
  );
}
