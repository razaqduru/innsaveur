import { Navigate, Outlet } from "react-router-dom";
import { ROUTE_PATHS } from "./routePaths";
import { useAuthStore } from "@/store/auth.store";

export function GuestRoute() {
  const user = useAuthStore((state) => state.user);
  const isAuthenticated = useAuthStore((state) => state.isAuthenticated);
  const isLoading = useAuthStore((state) => state.isLoading);

  if (isLoading) {
    return <div className="p-8 text-center">Loading account...</div>;
  }

  if (isAuthenticated) {
    const destination =
      user?.role === "hotel_admin"
        ? ROUTE_PATHS.HOTEL_ADMIN
        : ROUTE_PATHS.PROFILE;

    return <Navigate to={destination} replace />;
  }

  return <Outlet />;
}
