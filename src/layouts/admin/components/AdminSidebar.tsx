import { NavLink } from "react-router-dom";
import { ShoppingBag } from "lucide-react";

const navigation = [
  { label: "Orders", path: "/admin/orders", icon: ShoppingBag },
];

export function AdminSidebar({
  isOpen,
  onClose,
}: {
  isOpen: boolean;
  onClose: () => void;
}) {
  return (
    <>
      {isOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={onClose}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex min-h-screen w-64 shrink-0 flex-col border-r border-orange-100 bg-white transition-transform duration-300 md:sticky md:top-0 md:translate-x-0 ${
          isOpen ? "translate-x-0" : "-translate-x-full md:translate-x-0"
        }`}
      >
        <div className="border-b border-orange-100 px-6 py-6">
          <h1 className="text-2xl font-bold text-orange-600">InnSaveur</h1>

          <div className="mt-2 flex items-center justify-between">
            <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
              Platform Admin
            </p>

            <button
              type="button"
              aria-label="Close navigation"
              onClick={onClose}
              className="rounded-lg p-2 text-slate-600 hover:bg-orange-50 md:hidden"
            >
              ✕
            </button>
          </div>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {navigation.map((item) => {
            const Icon = item.icon;

            return (
              <NavLink
                key={item.path}
                to={item.path}
                onClick={onClose}
                end={item.path === "/admin"}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium transition-colors ${
                    isActive
                      ? "bg-orange-500 text-white shadow-sm"
                      : "text-slate-600 hover:bg-orange-50 hover:text-orange-700"
                  }`
                }
              >
                <Icon size={19} strokeWidth={2} />
                <span>{item.label}</span>
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-orange-100 p-4">
          <p className="text-xs text-muted-foreground">
            InnSaveur Platform Administration
          </p>
        </div>
      </aside>
    </>
  );
}
