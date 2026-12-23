import axios from "axios";

export const API_URL = import.meta.env.VITE_API_URL || "http://localhost:8085/api/v1";
export const API_ORIGIN = API_URL.replace(/\/api\/v1\/?$/, "");
export const API_DOCS_URL = `${API_ORIGIN}/reference`;

export const apiClient = axios.create({
  baseURL: API_URL,
  headers: {
    "Content-Type": "application/json",
  },
  withCredentials: true,
});

// Attach JWT access token to every request
apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("sme_access_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

// Handle 401 token refresh / session expiration
apiClient.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;

    if (error.response?.status === 401 && !originalRequest?._retry) {
      originalRequest._retry = true;
      const refreshToken = localStorage.getItem("sme_refresh_token");

      if (refreshToken && !originalRequest?.url?.includes("/auth/refresh")) {
        try {
          const res = await axios.post(`${API_URL}/auth/refresh`, { refreshToken });
          const { accessToken, refreshToken: newRefresh } = res.data.data;
          localStorage.setItem("sme_access_token", accessToken);
          if (newRefresh) localStorage.setItem("sme_refresh_token", newRefresh);
          originalRequest.headers.Authorization = `Bearer ${accessToken}`;
          return apiClient(originalRequest);
        } catch {
          // Fall through to logout
        }
      }

      localStorage.removeItem("sme_access_token");
      localStorage.removeItem("sme_refresh_token");
      localStorage.removeItem("sme_user");
      const path = window.location.pathname;
      const isPublicRoute = path === "/" || path.includes("/signin") || path.includes("/signup");
      if (!isPublicRoute) {
        window.location.href = "/signin";
      }
    }

    return Promise.reject(error);
  }
);

export default apiClient;
