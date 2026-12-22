import { ROUTE_PATHS } from "@/routes/routePaths";
import { useState } from "react";
import { NavLink, Outlet, useLocation, useNavigate } from "react-router-dom";
import {
  LayoutDashboard,
  ShoppingBag,
  Utensils,
  Tags,
  Menu,
  LogOut,
} from "lucide-react";
import { useAuthStore } from "@/store/auth.store";

const navigation = [
  { label: "Overview", path: ROUTE_PATHS.HOTEL_ADMIN, icon: LayoutDashboard },
  { label: "Orders", path: ROUTE_PATHS.HOTEL_ADMIN_ORDERS, icon: ShoppingBag },
  { label: "Meals", path: ROUTE_PATHS.HOTEL_ADMIN_MEALS, icon: Utensils },
  { label: "Categories", path: ROUTE_PATHS.HOTEL_ADMIN_CATEGORIES, icon: Tags },
];

export function HotelAdminLayout() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);
  const navigate = useNavigate();
  const location = useLocation();

  const pageTitle =
    navigation.find((item) =>
      item.path === ROUTE_PATHS.HOTEL_ADMIN
        ? location.pathname === item.path
        : location.pathname.startsWith(item.path),
    )?.label ?? "Hotel Management";

  function handleLogout() {
    logout();
    navigate(ROUTE_PATHS.LOGIN, { replace: true });
  }

  return (
    <div className="flex min-h-screen bg-[#FFFCF8]">
      {sidebarOpen && (
        <button
          type="button"
          aria-label="Close navigation"
          onClick={() => setSidebarOpen(false)}
          className="fixed inset-0 z-40 bg-black/40 md:hidden"
        />
      )}

      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col border-r border-orange-100 bg-white transition-transform md:sticky md:top-0 md:translate-x-0 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <div className="border-b border-orange-100 px-6 py-6">
          <h1 className="text-2xl font-bold text-orange-600">InnSaveur</h1>
          <p className="mt-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Hotel Management
          </p>
        </div>

        <nav className="flex-1 space-y-1 overflow-y-auto p-4">
          {navigation.map((item) => {
            const Icon = item.icon;
            return (
              <NavLink
                key={item.path}
                to={item.path}
                end={item.path === ROUTE_PATHS.HOTEL_ADMIN}
                onClick={() => setSidebarOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium ${
                    isActive
                      ? "bg-orange-500 text-white"
                      : "text-slate-600 hover:bg-orange-50 hover:text-orange-700"
                  }`
                }
              >
                <Icon size={19} />
                {item.label}
              </NavLink>
            );
          })}
        </nav>

        <div className="border-t border-orange-100 p-4">
          <p className="text-xs text-muted-foreground">InnSaveur Hotel Portal</p>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex min-h-16 items-center justify-between gap-3 border-b border-orange-100 bg-white/95 px-3 py-3 backdrop-blur sm:px-5 lg:px-8">
          <div className="flex min-w-0 items-center gap-3">
            <button
              type="button"
              aria-label="Open navigation"
              onClick={() => setSidebarOpen(true)}
              className="inline-flex size-10 items-center justify-center rounded-xl border border-orange-100 md:hidden"
            >
              <Menu size={20} />
            </button>
            <div>
              <p className="hidden text-xs text-slate-500 sm:block">
                InnSaveur Hotel Management
              </p>
              <h2 className="text-lg font-bold text-[#292522] sm:text-xl">
                {pageTitle}
              </h2>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <p className="text-sm font-semibold">{user?.fullName}</p>
              <p className="text-xs text-slate-500">Hotel Administrator</p>
            </div>
            <button
              type="button"
              onClick={handleLogout}
              className="inline-flex items-center gap-2 rounded-xl border border-orange-100 px-3 py-2 text-sm font-semibold hover:bg-orange-50"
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
