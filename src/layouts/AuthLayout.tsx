import { ROUTE_PATHS } from "@/routes/routePaths";
import { Outlet, Link } from "react-router-dom";
import { Logo } from "@/components/common/Logo";

export function AuthLayout() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center bg-orange-50 px-4 py-8">
      <div className="mb-8"><Logo /></div>
      <div className="w-full max-w-md rounded-2xl border bg-white p-6 shadow-sm sm:p-8">
        <Outlet />
      </div>
      <Link to={ROUTE_PATHS.HOME} className="mt-6 text-sm text-muted-foreground hover:text-orange-600">
        Back to home
      </Link>
    </main>
  );
}
