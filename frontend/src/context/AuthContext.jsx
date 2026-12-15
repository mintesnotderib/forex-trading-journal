
import {
  createContext,
  useContext,
  useEffect,
  useState,
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);

  const [token, setToken] = useState(
    () => localStorage.getItem("token")
  );

  const [loading, setLoading] = useState(true);

  // Restore the user's session
  useEffect(() => {
    const restoreSession = async () => {
      const savedToken = localStorage.getItem("token");

      if (!savedToken) {
        setLoading(false);
        return;
      }

      try {
        const response = await api.get("/auth/me");

        setUser(response.data.user);
        setToken(savedToken);
      } catch (error) {
        console.error("Session restore error:", error);

        localStorage.removeItem("token");
        setToken(null);
        setUser(null);
      } finally {
        setLoading(false);
      }
    };

    restoreSession();
  }, []);

  // Register
  const register = async (formData) => {
    const response = await api.post(
      "/auth/register",
      formData
    );

    const { token: newToken, user: newUser } = response.data;

    localStorage.setItem("token", newToken);
    setToken(newToken);
    setUser(newUser);

    return response.data;
  };

  // Login
  const login = async (credentials) => {
    const response = await api.post(
      "/auth/login",
      credentials
    );

    const { token: newToken, user: newUser } = response.data;

    localStorage.setItem("token", newToken);
    setToken(newToken);
    setUser(newUser);

    return response.data;
  };

  // Update user information globally
  const updateUser = (updatedUser) => {
    setUser((previousUser) => ({
      ...previousUser,
      ...updatedUser,
    }));
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("token");
    setToken(null);
    setUser(null);
  };

  // Share authentication functions
  const value = {
    user,
    token,
    loading,
    register,
    login,
    logout,
    updateUser,
  };

  return (
    <AuthContext.Provider value={value}>
      {children}
    </AuthContext.Provider>
  );
};

// Custom authentication hook
export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside an AuthProvider"
    );
  }

  return context;
};

export default AuthProvider;
