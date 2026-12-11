
import { Navigate, Route, Routes } from "react-router-dom";

import DashboardLayout from "./layouts/DashboardLayout";

import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Chat from "./pages/Chat";
import VoiceAssistant from "./pages/VoiceAssistant";
import ImageAnalysis from "./pages/ImageAnalysis";
import MLPrediction from "./pages/MLPrediction";
import History from "./pages/History";
import Profile from "./pages/Profile";
import Settings from "./pages/Settings";

import { useAuth } from "./context/AuthContext";

// Protect dashboard pages from unauthenticated access
function Protected({ children }) {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        Checking your secure session…
      </div>
    );
  }

  return user ? children : <Navigate to="/login" replace />;
}

export default function App() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="auth-loading">
        Loading MedAI…
      </div>
    );
  }

  return (
    <Routes>
      {/* Authentication pages */}
      <Route
        path="/login"
        element={user ? <Navigate to="/" replace /> : <Login />}
      />

      <Route
        path="/register"
        element={user ? <Navigate to="/" replace /> : <Register />}
      />

      {/* Protected dashboard */}
      <Route
        path="/"
        element={
          <Protected>
            <DashboardLayout />
          </Protected>
        }
      >
        <Route index element={<Dashboard />} />

        <Route path="chat" element={<Chat />} />

        <Route path="voice" element={<VoiceAssistant />} />

        <Route path="image-analysis" element={<ImageAnalysis />} />

        {/* Machine Learning Prediction */}
        <Route path="ml-prediction" element={<MLPrediction />} />

        <Route path="history" element={<History />} />

        <Route path="profile" element={<Profile />} />

        <Route path="settings" element={<Settings />} />
      </Route>

      {/* Redirect unknown routes */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
