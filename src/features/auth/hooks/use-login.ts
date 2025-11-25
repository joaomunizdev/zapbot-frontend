import { useMutation } from "@tanstack/react-query";
import { login, type LoginPayload } from "../api/login";

export function useLoginMutation() {
  return useMutation({
    mutationKey: ["login"],
    mutationFn: (payload: LoginPayload) => login(payload)
  });
}
