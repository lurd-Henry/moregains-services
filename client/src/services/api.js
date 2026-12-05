import axios from "axios";

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    "https://moregains-api.onrender.com",

  headers: {
    "Content-Type": "application/json",
  },

  timeout: 30000,
});

// Automatically attach authentication token
api.interceptors.request.use(
  (config) => {
    const token = localStorage.getItem("moregains_token");

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }

    return config;
  },
  (error) => Promise.reject(error)
);

// Handle expired or invalid authentication sessions
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status;
    const hasAuthHeader = Boolean(
      error.config?.headers?.Authorization
    );

    if (status === 401 && hasAuthHeader) {
      localStorage.removeItem("moregains_token");

      window.dispatchEvent(
        new Event("moregains:unauthorized")
      );
    }

    return Promise.reject(error);
  }
);

export default api;
