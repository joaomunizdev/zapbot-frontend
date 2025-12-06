import { apiRequest } from "@/lib/api-client";
import type { HealthResponse } from "@/lib/types";

export function getHealth() {
  return apiRequest<HealthResponse>("/");
}
