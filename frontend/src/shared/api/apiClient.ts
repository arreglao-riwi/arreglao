const configuredBaseUrl = import.meta.env.VITE_API_BASE_URL;

if (!configuredBaseUrl) {
  throw new Error("Falta configurar VITE_API_BASE_URL en frontend/.env");
}

const baseUrl = configuredBaseUrl.replace(/\/+$/, "");

type ApiRequestOptions = {
  headers?: HeadersInit;
};

export class ApiError extends Error {
  readonly status: number;
  readonly body: unknown;

  constructor(message: string, status: number, body: unknown) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.body = body;
  }
}

// T indica el formato de respuesta que esperamos en cada llamada.
async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const normalizedPath = path.replace(/^\/+/, "");
  const headers = new Headers(options.headers);

  // JSON necesita este encabezado. FormData lo configura el navegador.
  if (options.body && !(options.body instanceof FormData) && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }

  const response = await fetch(`${baseUrl}/${normalizedPath}`, {
    ...options,
    headers,
    // Permite que el navegador envíe la cookie HttpOnly de sesión.
    credentials: "include",
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const contentType = response.headers.get("content-type") ?? "";
  // Algunas respuestas son JSON y otras no tienen contenido.
  const body = contentType.includes("application/json")
    ? await response.json()
    : await response.text();

  if (!response.ok) {
    throw new ApiError("La solicitud al servidor falló.", response.status, body);
  }

  return body as T;
}

export const apiClient = {
  get<T>(path: string, options: ApiRequestOptions = {}) {
    return request<T>(path, { ...options, method: "GET" });
  },

  post<T>(
    path: string,
    body: unknown,
    options: ApiRequestOptions = {},
  ) {
    const isFormData = body instanceof FormData;

    return request<T>(path, {
      ...options,
      method: "POST",
      body: isFormData ? body : JSON.stringify(body),
    });
  },
};
