const ADMIN_DATA_START_AT = new Date(
  "2026-12-17T17:24:33+03:00"
).getTime();

export function isAfterAdminDataStart(value: string): boolean {
  const timestamp = new Date(value).getTime();

  return Number.isFinite(timestamp) && timestamp >= ADMIN_DATA_START_AT;
}
