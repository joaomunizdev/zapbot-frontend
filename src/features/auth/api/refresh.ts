import { apiRequest } from "@/lib/api-client";
import type { TokenResponse } from "@/lib/types";

export async function refresh(refreshToken: string) {
  return apiRequest<TokenResponse>("/refresh", {
    method: "POST",
    token: refreshToken,
    tokenType: "Bearer"
  });
}

