import { ApiError, apiClient } from "../../../shared/api/apiClient";

type CsrfResponse = {
  csrfToken: string;
};

type AuthMessageResponse = {
  message: string;
};

export type UserRole = "CLIENT" | "PROFESSIONAL" | "ADMIN";

export type AuthenticatedUser = {
  user_id: string;
  role: UserRole;
};

export type RegisterPayload = {
  fullName: string;
  email: string;
  password: string;
  phone: string;
  city: string;
  address?: string;
  role: "CLIENT" | "PROFESSIONAL";
};

export type LoginPayload = {
  email: string;
  password: string;
};

// Registro y login necesitan primero el token CSRF que exige el backend.
async function getCsrfToken(): Promise<string> {
  const { csrfToken } = await apiClient.get<CsrfResponse>("auth/csrf");
  return csrfToken;
}

export const authApi = {
  async register(payload: RegisterPayload) {
    // El backend pide este encabezado para aceptar el registro.
    const csrfToken = await getCsrfToken();

    return apiClient.post<AuthMessageResponse>("auth/register", payload, {
      headers: { "X-CSRF-Token": csrfToken },
    });
  },

  async login(payload: LoginPayload) {
    // El inicio de sesión también debe enviar un token CSRF.
    const csrfToken = await getCsrfToken();

    return apiClient.post<AuthMessageResponse>("auth/login", payload, {
      headers: { "X-CSRF-Token": csrfToken },
    });
  },

  async logout() {
    const csrfToken = await getCsrfToken();

    return apiClient.post<void>("auth/logout", {}, {
      headers: { "X-CSRF-Token": csrfToken },
    });
  },

  async getCurrentUser(): Promise<AuthenticatedUser> {
    // El navegador envía la cookie HttpOnly automáticamente.
    const response = await apiClient.get<unknown>("auth/me");

    if (
      typeof response !== "object" ||
      response === null ||
      !("user_id" in response) ||
      typeof response.user_id !== "string" ||
      !("role" in response) ||
      !["CLIENT", "PROFESSIONAL", "ADMIN"].includes(String(response.role))
    ) {
      throw new TypeError("La respuesta de sesión no tiene el formato esperado.");
    }

    return response as AuthenticatedUser;
  },
};

export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const message = readServerMessage(error.body);

    if (message === "Email or password is incorrect") {
      return "El correo o la contraseña son incorrectos.";
    }
    if (message === "An account with this email already exists") {
      return "Ya existe una cuenta con este correo electrónico.";
    }
    if (message === "A valid CSRF token is required") {
      return "No fue posible validar la solicitud. Actualiza la página e inténtalo de nuevo.";
    }
    if (message === "Internal server error") {
      return "El servidor no pudo completar el registro. Inténtalo de nuevo en unos minutos.";
    }
    if (message) return message;
  }

  if (error instanceof TypeError) {
    return "No fue posible conectar con el servidor. Intenta de nuevo en unos momentos.";
  }

  return "Ocurrió un error. Revisa tus datos e inténtalo de nuevo.";
}

// Nest puede responder con un mensaje o con una lista de errores de validación.
function readServerMessage(body: unknown): string | undefined {
  if (typeof body !== "object" || body === null || !("message" in body)) {
    return undefined;
  }

  const message = body.message;
  if (typeof message === "string") return message;
  if (!Array.isArray(message)) return undefined;

  const messages: string[] = [];
  for (const item of message) {
    if (typeof item === "string") {
      messages.push(item);
      continue;
    }

    if (
      typeof item === "object" &&
      item !== null &&
      "message" in item &&
      typeof item.message === "string"
    ) {
      messages.push(item.message);
    }
  }

  return messages.length > 0 ? messages.join(" ") : undefined;
}
