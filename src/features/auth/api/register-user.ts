import { apiRequest } from "@/lib/api-client";
import type { CreateUserPayload, User } from "@/lib/types";

type RegisterUserPayload = Omit<CreateUserPayload, "is_active"> & { is_active?: boolean };

export function registerUser(payload: RegisterUserPayload) {
  return apiRequest<User>("/users", {
    method: "POST",
    body: {
      ...payload,
      is_active: payload.is_active ?? true
    }
  });
}
