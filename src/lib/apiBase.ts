/** Base URL for API requests (no trailing slash). Empty string uses same-origin (Vite dev proxy: `/api` → backend). */
export function getApiBaseUrl(): string {
  const raw = (import.meta as ImportMeta & { env: { VITE_API_URL?: string } }).env
    .VITE_API_URL;
  return (raw ?? "").replace(/\/$/, "");
}
