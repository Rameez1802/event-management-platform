
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import api from "../services/api";

const AdminAuthContext = createContext(null);

export const AdminAuthProvider = ({ children }) => {
  const [admin, setAdmin] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check existing admin session
  const checkAdminAuth = async () => {
    try {
      const response = await api.get("/admin/auth/me");
      setAdmin(response.data.admin);
    } catch (error) {
      setAdmin(null);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAdminAuth();
  }, []);

  // Admin login
  const loginAdmin = async (credentials) => {
    const response = await api.post(
      "/admin/auth/login",
      credentials
    );

    setAdmin(response.data.admin);
    return response.data;
  };

  // Admin logout
  const logoutAdmin = async () => {
    try {
      await api.post("/admin/auth/logout");
    } finally {
      setAdmin(null);
    }
  };

  return (
    <AdminAuthContext.Provider
      value={{
        admin,
        loading,
        loginAdmin,
        logoutAdmin,
        checkAdminAuth
      }}
    >
      {children}
    </AdminAuthContext.Provider>
  );
};

export const useAdminAuth = () => {
  const context = useContext(AdminAuthContext);

  if (!context) {
    throw new Error(
      "useAdminAuth must be used inside AdminAuthProvider"
    );
  }

  return context;
};
