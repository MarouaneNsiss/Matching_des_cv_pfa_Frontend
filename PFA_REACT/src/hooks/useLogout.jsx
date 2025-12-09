// src/hooks/useLogout.js
import { useNavigate } from "react-router-dom";
import useAuth from "./useAuth";

const useLogout = () => {
  const navigate = useNavigate();
  const { setAuth } = useAuth();

  const logout = () => {
    // Nettoyer le contexte
    setAuth(null);

    // Supprimer les tokens du stockage local (si utilisés)
    localStorage.removeItem("accessToken");

    // Rediriger vers la page de login
    navigate("/login");
  };

  return logout;
};

export default useLogout;
