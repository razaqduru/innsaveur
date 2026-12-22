import { Navigate, Outlet, useLocation } from "react-router-dom";
import { ROUTE_PATHS } from "./routePaths";
import { useAuthStore } from "@/store/auth.store";

export function ProtectedRoute() {
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);
  const location = useLocation();

  if (isLoading) {
    return <div className="p-8 text-center">Loading account...</div>;
  }

  if (!isAuthenticated) {
    return (
      <Navigate
        to={ROUTE_PATHS.LOGIN}
        state={{ from: location }}
        replace
      />
    );
  }

  return <Outlet />;
}
