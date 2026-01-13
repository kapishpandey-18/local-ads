const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api";
const TOKEN_KEY = "kridaiAdsToken";

let authToken = localStorage.getItem(TOKEN_KEY) || "";

export function setAuthToken(token: string) {
  authToken = token;
  localStorage.setItem(TOKEN_KEY, token);
}

export function clearAuthToken() {
  authToken = "";
  localStorage.removeItem(TOKEN_KEY);
}

export function getAuthToken() {
  return authToken;
}

type RequestOptions = RequestInit & { skipAuth?: boolean };

async function request<T>(path: string, options: RequestOptions = {}): Promise<T> {
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (!options.skipAuth && authToken) {
    headers.Authorization = `Bearer ${authToken}`;
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...options,
    headers,
  });

  if (!response.ok) {
    const message = await response.text();
    throw new Error(message || "API request failed");
  }

  if (response.status === 204) {
    return {} as T;
  }

  return response.json() as Promise<T>;
}

export const apiClient = {
  request,
  get: <T>(path: string, options?: RequestOptions) => request<T>(path, { ...options, method: "GET" }),
  post: <T>(path: string, body?: unknown, options?: RequestOptions) =>
    request<T>(path, {
      ...options,
      method: options?.method ?? "POST",
      body: body ? JSON.stringify(body) : undefined,
    }),
};
