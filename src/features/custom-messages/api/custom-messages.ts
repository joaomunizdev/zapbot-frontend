import { apiRequest } from "@/lib/api-client";
import type { CreateCustomMessagePayload, CustomMessage } from "@/lib/types";

export function listCustomMessages(token: string, tokenType: string) {
  return apiRequest<CustomMessage[]>("/custom_messages", {
    token,
    tokenType
  });
}

export function createCustomMessage(payload: CreateCustomMessagePayload, token: string, tokenType: string) {
  return apiRequest<CustomMessage>("/custom_messages", {
    method: "POST",
    body: payload,
    token,
    tokenType
  });
}
