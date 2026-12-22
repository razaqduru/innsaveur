/**
 * Normalizes request headers before an API request.
 */
export function prepareRequestHeaders(
  headers: Record<string, string> = {}
): Record<string, string> {
  return {
    Accept: "application/json",
    ...headers,
  };
}
