const API_URL = import.meta.env.VITE_API_URL;

export const ENV = {
  API_URL: API_URL || "http://127.0.0.1:8000",

  IS_DEVELOPMENT: import.meta.env.DEV,

  IS_PRODUCTION: import.meta.env.PROD,
} as const;
