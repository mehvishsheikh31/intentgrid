import { useEffect } from "react";
import { Navigate, Outlet, useLocation, useNavigate } from "react-router-dom";
import { isLoggedIn } from "@/lib/auth";

/** Protects all owner pages: no token means redirect to /login; a 401 later does the same. */
export default function RequireAuth() {
  const location = useLocation();
  const navigate = useNavigate();

  useEffect(() => {
    const onUnauthorized = () => navigate("/login", { replace: true, state: { expired: true } });
    window.addEventListener("ig-unauthorized", onUnauthorized);
    return () => window.removeEventListener("ig-unauthorized", onUnauthorized);
  }, [navigate]);

  if (!isLoggedIn()) return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  return <Outlet />;
}
