import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"
import AppShell from "./components/layout/AppShell"
import Login from "./pages/Login"

const isAuthenticated = () => {
  return localStorage.getItem("sb_access_token") !== null
}

function ProtectedRoute({ children }) {
  return isAuthenticated() ? children : <Navigate to="/login" replace />
}

export default function App() {
  return (
    <BrowserRouter>
      <Routes>
        <Route path="/login" element={<Login />} />
        <Route
          path="/*"
          element={
            <ProtectedRoute>
              <AppShell />
            </ProtectedRoute>
          }
        />
      </Routes>
    </BrowserRouter>
  )
}