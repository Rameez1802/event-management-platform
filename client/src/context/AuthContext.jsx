
import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [organization, setOrganization] = useState(null);
  const [loading, setLoading] = useState(true);

  // Check existing session
  const checkAuth = async () => {
    try {
      const response = await api.get("/auth/me");

      setOrganization(response.data.organization);

    } catch (error) {
      setOrganization(null);

    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkAuth();
  }, []);

  // Register
  const register = async (formData) => {
    const response = await api.post(
      "/auth/register",
      formData
    );

    setOrganization(response.data.organization);

    return response.data;
  };

  // Login
  const login = async (credentials) => {
    const response = await api.post(
      "/auth/login",
      credentials
    );

    setOrganization(response.data.organization);

    return response.data;
  };

  // Logout
  const logout = async () => {
    try {
      await api.post("/auth/logout");
    } finally {
      setOrganization(null);
    }
  };

  return (
    <AuthContext.Provider
      value={{
        organization,
        loading,
        register,
        login,
        logout,
        checkAuth
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider"
    );
  }

  return context;
};
