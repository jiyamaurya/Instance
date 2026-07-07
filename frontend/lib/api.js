/**
 * Single Axios instance for the whole frontend.
 *
 * Why one instance?
 *  - baseURL + credentials + interceptors live in one place.
 *  - On 401 we attempt a silent `/auth/refresh` once, then retry.
 */
import axios from "axios";

const API_URL =
  process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_URL,
  withCredentials: true,
  headers: { "Content-Type": "application/json" },
});

// Let the browser set Content-Type for FormData (so multer receives a real boundary)
api.interceptors.request.use((config) => {
  if (typeof FormData !== "undefined" && config.data instanceof FormData) {
    // eslint-disable-next-line no-param-reassign
    delete config.headers["Content-Type"];
  }
  return config;
});

// Refresh-on-401 logic
let refreshPromise = null;
api.interceptors.response.use(
  (r) => r,
  async (error) => {
    const original = error.config || {};
    if (
      error.response?.status === 401 &&
      !original._retry &&
      !original.url?.includes("/auth/") &&
      typeof window !== "undefined"
    ) {
      original._retry = true;
      try {
        refreshPromise = refreshPromise || axios.post(`${API_URL}/auth/refresh`, {}, { withCredentials: true });
        await refreshPromise;
        refreshPromise = null;
        return api(original);
      } catch (e) {
        refreshPromise = null;
      }
    }
    return Promise.reject(error);
  }
);

export default api;
