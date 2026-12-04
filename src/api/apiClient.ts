import axios from 'axios';

const configuredApiUrl = process.env.EXPO_PUBLIC_API_URL?.trim();

export const API_URL = (
  configuredApiUrl || 'https://api-ecommerce-5aby.onrender.com'
).replace(/\/+$/, '');

export const apiClient = axios.create({ baseURL: API_URL });

type UnauthorizedHandler = () => Promise<void>;

let unauthorizedHandler: UnauthorizedHandler | null = null;
let pendingLogout: Promise<void> | null = null;

export function registerUnauthorizedHandler(handler: UnauthorizedHandler): () => void {
  unauthorizedHandler = handler;

  return () => {
    if (unauthorizedHandler === handler) {
      unauthorizedHandler = null;
    }
  };
}

apiClient.interceptors.response.use(
  (response) => response,
  async (error: unknown) => {
    if (axios.isAxiosError(error) && error.response?.status === 401) {
      const requestPath = error.config?.url?.split(/[?#]/)[0].replace(/\/+$/, '');
      const isLoginRequest = requestPath === 'auth/login' || requestPath?.endsWith('/auth/login');
      const handler = unauthorizedHandler;

      if (!isLoginRequest && handler) {
        if (!pendingLogout) {
          pendingLogout = Promise.resolve()
            .then(handler)
            .finally(() => { pendingLogout = null; });
        }

        try {
          await pendingLogout;
        } catch {
          console.error('[Auth] Failed to remove saved session.');
        }
      }
    }

    return Promise.reject(error);
  },
);

export function getAuthorizationHeader(token: string): string {
  const normalizedToken = token
    .trim()
    .replace(/^(?:Bearer(?:\s+|$))+/i, '')
    .trim();

  if (!normalizedToken) {
    throw new Error('A valid session token is required.');
  }

  return `Bearer ${normalizedToken}`;
}

export function getApiErrorMessage(
  error: unknown,
  fallbackMessage: string,
): string {
  if (!axios.isAxiosError(error)) {
    return error instanceof Error && error.message ? error.message : fallbackMessage;
  }

  const responseData: unknown = error.response?.data;

  if (typeof responseData === 'string' && responseData.trim()) {
    return responseData;
  }

  if (responseData && typeof responseData === 'object') {
    const data = responseData as Record<string, unknown>;
    const serverMessage = data.message ?? data.Message ?? data.error ?? data.detail;

    if (typeof serverMessage === 'string' && serverMessage.trim()) {
      return serverMessage;
    }
  }

  return error.message || fallbackMessage;
}

export function logApiError(operation: string, error: unknown): void {
  console.error(`[${operation}] Request failed.`, {
    status: axios.isAxiosError(error) ? error.response?.status ?? null : null,
    code: axios.isAxiosError(error) ? error.code ?? null : null,
  });
}
