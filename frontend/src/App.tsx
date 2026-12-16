import type { ReactNode } from "react";
import { Navigate, Route, Routes } from "react-router-dom";
import { useAuth } from "./features/auth/context/AuthContext";
import { LandingPage } from "./features/landing/pages/LandingPage";
import { LoginPage } from "./features/auth/pages/LoginPage";
import { SignUpPage } from "./features/auth/pages/SignUpPage";
import { ProfessionalProfilePage } from "./features/professional-profile/pages/ProfessionalProfilePage";
import { MyProfilePage } from "./features/auth/pages/MyProfilePage";

function RequireUser({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <p className="p-8 text-center text-ink-muted">Comprobando sesión…</p>;
  }

  if (!user) return <Navigate to="/login" replace />;

  return children;
}

function RequireProfessional({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <p className="p-8 text-center text-ink-muted">Comprobando sesión…</p>;
  }

  if (!user) return <Navigate to="/login" replace />;
  if (user.role !== "PROFESSIONAL") return <Navigate to="/" replace />;

  return children;
}

function RequireGuest({ children }: { children: ReactNode }) {
  const { user, isLoading } = useAuth();

  if (isLoading) {
    return <p className="p-8 text-center text-ink-muted">Comprobando sesión…</p>;
  }

  if (user) {
    return <Navigate to={user.role === "PROFESSIONAL" ? "/perfil-profesional" : "/"} replace />;
  }

  return children;
}

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/registro" element={<RequireGuest><SignUpPage /></RequireGuest>} />
      <Route path="/login" element={<RequireGuest><LoginPage /></RequireGuest>} />
      <Route
        path="/mi-perfil"
        element={
          <RequireUser>
            <MyProfilePage />
          </RequireUser>
        }
      />
      <Route
        path="/perfil-profesional"
        element={
          <RequireProfessional>
            <ProfessionalProfilePage />
          </RequireProfessional>
        }
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;
