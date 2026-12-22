import { ROUTE_PATHS } from "@/routes/routePaths";
import { Link } from "react-router-dom";
import { useCartStore } from "@/store/cart.store";
import { formatCurrency } from "@/utils/formatCurrency";

export function CartDrawer({ open, onClose }: { open: boolean; onClose: () => void }) {
  const items = useCartStore((state) => state.items);
  const getSubtotal = useCartStore((state) => state.getSubtotal);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/40" onClick={onClose}>
      <aside role="dialog" aria-modal="true" aria-label="Shopping cart" onClick={(e) => e.stopPropagation()} className="ml-auto flex h-full w-full max-w-md flex-col bg-white p-6">
        <div className="flex justify-between"><h2 className="text-xl font-bold">Your cart</h2><button onClick={onClose} aria-label="Close cart">✕</button></div>
        <div className="flex-1 py-5">{items.length === 0 ? <p>Your cart is empty.</p> : items.map((item) => <div key={item.id} className="flex justify-between border-b py-3"><span>{item.mealName} × {item.quantity}</span><span>{formatCurrency(item.unitPrice * item.quantity)}</span></div>)}</div>
        <div className="border-t pt-4"><p className="mb-3 font-semibold">Subtotal: {formatCurrency(getSubtotal())}</p><Link to={ROUTE_PATHS.CHECKOUT} onClick={onClose} className="block rounded-lg bg-orange-500 p-3 text-center text-white">Proceed to checkout</Link></div>
      </aside>
    </div>
  );
}
