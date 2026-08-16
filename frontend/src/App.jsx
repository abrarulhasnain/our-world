import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import AppLayout from "./components/layout/AppLayout";
import ProtectedRoute from "./components/common/ProtectedRoute";
import LoginPage from "./pages/auth/LoginPage";
import ProfileSetupPage from "./pages/auth/ProfileSetupPage";
import DashboardPage from "./pages/dashboard/DashboardPage";
import PlaceholderPage from "./pages/PlaceholderPage";
import Spinner from "./components/common/Spinner";

function AppRoutes() {
  const { user, profile, loading } = useAuth();

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  return (
    <Routes>
      {/* Public */}
      <Route
        path="/login"
        element={
          user ? <Navigate to={profile ? "/dashboard" : "/setup"} replace /> : <LoginPage />
        }
      />

      {/* Profile setup */}
      <Route
        path="/setup"
        element={
          !user ? (
            <Navigate to="/login" replace />
          ) : profile ? (
            <Navigate to="/dashboard" replace />
          ) : (
            <ProfileSetupPage />
          )
        }
      />

      {/* Protected app routes */}
      <Route
        element={
          !user ? (
            <Navigate to="/login" replace />
          ) : !profile ? (
            <Navigate to="/setup" replace />
          ) : (
            <AppLayout />
          )
        }
      >
        <Route path="/dashboard" element={<DashboardPage />} />
        <Route path="/love" element={<PlaceholderPage />} />
        <Route path="/memories" element={<PlaceholderPage />} />
        <Route path="/us" element={<PlaceholderPage />} />
        <Route path="/future" element={<PlaceholderPage />} />
        <Route path="/treats" element={<PlaceholderPage />} />
        <Route path="/calendar" element={<PlaceholderPage />} />
        <Route path="/know-me" element={<PlaceholderPage />} />
        <Route path="/dictionary" element={<PlaceholderPage />} />
        <Route path="/fun" element={<PlaceholderPage />} />
        <Route path="/our-story" element={<PlaceholderPage />} />
        <Route path="/time-capsules" element={<PlaceholderPage />} />
        <Route path="/ai" element={<PlaceholderPage />} />
        <Route path="/my-space" element={<PlaceholderPage />} />
      </Route>

      {/* Root and catch-all */}
      <Route
        path="/"
        element={
          !user ? (
            <Navigate to="/login" replace />
          ) : !profile ? (
            <Navigate to="/setup" replace />
          ) : (
            <Navigate to="/dashboard" replace />
          )
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </BrowserRouter>
  );
}
