import { ROUTE_PATHS } from "@/routes/routePaths";
import { Link } from "react-router-dom";
import { ShoppingCart, UserRound } from "lucide-react";
import { Logo } from "@/components/common/Logo";
import { MainNavigation } from "./MainNavigation";

export function SiteHeader() {
  return (
    <header className="sticky top-0 z-40 border-b bg-white/95 backdrop-blur">
      <div className="container-app mx-auto flex min-h-16 items-center justify-between gap-4">
        <Logo />
        <MainNavigation />
        <div className="flex items-center gap-4">
          <Link to={ROUTE_PATHS.CART} aria-label="Cart"><ShoppingCart className="size-5" /></Link>
          <Link to={ROUTE_PATHS.PROFILE} aria-label="Profile"><UserRound className="size-5" /></Link>
        </div>
      </div>
    </header>
  );
}
