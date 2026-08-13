import { apiRequest } from "@/lib/api-client";

export const authApi = {
  login: (email: string, password: string) =>
    apiRequest<{ user: unknown; token: string }>("/api/admin/login", {
      method: "POST",
      body: JSON.stringify({ email, password }),
    }),
  register: (username: string, email: string, password: string) =>
    apiRequest("/api/admin/register", {
      method: "POST",
      body: JSON.stringify({ username, email, password }),
    }),
};
