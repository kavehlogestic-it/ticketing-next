import "server-only";

import { API_BASE_URL } from "@/constants/api-urls";
import { runRequestInterceptors, runResponseInterceptors } from "@/lib/api/interceptors";
import { ApiError, type ApiRequestConfig, type HttpMethod } from "@/lib/api/types";
import { getAccessToken } from "@/lib/auth/token-store";

const DEFAULT_TIMEOUT_MS = Number(process.env.API_TIMEOUT_MS ?? 15_000);
const DEFAULT_RETRIES = 1;
// For error responses that come without a message of their own.
const STATUS_MESSAGES: Record<number, string> = {
  401: "نشست شما منقضی شده است. لطفاً دوباره وارد شوید.",
  403: "شما به این بخش دسترسی ندارید.",
};
const RETRYABLE_STATUS = new Set([502, 503, 504]);

function buildUrl(path: string, params?: ApiRequestConfig["params"]) {
  const url = new URL(path.startsWith("/") ? path : `/${path}`, API_BASE_URL);
  if (params) {
    for (const [key, value] of Object.entries(params)) {
      if (value !== undefined && value !== null && value !== "") {
        url.searchParams.set(key, String(value));
      }
    }
  }
  return url.toString();
}

async function parseErrorBody(
  response: Response,
): Promise<{ message: string; code?: string; details?: unknown }> {
  const fallback =
    STATUS_MESSAGES[response.status] ?? `خطای سرور (${response.status}). لطفاً دوباره تلاش کنید.`;
  try {
    const json = JSON.parse(await response.text());
    return {
      message: json.message || fallback,
      code: json.code,
      details: json.errors || json.details,
    };
  } catch {
    return { message: fallback };
  }
}

async function request<T>(
  method: HttpMethod,
  path: string,
  config: ApiRequestConfig = {},
): Promise<T> {
  const { url: resolvedPath, config: resolvedConfig } = await runRequestInterceptors(
    path,
    config,
  );

  const {
    params,
    json,
    body,
    timeoutMs = DEFAULT_TIMEOUT_MS,
    // Repeating a write could create it twice: the first try may have succeeded.
    retries = method === "GET" ? DEFAULT_RETRIES : 0,
    skipAuth,
    token: explicitToken,
    ...init
  } = resolvedConfig;

  const url = buildUrl(resolvedPath, params);
  const headers = new Headers(init.headers);
  headers.set("Accept", "application/json");

  let reqBody: BodyInit | null | undefined = body;
  if (json !== undefined) {
    headers.set("Content-Type", "application/json");
    reqBody = JSON.stringify(json);
  }

  if (!skipAuth) {
    const token = explicitToken !== undefined ? explicitToken : await getAccessToken();
    if (token) headers.set("Authorization", `Bearer ${token}`);
  }

  let attempt = 0;
  let lastError: unknown;

  while (attempt <= retries) {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), timeoutMs);

    try {
      let response = await fetch(url, {
        ...init,
        method,
        headers,
        body: reqBody,
        signal: controller.signal,
        cache: init.cache ?? "no-store",
      });

      response = await runResponseInterceptors(response);

      if (!response.ok) {
        if (RETRYABLE_STATUS.has(response.status) && attempt < retries) {
          attempt += 1;
          await backoff(attempt);
          continue;
        }
        const errorInfo = await parseErrorBody(response);
        throw new ApiError({
          message: errorInfo.message,
          status: response.status,
          code: errorInfo.code,
          details: errorInfo.details,
        });
      }

      if (response.status === 204) return undefined as T;
      
      const responseText = await response.text();
      if (!responseText) return undefined as T;
      
      try {
        return JSON.parse(responseText) as T;
      } catch {
        return responseText as unknown as T;
      }
    } catch (error) {
      lastError = error;
      if (error instanceof ApiError) throw error;
      if (attempt >= retries) break;
      attempt += 1;
      await backoff(attempt);
    } finally {
      clearTimeout(timeout);
    }
  }

  throw new ApiError({
    message: "ارتباط با سرور برقرار نشد. لطفاً دوباره تلاش کنید.",
    status: 0,
    details: lastError instanceof Error ? lastError.message : undefined,
  });
}

function backoff(attempt: number) {
  const delay = Math.min(1000 * 2 ** attempt, 3000);
  return new Promise((resolve) => setTimeout(resolve, delay));
}

export const api = {
  get: <T>(path: string, config?: ApiRequestConfig) => request<T>("GET", path, config),
  post: <T>(path: string, json?: unknown, config?: ApiRequestConfig) =>
    request<T>("POST", path, { ...config, json }),
  postForm: <T>(path: string, formData: FormData, config?: ApiRequestConfig) =>
    request<T>("POST", path, { ...config, body: formData }),
  put: <T>(path: string, json?: unknown, config?: ApiRequestConfig) =>
    request<T>("PUT", path, { ...config, json }),
  patch: <T>(path: string, json?: unknown, config?: ApiRequestConfig) =>
    request<T>("PATCH", path, { ...config, json }),
  delete: <T>(path: string, config?: ApiRequestConfig) => request<T>("DELETE", path, config),
};
