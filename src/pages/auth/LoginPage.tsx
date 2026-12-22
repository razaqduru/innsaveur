import { useState, type FormEvent } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";
import { authService } from "@/services/auth/auth.service";
import { getApiErrorMessage } from "@/lib/api-error";
import { ROUTE_PATHS } from "@/routes/routePaths";


export function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const setAuth = useAuthStore((state) => state.setAuth);
  const logout = useAuthStore((state) => state.logout);

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleLogin(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const tokens = await authService.login({
        email: email.trim().toLowerCase(),
        password,
      });

      if (!tokens.access_token) {
        throw new Error("The server did not return an access token.");
      }

      // Save token before requesting the authenticated profile.
      const profile = await (async () => {
        localStorage.setItem("innsaveur-access-token", tokens.access_token);
        return authService.getCurrentUser();
      })();

      setAuth(profile, tokens.access_token);

      const requestedPath = location.state?.from?.pathname;

      const defaultDestination =
        profile.role === "hotel_admin"
          ? ROUTE_PATHS.HOTEL_ADMIN
          : ROUTE_PATHS.PROFILE;

      const isHotelAdminPath =
        typeof requestedPath === "string" &&
        (requestedPath === ROUTE_PATHS.HOTEL_ADMIN ||
          requestedPath.startsWith(`${ROUTE_PATHS.HOTEL_ADMIN}/`));

      const allowedRequestedPath =
        profile.role === "hotel_admin"
          ? isHotelAdminPath ? requestedPath : null
          : requestedPath &&
              !requestedPath.startsWith(ROUTE_PATHS.HOTEL_ADMIN) &&
              !requestedPath.startsWith("/admin")
            ? requestedPath
            : null;

      navigate(allowedRequestedPath ?? defaultDestination, {
        replace: true,
      });
    } catch (err) {
      logout();
      setError(getApiErrorMessage(err, "Login failed. Please try again."));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="container-app mx-auto flex min-h-[75vh] items-center justify-center py-12">
      <div className="w-full max-w-md rounded-2xl border bg-card p-6 shadow-sm sm:p-8">
        <div className="mb-7 text-center">
          <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
            Welcome back
          </p>
          <h1 className="mt-2 text-3xl font-bold">Sign in</h1>
          <p className="mt-2 text-sm text-muted-foreground">
            Sign in to manage your InnSaveur account.
          </p>
        </div>

        <form onSubmit={handleLogin} className="space-y-5">
          <div>
            <label htmlFor="email" className="mb-2 block text-sm font-medium">
              Email address
            </label>
            <input
              id="email"
              type="email"
              autoComplete="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="w-full rounded-xl border bg-background px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              placeholder="Enter your email"
              required
            />
          </div>

          <div>
            <label htmlFor="password" className="mb-2 block text-sm font-medium">
              Password
            </label>
            <input
              id="password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="w-full rounded-xl border bg-background px-4 py-3 outline-none focus:border-orange-500 focus:ring-2 focus:ring-orange-100"
              placeholder="Enter your password"
              required
            />
          </div>

          {error && (
            <p role="alert" className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={isSubmitting}
            className="w-full rounded-xl bg-orange-500 px-5 py-3 font-semibold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-muted-foreground">
          New to InnSaveur?{" "}
          <Link to={ROUTE_PATHS.REGISTER} className="font-semibold text-orange-600 hover:underline">
            Create an account
          </Link>
        </p>
      </div>
    </section>
  );
}
