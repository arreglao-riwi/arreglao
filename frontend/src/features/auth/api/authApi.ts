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

async function postWithCsrf<T>(path: string, body: unknown): Promise<T> {
  const { csrfToken } = await apiClient.get<CsrfResponse>("auth/csrf");

  return apiClient.post<T>(path, body, {
    headers: { "X-CSRF-Token": csrfToken },
  });
}

export const authApi = {
  register(payload: RegisterPayload) {
    return postWithCsrf<AuthMessageResponse>("auth/register", payload);
  },

  login(payload: LoginPayload) {
    return postWithCsrf<AuthMessageResponse>("auth/login", payload);
  },

  getCurrentUser() {
    return apiClient.get<AuthenticatedUser>("auth/me");
  },
};

export function getAuthErrorMessage(error: unknown): string {
  if (error instanceof ApiError && typeof error.body === "object" && error.body !== null) {
    const { message } = error.body as { message?: unknown };

    if (typeof message === "string") {
      if (message === "Email or password is incorrect") {
        return "El correo o la contraseña son incorrectos.";
      }
      if (message === "An account with this email already exists") {
        return "Ya existe una cuenta con este correo electrónico.";
      }
      if (message.includes("CSRF")) {
        return "No fue posible validar la solicitud. Actualiza la página e inténtalo de nuevo.";
      }
      return message;
    }
    if (Array.isArray(message)) {
      const messages = message
        .map((item) => {
          if (typeof item !== "object" || item === null || !("message" in item)) {
            return undefined;
          }
          return typeof item.message === "string" ? item.message : undefined;
        })
        .filter((item): item is string => Boolean(item));

      if (messages.length > 0) return messages.join(" ");
    }
  }

  if (error instanceof TypeError) {
    return "No fue posible conectar con el servidor. Intenta de nuevo en unos momentos.";
  }

  return "Ocurrió un error. Revisa tus datos e inténtalo de nuevo.";
}
