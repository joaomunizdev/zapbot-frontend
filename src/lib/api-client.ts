export const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export type ApiRequestOptions = {
  method?: "GET" | "POST" | "PUT" | "DELETE" | "PATCH";
  body?: unknown;
  headers?: HeadersInit;
  token?: string | null;
  tokenType?: string;
  query?: Record<string, string | number | boolean | null | undefined>;
};

let unauthorizedHandler: (() => void) | null = null;

export function setUnauthorizedHandler(handler: (() => void) | null) {
  unauthorizedHandler = handler;
}

export class ApiError extends Error {
  status: number;
  payload: unknown;

  constructor(message: string, status: number, payload: unknown) {
    super(message);
    this.status = status;
    this.payload = payload;
  }
}

export async function apiRequest<T>(path: string, options: ApiRequestOptions = {}): Promise<T> {
  const url = new URL(path, API_BASE_URL);

  if (options.query) {
    Object.entries(options.query).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") return;
      url.searchParams.set(key, String(value));
    });
  }

  const headers = new Headers(options.headers ?? {});
  headers.set("Accept", "application/json");

  if (options.token) {
    headers.set("Authorization", `${options.tokenType ?? "Bearer"} ${options.token}`);
  }

  let body: BodyInit | undefined;

  if (options.body instanceof URLSearchParams || options.body instanceof FormData) {
    body = options.body;
  } else if (options.body !== undefined) {
    headers.set("Content-Type", "application/json");
    body = JSON.stringify(options.body);
  }

  const response = await fetch(String(url), {
    method: options.method ?? "GET",
    headers,
    body,
    cache: "no-store"
  });

  const text = await response.text();
  const data = text ? JSON.parse(text) : null;

  if (!response.ok) {
    if (response.status === 401 && typeof window !== "undefined" && unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw new ApiError(data?.message ?? "Erro ao comunicar com o servidor", response.status, data);
  }

  return data as T;
}
