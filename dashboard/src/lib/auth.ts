import { api } from "./api";

const TOKEN_KEY = "ig-token";

export function isLoggedIn(): boolean {
  try {
    return !!sessionStorage.getItem(TOKEN_KEY);
  } catch {
    return false;
  }
}

export function clearToken() {
  try {
    sessionStorage.removeItem(TOKEN_KEY);
  } catch {
    /* ignore */
  }
}

export async function login(password: string): Promise<void> {
  const res = await api<{ access_token: string }>("/api/auth/login", {
    method: "POST",
    body: JSON.stringify({ password }),
  });
  sessionStorage.setItem(TOKEN_KEY, res.access_token);
}

export function logout() {
  clearToken();
}
