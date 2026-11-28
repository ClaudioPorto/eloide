export type ApiContext = {
  accessToken?: string;
  tenantId?: string;
};

export class ApiError extends Error {
  constructor(
    message: string,
    readonly status: number,
  ) {
    super(message);
  }
}

function apiUrl() {
  if (process.env.NEXT_PUBLIC_API_URL) {
    return process.env.NEXT_PUBLIC_API_URL.replace(/\/$/, "");
  }
  if (typeof window !== "undefined") {
    return `${window.location.protocol}//${window.location.hostname}:3001`;
  }
  return "http://localhost:3001";
}

export async function apiRequest<T>(
  path: string,
  init: RequestInit = {},
  context?: ApiContext,
): Promise<T> {
  const response = await fetch(`${apiUrl()}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...(context?.accessToken ? { Authorization: `Bearer ${context.accessToken}` } : {}),
      ...(context?.tenantId ? { "X-Tenant-Id": context.tenantId } : {}),
      ...init.headers,
    },
  });
  const body = await response.json().catch(() => ({}));
  if (!response.ok) {
    throw new ApiError(
      body.message ?? "Não foi possível concluir a operação.",
      response.status,
    );
  }
  return body as T;
}
