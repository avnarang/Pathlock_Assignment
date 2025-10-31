// import { Navigate } from "react-router-dom";
// import { useAuth } from "../auth/AuthContext";

// export default function ProtectedRoute({ children }: { children: JSX.Element }) {
//   const { userName } = useAuth();
//   return userName ? children : <Navigate to="/login" replace />;
// }
// src/routes/ProtectedRoute.tsx
import { Navigate, useLocation } from "react-router-dom";
import { useAuth } from "../auth/AuthContext";

export default function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { isAuthenticated, loading } = useAuth();
  const location = useLocation();

  if (loading) {
    // prevent redirect flicker while we rehydrate auth
    return <div className="muted">Loading…</div>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <>{children}</>;
}
