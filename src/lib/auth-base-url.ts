export function resolveAuthBaseUrl(): string {
  const explicit = process.env.NEXT_PUBLIC_AUTH_URL;

  if (explicit && explicit.trim()) {
    return explicit.trim().replace(/\/+$/, "");
  }

  const apiUrl = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

  return apiUrl.trim().replace(/\/+$/, "").replace(/\/api$/, "");
}
