import { apiRequest } from "@/lib/api-client";
import type { CreateUserPayload, User } from "@/lib/types";

export function listUsers(token: string, tokenType: string) {
  return apiRequest<User[]>("/users", {
    token,
    tokenType
  });
}

export function createUser(payload: CreateUserPayload, token: string, tokenType: string) {
  return apiRequest<User>("/users", {
    method: "POST",
    body: payload,
    token,
    tokenType
  });
}
