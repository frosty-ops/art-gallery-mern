import { Routes, Route, Navigate } from "react-router-dom";
import { useAuth } from "./context/AuthContext";
import ProtectedRoute from "./components/ProtectedRoute";
import Login from "./pages/Login";
import Register from "./pages/Register";
import ArtistDashboard from "./pages/ArtistDashboard";
import GalleryDashboard from "./pages/GalleryDashboard";

function App() {
  const { user } = useAuth();

  return (
    <Routes>
      {/* The home page sends you to your dashboard, or to login */}
      <Route
        path="/"
        element={<Navigate to={user ? `/${user.role}` : "/login"} replace />}
      />

      <Route path="/login" element={<Login />} />
      <Route path="/register" element={<Register />} />

      <Route
        path="/artist"
        element={
          <ProtectedRoute role="artist">
            <ArtistDashboard />
          </ProtectedRoute>
        }
      />

      <Route
        path="/gallery"
        element={
          <ProtectedRoute role="gallery">
            <GalleryDashboard />
          </ProtectedRoute>
        }
      />

      {/* Any other address goes back home */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default App;