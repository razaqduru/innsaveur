/**
 * Moves keyboard focus to a supplied element.
 */
export function focusElement(
  element: HTMLElement | null
): void {
  element?.focus();
}

/**
 * Returns focus to the previous element when possible.
 */
export function restoreFocus(
  element: HTMLElement | null
): void {
  if (element && document.contains(element)) {
    element.focus();
  }
}
