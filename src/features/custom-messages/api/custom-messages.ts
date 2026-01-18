import { apiRequest } from "@/lib/api-client";
import { normalizePaginatedResponse } from "@/lib/pagination";
import type { CreateCustomMessagePayload, CustomMessage, MessageType, PaginatedResponse } from "@/lib/types";

export function listCustomMessages(
  token: string,
  tokenType: string,
  params: { page: number; pageSize: number; name?: string; messageType?: MessageType }
) {
  return apiRequest<PaginatedResponse<CustomMessage> | CustomMessage[]>("/custom_messages", {
    token,
    tokenType,
    query: {
      name: params.name,
      message_type: params.messageType,
      page: params.page,
      page_size: params.pageSize
    }
  }).then(normalizePaginatedResponse);
}

export function createCustomMessage(payload: CreateCustomMessagePayload, token: string, tokenType: string) {
  return apiRequest<CustomMessage>("/custom_messages", {
    method: "POST",
    body: payload,
    token,
    tokenType
  });
}

export function updateCustomMessage(messageId: number, payload: CreateCustomMessagePayload, token: string, tokenType: string) {
  return apiRequest<CustomMessage>(`/custom_messages/${messageId}`, {
    method: "PUT",
    body: payload,
    token,
    tokenType
  });
}

export function deleteCustomMessage(messageId: number, token: string, tokenType: string) {
  return apiRequest<void>(`/custom_messages/${messageId}`, {
    method: "DELETE",
    token,
    tokenType
  });
}
