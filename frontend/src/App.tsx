import { Navigate, Route, Routes } from "react-router-dom";
import { LandingPage } from "./features/landing/pages/LandingPage";
import { LoginPage } from "./features/auth/pages/LoginPage";
import { SignUpPage } from "./features/auth/pages/SignUpPage";
import { ProfessionalProfilePage } from "./features/professional-profile/pages/ProfessionalProfilePage";

function App() {
  return (
    <Routes>
      <Route path="/" element={<LandingPage />} />
      <Route path="/registro" element={<SignUpPage />} />
      <Route path="/login" element={<LoginPage />} />
      <Route
        path="/perfil-profesional"
        element={<ProfessionalProfilePage />}
      />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;