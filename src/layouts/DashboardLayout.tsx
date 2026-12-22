import { Outlet, NavLink } from "react-router-dom";

const links = [
  { label: "Overview", to: "/dashboard" },
  { label: "Hotels", to: "/dashboard/hotels" },
  { label: "Orders", to: "/dashboard/orders" },
  { label: "Settings", to: "/dashboard/settings" },
];

export function DashboardLayout() {
  return (
    <div className="min-h-screen bg-orange-50/40 md:flex">
      <aside className="hidden w-64 shrink-0 border-r bg-white p-5 md:block">
        <h2 className="mb-8 text-xl font-bold text-orange-600">InnSaveur</h2>
        <nav className="space-y-2">
          {links.map((link) => (
            <NavLink key={link.to} to={link.to}
              className={({ isActive }) =>
                `block rounded-lg px-3 py-2 text-sm ${
                  isActive ? "bg-orange-100 font-semibold text-orange-700" : "hover:bg-orange-50"
                }`
              }>
              {link.label}
            </NavLink>
          ))}
        </nav>
      </aside>
      <main className="min-w-0 flex-1 p-4 md:p-8">
        <Outlet />
      </main>
    </div>
  );
}
