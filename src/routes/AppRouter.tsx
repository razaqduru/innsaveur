import { BrowserRouter, Route, Routes } from "react-router-dom";
import { ROUTE_PATHS } from "./routePaths";
import { ProtectedRoute } from "./ProtectedRoute";
import { GuestRoute } from "./GuestRoute";
import { HotelAdminRoute } from "./HotelAdminRoute";

import { HotelAdminLayout } from "@/layouts/HotelAdminLayout";


import { HotelAdminOverviewPage } from "@/pages/hotel-admin/HotelAdminOverviewPage";
import { HotelAdminOrdersPage } from "@/pages/hotel-admin/HotelAdminOrdersPage";
import { HotelAdminCategoriesPage } from "@/pages/hotel-admin/HotelAdminCategoriesPage";
import { HotelAdminMealsPage } from "@/pages/hotel-admin/HotelAdminMealsPage";

import { MainLayout } from "@/layouts/MainLayout";
import { HomePage } from "@/pages/home/HomePage";
import { ExploreHotelsPage } from "@/pages/hotels/ExploreHotelsPage";
import { HotelDetailsPage } from "@/pages/hotels/HotelDetailsPage";
import { HotelMenuPage } from "@/pages/hotels/HotelMenuPage";
import { MealDetailsPage } from "@/pages/meals/MealDetailsPage";
import { CartPage } from "@/pages/cart/CartPage";
import { CheckoutPage } from "@/pages/checkout/CheckoutPage";
import { MyOrdersPage } from "@/pages/orders/MyOrdersPage";
import { OrderDetailsPage } from "@/pages/orders/OrderDetailsPage";
import { ProfilePage } from "@/pages/profile/ProfilePage";
import { LoginPage } from "@/pages/auth/LoginPage";
import { RegisterPage } from "@/pages/auth/RegisterPage";
import { NotFoundPage } from "@/pages/errors/NotFoundPage";

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        <Route element={<HotelAdminRoute />}>
          <Route element={<HotelAdminLayout />}>
            <Route path={ROUTE_PATHS.HOTEL_ADMIN} element={<HotelAdminOverviewPage />} />
            <Route path={ROUTE_PATHS.HOTEL_ADMIN_ORDERS} element={<HotelAdminOrdersPage />} />
            <Route path={ROUTE_PATHS.HOTEL_ADMIN_MEALS} element={<HotelAdminMealsPage />} />
            <Route path={ROUTE_PATHS.HOTEL_ADMIN_CATEGORIES} element={<HotelAdminCategoriesPage />} />
          </Route>
        </Route>

        <Route element={<MainLayout />}>
          <Route path={ROUTE_PATHS.HOME} element={<HomePage />} />
          <Route path={ROUTE_PATHS.EXPLORE} element={<ExploreHotelsPage />} />
          <Route path={ROUTE_PATHS.HOTEL_DETAILS} element={<HotelDetailsPage />} />
          <Route path={ROUTE_PATHS.HOTEL_MENU} element={<HotelMenuPage />} />
          <Route path={ROUTE_PATHS.MEAL_DETAILS} element={<MealDetailsPage />} />
          <Route path={ROUTE_PATHS.CART} element={<CartPage />} />
          <Route path={ROUTE_PATHS.CHECKOUT} element={<CheckoutPage />} />

          <Route element={<ProtectedRoute />}>
            <Route path={ROUTE_PATHS.ORDERS} element={<MyOrdersPage />} />
            <Route path={ROUTE_PATHS.ORDER_DETAILS} element={<OrderDetailsPage />} />
            <Route path={ROUTE_PATHS.PROFILE} element={<ProfilePage />} />
          </Route>

          <Route path={ROUTE_PATHS.NOT_FOUND} element={<NotFoundPage />} />
        </Route>

        <Route element={<GuestRoute />}>
          <Route path={ROUTE_PATHS.LOGIN} element={<LoginPage />} />
          <Route path={ROUTE_PATHS.REGISTER} element={<RegisterPage />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
