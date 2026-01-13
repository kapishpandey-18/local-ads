import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "@kridai/ui/components/ProtectedRoute";
import LoginPage from "./pages/Login";
import RegisterPage from "./pages/Register";
import PublisherLayout from "./layouts/PublisherLayout";
import PublisherOverview from "./pages/PublisherOverview";
import PublisherPlacements from "./pages/PublisherPlacements";
import PublisherIntegrate from "./pages/PublisherIntegrate";
import PublisherCreate from "./pages/PublisherCreate";

const App = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected Publisher Routes */}
      <Route element={<ProtectedRoute roles={["publisher", "admin"]} />}>
        <Route path="/publisher" element={<PublisherLayout />}>
          <Route index element={<PublisherOverview />} />
          <Route path="placements" element={<PublisherPlacements />} />
          <Route path="integrate" element={<PublisherIntegrate />} />
          <Route path="create" element={<PublisherCreate />} />
        </Route>
      </Route>

      {/* Redirects */}
      <Route path="/" element={<Navigate to="/publisher" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default App;
