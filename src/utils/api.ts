/**
 * Base URL of the MoodMate API (AI chat + health check).
 * - Empty (default): same origin, e.g. when served by server.ts on Cloud Run / Render / Docker,
 *   or by the Vercel functions in /api.
 * - Set VITE_API_BASE_URL at build time when the web app is hosted separately
 *   (e.g. Firebase Hosting) and the API lives elsewhere.
 */
const RAW_BASE = (import.meta.env.VITE_API_BASE_URL as string | undefined)?.trim() ?? '';
export const API_BASE = RAW_BASE.replace(/\/+$/, '');

export function apiUrl(path: string): string {
  return `${API_BASE}${path.startsWith('/') ? path : `/${path}`}`;
}
