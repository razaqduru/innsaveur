import axios from "axios";

interface ApiValidationError {
  msg?: string;
}

interface ApiErrorResponse {
  detail?: string | ApiValidationError[];
}

export function getApiErrorMessage(
  error: unknown,
  fallback = "Something went wrong. Please try again.",
): string {
  if (axios.isAxiosError<ApiErrorResponse>(error)) {
    const detail = error.response?.data?.detail;

    if (typeof detail === "string" && detail.trim()) {
      return detail;
    }

    if (Array.isArray(detail)) {
      const messages = detail
        .map((item) => item.msg)
        .filter((message): message is string => Boolean(message));

      if (messages.length > 0) return messages.join(". ");
    }

    if (!error.response) {
      return "Unable to connect to the server. Check your connection and try again.";
    }

    return fallback;
  }

  return error instanceof Error ? error.message : fallback;
}
