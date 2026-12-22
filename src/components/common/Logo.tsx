import { ROUTE_PATHS } from "@/routes/routePaths";
import { Link } from "react-router-dom";

export function Logo() {
  return (
    <Link to={ROUTE_PATHS.HOME} className="inline-flex items-center gap-2 font-bold text-xl text-orange-600">
      <span className="grid size-9 place-items-center rounded-xl bg-orange-500 text-white">I</span>
      InnSaveur
    </Link>
  );
}
