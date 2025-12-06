import { apiRequest } from "@/lib/api-client";
import type { TokenResponse } from "@/lib/types";

export type LoginPayload = {
  username: string;
  password: string;
  scope?: string;
};

export async function login(payload: LoginPayload) {
  const body = new URLSearchParams();
  body.append("username", payload.username);
  body.append("password", payload.password);
  body.append("scope", payload.scope ?? "");
  body.append("grant_type", "password");

  return apiRequest<TokenResponse>("/login", {
    method: "POST",
    body
  });
}
