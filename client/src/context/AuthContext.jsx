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

  const logout = () => {
    localStorage.removeItem("moregains_token");
    setToken(null);
    setUser(null);
  };

  const fetchUser = async () => {
    try {
      const response = await api.get("/api/auth/me");

      const currentUser =
        response.data.user || response.data;

      setUser(currentUser);

      return currentUser;
    } catch (error) {
      logout();
      return null;
    }
  };

  useEffect(() => {
    const handleUnauthorized = () => {
      logout();
    };

    window.addEventListener(
      "moregains:unauthorized",
      handleUnauthorized
    );

    return () => {
      window.removeEventListener(
        "moregains:unauthorized",
        handleUnauthorized
      );
    };
  }, []);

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

  const login = async (credentials) => {
    const response = await api.post(
      "/api/auth/login",
      credentials
    );

    const receivedToken = response.data.token;

    if (!receivedToken) {
      throw new Error(
        "Authentication token was not returned."
      );
    }

    localStorage.setItem(
      "moregains_token",
      receivedToken
    );

    setToken(receivedToken);
    setUser(response.data.user);

    return response.data.user;
  };

  const register = async (userData) => {
    const response = await api.post(
      "/api/auth/register",
      userData
    );

    const receivedToken = response.data.token;

    if (!receivedToken) {
      throw new Error(
        "Authentication token was not returned."
      );
    }

    localStorage.setItem(
      "moregains_token",
      receivedToken
    );

    setToken(receivedToken);
    setUser(response.data.user);

    return response.data.user;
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

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error(
      "useAuth must be used inside AuthProvider."
    );
  }

  return context;
};

export default useAuth;
