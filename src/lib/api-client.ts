import axios from "axios";
import { ENV } from "@/config/environment";
import { useAuthStore } from "@/store/auth.store";

export const apiClient = axios.create({
  baseURL: ENV.API_URL,
  timeout: 15000,
  headers: {
    "Content-Type": "application/json",
    Accept: "application/json",
  },
});

apiClient.interceptors.request.use((config) => {
  const token = localStorage.getItem("innsaveur-access-token");

  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }

  return config;
});

apiClient.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      const url = error.config?.url ?? "";

      const isAuthEntry =
        url.includes("/users/login") ||
        url.includes("/users/register");

      if (!isAuthEntry) {
        useAuthStore.getState().logout();
      }
    }

    if (error.response) {
      console.error(
        "API Error:",
        error.response.status,
        error.response.data,
      );
    } else if (error.request) {
      console.error("No response received from the server.");
    } else {
      console.error("Request error:", error.message);
    }

    return Promise.reject(error);
  },
);
