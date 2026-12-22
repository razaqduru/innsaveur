import { ROUTE_PATHS } from "@/routes/routePaths";
import { NavLink } from "react-router-dom";

const links = [
  { label: "Home", to: ROUTE_PATHS.HOME },
  { label: "Explore Hotels", to: ROUTE_PATHS.EXPLORE },
];

export function MainNavigation() {
  return (
    <nav className="hidden items-center gap-6 md:flex">
      {links.map((link) => (
        <NavLink key={link.to} to={link.to}
          className={({ isActive }) =>
            isActive ? "font-semibold text-orange-600" : "text-sm hover:text-orange-600"
          }>
          {link.label}
        </NavLink>
      ))}
    </nav>
  );
}
