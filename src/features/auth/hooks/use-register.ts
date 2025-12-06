import { useMutation } from "@tanstack/react-query";
import type { CreateUserPayload } from "@/lib/types";
import { registerUser } from "../api/register-user";

export function useRegisterMutation() {
  return useMutation({
    mutationKey: ["auth:register"],
    mutationFn: (payload: Omit<CreateUserPayload, "is_active">) => registerUser({ ...payload, is_active: true })
  });
}
