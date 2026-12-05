import {
  createContext,
  useContext,
  useEffect,
  useState
} from "react";

import api from "../services/api";

const AuthContext = createContext(null);

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(null);
  const [token, setToken] = useState(
    () => localStorage.getItem("moregains_token")
  );
  const [loading, setLoading] = useState(true);

  // Attach authentication token to API requests
  useEffect(() => {
    const interceptor = api.interceptors.request.use(
      (config) => {
        const savedToken = localStorage.getItem("moregains_token");

        if (savedToken) {
          config.headers.Authorization = `Bearer ${savedToken}`;
        }

        return config;
      }
    );

    return () => {
      api.interceptors.request.eject(interceptor);
    };
  }, []);

  // Fetch currently authenticated user
  const fetchUser = async () => {
    try {
      const response = await api.get("/api/auth/me");

      setUser(response.data.user || response.data);
      return response.data.user || response.data;
    } catch (error) {
      logout();
      return null;
    }
  };

  // Restore authentication after page refresh
  useEffect(() => {
    const initializeAuth = async () => {
      if (!token) {
        setLoading(false);
        return;
      }

      await fetchUser();
      setLoading(false);
    };

    initializeAuth();
  }, []);

  // Login
  const login = async (credentials) => {
    const response = await api.post(
      "/api/auth/login",
      credentials
    );

    const receivedToken = response.data.token;

    if (!receivedToken) {
      throw new Error("Authentication token was not returned.");
    }

    localStorage.setItem("moregains_token", receivedToken);
    setToken(receivedToken);

    const loggedInUser =
      response.data.user || response.data;

    setUser(loggedInUser);

    return loggedInUser;
  };

  // Register
  const register = async (userData) => {
    const response = await api.post(
      "/api/auth/register",
      userData
    );

    return response.data;
  };

  // Logout
  const logout = () => {
    localStorage.removeItem("moregains_token");

    setToken(null);
    setUser(null);
  };

  const value = {
    user,
    token,
    loading,
    isAuthenticated: Boolean(user && token),
    login,
    register,
    logout,
    fetchUser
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
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
};

export default AuthContext;
