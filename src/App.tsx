import { ProtectedRoute } from "@/components/auth/protected-route";
import AppLayout from "@/components/layout/app-layout";
import ProfilePage from "@/pages/main/profile";
import { Error404Page } from "@/pages/main/pages";
import { AuthLayout, SignInPage, SignUpPage } from "@/pages/others/auth";
import AdminPage from "@/pages/sme/AdminPage";
import BookingsPage from "@/pages/sme/BookingsPage";
import CoachesPage from "@/pages/sme/CoachesPage";
import DashboardPage from "@/pages/sme/DashboardPage";
import EventsPage from "@/pages/sme/EventsPage";
import LandingPage from "@/pages/sme/LandingPage";
import MarketplacePage from "@/pages/sme/MarketplacePage";
import PaymentsPage from "@/pages/sme/PaymentsPage";
import VenuesPage from "@/pages/sme/VenuesPage";
import "flatpickr/dist/flatpickr.css";
import { Route, Routes } from "react-router";

export default function App() {
  return (
    <Routes>
      {/* Public Homepage */}
      <Route path="/" element={<LandingPage />} />

      {/* Protected Dashboard Layout */}
      <Route
        element={
          <ProtectedRoute>
            <AppLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/venues" element={<VenuesPage />} />
        <Route path="/bookings" element={<BookingsPage />} />
        <Route path="/coaches" element={<CoachesPage />} />
        <Route path="/events" element={<EventsPage />} />
        <Route path="/marketplace" element={<MarketplacePage />} />
        <Route path="/payments" element={<PaymentsPage />} />
        <Route path="/profile" element={<ProfilePage />} />
        <Route
          path="/admin"
          element={
            <ProtectedRoute action="manage" subject="Admin">
              <AdminPage />
            </ProtectedRoute>
          }
        />
      </Route>

      {/* Auth Layout */}
      <Route element={<AuthLayout />}>
        <Route path="/signin" element={<SignInPage />} />
        <Route path="/signup" element={<SignUpPage />} />
      </Route>

      {/* Fallback */}
      <Route path="/error-404" element={<Error404Page />} />
      <Route path="*" element={<Error404Page />} />
    </Routes>
  );
}
