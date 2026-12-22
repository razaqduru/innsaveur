import { ROUTE_PATHS } from "@/routes/routePaths";
import { NavLink } from "react-router-dom";
import { Home, Hotel, ShoppingCart, ClipboardList, UserRound } from "lucide-react";

const links = [
  { label: "Home", to: ROUTE_PATHS.HOME, icon: Home },
  { label: "Explore", to: ROUTE_PATHS.EXPLORE, icon: Hotel },
  { label: "Cart", to: ROUTE_PATHS.CART, icon: ShoppingCart },
  { label: "Orders", to: ROUTE_PATHS.ORDERS, icon: ClipboardList },
  { label: "Profile", to: ROUTE_PATHS.PROFILE, icon: UserRound },
];

export function MobileNavigation() {
  return (
    <nav className="fixed bottom-0 left-0 z-40 flex w-full justify-around border-t border-orange-100 bg-white px-2 py-2 md:hidden">
      {links.map(({ label, to, icon: Icon }) => (
        <NavLink
          key={to}
          to={to}
          className={({ isActive }) =>
            `flex flex-col items-center gap-1 px-2 py-1 text-xs ${
              isActive ? "font-semibold text-orange-600" : "text-stone-500"
            }`
          }
        >
          <Icon className="size-5" />
          <span>{label}</span>
        </NavLink>
      ))}
    </nav>
  );
}
