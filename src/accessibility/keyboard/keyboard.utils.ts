/**
 * Checks whether a keyboard event represents the Escape key.
 */
export function isEscapeKey(
  event: KeyboardEvent
): boolean {
  return event.key === "Escape";
}

/**
 * Checks whether a keyboard event represents the Enter key.
 */
export function isEnterKey(
  event: KeyboardEvent
): boolean {
  return event.key === "Enter";
}

/**
 * Checks whether a keyboard event represents Space.
 */
export function isSpaceKey(
  event: KeyboardEvent
): boolean {
  return event.key === " ";
}
