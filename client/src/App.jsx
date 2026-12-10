
import {
  BrowserRouter,
  Routes,
  Route,
  Navigate
} from "react-router-dom";

import { AuthProvider } from "./context/AuthContext";
import { AdminAuthProvider } from "./context/AdminAuthContext";

import ProtectedRoute from "./components/ProtectedRoute";
import DashboardLayout from "./components/DashboardLayout";

import Login from "./pages/auth/Login";
import Register from "./pages/auth/Register";

import Dashboard from "./pages/dashboard/Dashboard";
import CreateEvent from "./pages/dashboard/CreateEvent";
import Events from "./pages/dashboard/Events";
import EditEvent from "./pages/dashboard/EditEvent";
import LandingPageBuilder from "./pages/dashboard/LandingPageBuilder";
import Participants from "./pages/dashboard/Participants";
import Settings from "./pages/dashboard/Settings";
import RegistrationFormBuilder from "./pages/dashboard/RegistrationFormBuilder";
import TicketManager from "./pages/dashboard/TicketManager";
import PublicEventPage from "./pages/PublicEventPage";


import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import AdminProtectedRoute from "./components/AdminProtectedRoute";
import AdminLayout from "./components/AdminLayout";
import Organizations from "./pages/admin/Organizations";
import EventsModeration from "./pages/admin/EventsModeration";



import { Toaster } from "react-hot-toast";

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AdminAuthProvider>

          <Toaster position="top-right" />

          <Routes>

            {/* Public routes */}
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Protected routes */}
            <Route element={<ProtectedRoute />}>
              <Route element={<DashboardLayout />}>

                <Route
                  path="/dashboard"
                  element={<Dashboard />}
                />

                <Route
                  path="/events"
                  element={<Events />}
                />

                <Route
                  path="/events/create"
                  element={<CreateEvent />}
                />

                <Route
                  path="/events/edit/:id"
                  element={<EditEvent />}
                />

                <Route
                  path="/events/:id/registration-form"
                  element={<RegistrationFormBuilder />}
                />

                <Route
                  path="/events/:id/tickets"
                  element={<TicketManager />}
                />

                <Route
                  path="participants"
                  element={<Participants />}
                />

                <Route
                  path="/settings"
                  element={<Settings />}
                />

              </Route>
            </Route>

            <Route
              path="/"
              element={<Navigate to="/dashboard" replace />}
            />

            <Route
              path="*"
              element={<Navigate to="/dashboard" replace />}
            />

            <Route
              path="/events/:id/landing-page"
              element={<LandingPageBuilder />}
            />

            <Route
              path="/events/:slug"
              element={<PublicEventPage />}
            />

            <Route
              path="/admin/login"
              element={<AdminLogin />}
            />

            <Route element={<AdminProtectedRoute />}>
              <Route element={<AdminLayout />}>
                <Route
                  path="/admin/dashboard"
                  element={<AdminDashboard />}
                />

                <Route
                  path="/admin/organizations"
                  element={<Organizations />}
                />

                <Route
                  path="/admin/events"
                  element={<EventsModeration />}
                />
              </Route>

            </Route>


          </Routes>

        </AdminAuthProvider>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;
