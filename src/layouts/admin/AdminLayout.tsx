import { useState } from "react";
import { Outlet, useLocation, useNavigate } from "react-router-dom";
import { Menu, LogOut } from "lucide-react";
import { useAuthStore } from "@/store/auth.store";
import { AdminSidebar } from "./components/AdminSidebar";

const pageTitles: Record<string, string> = {
  "/admin/orders": "Orders",
};

export function AdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();

  const pageTitle =
    pageTitles[location.pathname] ??
    (location.pathname.startsWith("/admin/orders/")
      ? "Order Details"
      : "Administration");

  function handleLogout() {
    logout();
    navigate("/login", { replace: true });
  }

  return (
    <div className="flex min-h-screen bg-[#FFFCF8]">
      <AdminSidebar
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-orange-100 bg-white/95 px-3 py-3 backdrop-blur sm:px-5 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              aria-expanded={sidebarOpen}
              onClick={() => setSidebarOpen(true)}
              className="inline-flex size-10 shrink-0 items-center justify-center rounded-xl border border-orange-100 text-slate-700 hover:bg-orange-50 md:hidden"
            >
              <Menu size={20} />
            </button>

            <div className="min-w-0">
              <p className="hidden text-xs text-slate-500 sm:block">
                InnSaveur Platform Administration
              </p>
              <h2 className="truncate text-lg font-bold text-[#292522] sm:text-xl">
                {pageTitle}
              </h2>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2 sm:gap-4">
            <div className="hidden text-right sm:block">
              <p className="max-w-48 truncate text-sm font-semibold text-slate-800">
                {user?.fullName || "Administrator"}
              </p>
              <p className="text-xs text-slate-500">
                Platform Administrator
              </p>
            </div>

            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-orange-100 px-3 py-2 text-sm font-semibold text-slate-700 transition hover:bg-orange-50 hover:text-orange-700"
            >
              <LogOut size={16} />
              <span className="hidden sm:inline">Sign out</span>
            </button>
          </div>
        </header>

        <main className="w-full min-w-0 flex-1 p-3 sm:p-5 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
}
