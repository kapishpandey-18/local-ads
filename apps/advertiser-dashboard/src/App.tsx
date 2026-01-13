import { Navigate, Route, Routes } from "react-router-dom";
import ProtectedRoute from "@kridai/ui/components/ProtectedRoute";
import LoginPage from "./pages/Login";
import RegisterPage from "./pages/Register";
import AdvertiserLayout from "./layouts/AdvertiserLayout";
import AdvertiserOverview from "./pages/AdvertiserOverview";
import AdvertiserCampaigns from "./pages/AdvertiserCampaigns";
import AdvertiserCreatives from "./pages/AdvertiserCreatives";
import AdvertiserCreate from "./pages/AdvertiserCreate";

const App = () => {
  return (
    <Routes>
      {/* Public Routes */}
      <Route path="/login" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Protected Advertiser Routes */}
      <Route element={<ProtectedRoute roles={["advertiser", "admin"]} />}>
        <Route path="/advertiser" element={<AdvertiserLayout />}>
          <Route index element={<AdvertiserOverview />} />
          <Route path="campaigns" element={<AdvertiserCampaigns />} />
          <Route path="creatives" element={<AdvertiserCreatives />} />
          <Route path="create" element={<AdvertiserCreate />} />
        </Route>
      </Route>

      {/* Redirects */}
      <Route path="/" element={<Navigate to="/advertiser" replace />} />
      <Route path="*" element={<Navigate to="/login" replace />} />
    </Routes>
  );
};

export default App;
