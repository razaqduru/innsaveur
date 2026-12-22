import { ROUTE_PATHS } from "@/routes/routePaths";
import { Link } from "react-router-dom";

export function SiteFooter() {
  return (
    <footer className="mt-16 border-t bg-white">
      <div className="container-app mx-auto grid gap-6 py-8 sm:grid-cols-2">
        <div>
          <h2 className="text-xl font-bold text-orange-600">InnSaveur</h2>
          <p className="mt-2 text-sm text-muted-foreground">Discover hotels and enjoy great meals.</p>
        </div>
        <div className="flex flex-wrap gap-5 text-sm">
          <Link to={ROUTE_PATHS.HOME}>Home</Link>
          <Link to={ROUTE_PATHS.EXPLORE}>Explore hotels</Link>
          <Link to={ROUTE_PATHS.ORDERS}>My orders</Link>
          <Link to={ROUTE_PATHS.PROFILE}>Profile</Link>
        </div>
      </div>
      <p className="border-t py-4 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} InnSaveur. All rights reserved.
      </p>
    </footer>
  );
}
