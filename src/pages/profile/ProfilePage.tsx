import { ROUTE_PATHS } from "@/routes/routePaths";
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuthStore } from "@/store/auth.store";
import { useFavouriteStore } from "@/store/favourite.store";
import { useMealStore } from "@/store";
import { formatCurrency } from "@/utils/formatCurrency";
import { MealImage } from "@/components/common/MealImage";
import { useOrders } from "@/hooks/queries/useOrders";

export function ProfilePage() {
  const navigate = useNavigate();
  const user = useAuthStore((state) => state.user);
  const logout = useAuthStore((state) => state.logout);

  const mealIds = useFavouriteStore((state) => state.mealIds);
  const removeFavourite = useFavouriteStore((state) => state.removeFavourite);
  const { data: orders = [] } = useOrders(user?.id);
  const orderCount = orders.length;
  const meals = useMealStore((state) => state.meals);

  const [isLogoutDialogOpen, setIsLogoutDialogOpen] = useState(false);

  const favouriteMeals = meals.filter((meal) =>
    mealIds.includes(meal.id)
  );

  function confirmLogout() {
    logout();
    navigate(ROUTE_PATHS.LOGIN, { replace: true });
  }


  return (
    <section className="container-app mx-auto py-10">
      <div className="mb-8">
        <p className="text-sm font-semibold uppercase tracking-wider text-orange-600">
          Your account
        </p>
        <h1 className="mt-2 text-3xl font-bold">My Profile</h1>
        <p className="mt-2 text-muted-foreground">
          Manage your personal information, orders and favourite meals.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[300px_1fr]">
        <aside className="space-y-5">
          <div className="rounded-2xl border bg-card p-6 text-center">
            <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-orange-100 text-3xl font-bold text-orange-600">
              {user?.fullName?.charAt(0).toUpperCase() ?? "G"}
            </div>

            <h2 className="mt-4 text-xl font-bold">
              {user?.fullName ?? "Guest User"}
            </h2>

            <p className="mt-1 break-all text-sm text-muted-foreground">
              {user?.email ?? "Not signed in"}
            </p>

            <span className="mt-4 inline-flex rounded-full bg-orange-100 px-3 py-1 text-xs font-semibold text-orange-700">
              {user ? "Customer account" : "Guest account"}
            </span>

            {!user && (
              <div className="mt-5 grid gap-2">
                <Link
                  to={ROUTE_PATHS.LOGIN}
                  className="rounded-xl bg-orange-500 px-4 py-3 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  Sign in
                </Link>
                <Link
                  to={ROUTE_PATHS.REGISTER}
                  className="rounded-xl border px-4 py-3 text-sm font-semibold hover:bg-muted"
                >
                  Create account
                </Link>
              </div>
            )}

            {user && (
              <button
                onClick={() => setIsLogoutDialogOpen(true)}
                className="mt-5 w-full rounded-xl border border-red-200 px-4 py-3 text-sm font-semibold text-red-600 hover:bg-red-50"
              >
                Sign out
              </button>
            )}
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <h3 className="font-bold">Account overview</h3>
            <div className="mt-4 space-y-4">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Orders</span>
                <span className="font-semibold">{orderCount}</span>
              </div>
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Favourites</span>
                <span className="font-semibold">{mealIds.length}</span>
              </div>
            </div>
          </div>
        </aside>

        <div className="space-y-6">
          <div className="rounded-2xl border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Personal information</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Your basic contact and account details.
                </p>
              </div>

            </div>

            {!user ? (
              <div className="mt-6 rounded-xl bg-muted/50 p-5 text-sm text-muted-foreground">
                Sign in to manage your personal information.
              </div>
            ) : (
              <div className="mt-6 grid gap-5 sm:grid-cols-2">
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Full name
                  </p>
                  <p className="mt-2 font-semibold">{user.fullName}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Email address
                  </p>
                  <p className="mt-2 break-all font-semibold">{user.email}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Phone number
                  </p>
                  <p className="mt-2 font-semibold">{user.phoneNumber || "Not provided"}</p>
                </div>
                <div>
                  <p className="text-xs font-medium uppercase tracking-wide text-muted-foreground">
                    Account type
                  </p>
                  <p className="mt-2 font-semibold">Customer</p>
                </div>
              </div>
            )}
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <Link
              to={ROUTE_PATHS.ORDERS}
              className="rounded-2xl border bg-card p-5 transition hover:border-orange-400"
            >
              <div className="text-2xl">📦</div>
              <h3 className="mt-3 font-bold">My Orders</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                View and track your orders.
              </p>
              <p className="mt-3 text-sm font-semibold text-orange-600">
                View orders →
              </p>
            </Link>

            <Link
              to={ROUTE_PATHS.EXPLORE}
              className="rounded-2xl border bg-card p-5 transition hover:border-orange-400"
            >
              <div className="text-2xl">🏨</div>
              <h3 className="mt-3 font-bold">Explore Hotels</h3>
              <p className="mt-1 text-sm text-muted-foreground">
                Discover hotels and their menus.
              </p>
              <p className="mt-3 text-sm font-semibold text-orange-600">
                Explore now →
              </p>
            </Link>
          </div>

          <div className="rounded-2xl border bg-card p-5 sm:p-6">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <h2 className="text-xl font-bold">Favourite Meals</h2>
                <p className="mt-1 text-sm text-muted-foreground">
                  Meals you have saved for later.
                </p>
              </div>
              <span className="rounded-full bg-orange-100 px-3 py-1 text-sm font-semibold text-orange-700">
                {favouriteMeals.length} saved
              </span>
            </div>

            {favouriteMeals.length === 0 ? (
              <div className="py-12 text-center">
                <div className="text-4xl">♡</div>
                <h3 className="mt-3 font-semibold">No favourites yet</h3>
                <p className="mt-1 text-sm text-muted-foreground">
                  Save meals you like and they will appear here.
                </p>
                <Link
                  to={ROUTE_PATHS.EXPLORE}
                  className="mt-5 inline-flex rounded-xl bg-orange-500 px-5 py-3 text-sm font-semibold text-white hover:bg-orange-600"
                >
                  Explore meals
                </Link>
              </div>
            ) : (
              <div className="mt-5 grid gap-4 sm:grid-cols-2">
                {favouriteMeals.map((meal) => (
                  <div key={meal.id} className="overflow-hidden rounded-xl border">
                    <Link to={`/hotels/${meal.hotelId}/meals/${meal.id}`}>
                      <MealImage
                        src={meal.imageUrl}
                        imageStorageId={meal.imageStorageId}
                        alt={meal.name}
                        className="h-40 w-full object-cover"
                      />
                    </Link>
                    <div className="p-4">
                      <p className="text-xs text-muted-foreground">
                        {meal.hotelName}
                      </p>
                      <Link
                        to={`/hotels/${meal.hotelId}/meals/${meal.id}`}
                        className="mt-1 block font-semibold hover:text-orange-600"
                      >
                        {meal.name}
                      </Link>
                      <div className="mt-3 flex items-center justify-between gap-2">
                        <span className="text-sm font-bold">
                          {formatCurrency(meal.discountedPrice ?? meal.price)}
                        </span>
                        <button
                          type="button"
                          onClick={() => removeFavourite(meal.id)}
                          className="text-xs font-semibold text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div className="rounded-2xl border bg-card p-5">
            <h2 className="font-bold">Account settings</h2>
            <p className="mt-2 text-sm text-muted-foreground">
              Password management, saved addresses and notification preferences
              are not available yet.
            </p>
          </div>
        </div>
      </div>

      {isLogoutDialogOpen && (
        <div
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4"
          role="presentation"
          onMouseDown={(event) => {
            if (event.target === event.currentTarget) {
              setIsLogoutDialogOpen(false);
            }
          }}
        >
          <div
            role="alertdialog"
            aria-modal="true"
            aria-labelledby="logout-title"
            aria-describedby="logout-description"
            className="w-full max-w-sm rounded-2xl border bg-card p-6 shadow-xl"
          >
            <h2 id="logout-title" className="text-xl font-bold">
              Sign out?
            </h2>
            <p id="logout-description" className="mt-2 text-sm text-muted-foreground">
              Are you sure you want to sign out of your InnSaveur account?
            </p>

            <div className="mt-6 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsLogoutDialogOpen(false)}
                className="rounded-xl border px-4 py-2.5 text-sm font-semibold hover:bg-muted"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={confirmLogout}
                className="rounded-xl bg-red-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-red-700"
              >
                Yes, sign out
              </button>
            </div>
          </div>
        </div>
      )}




    </section>
  );
}
