import { apiRequest } from "@/lib/api-client";
import type { CreateMessageFlowPayload, MessageFlow } from "@/lib/types";

export function listMessageFlows(token: string, tokenType: string) {
  return apiRequest<MessageFlow[]>("/message_flows", {
    token,
    tokenType
  });
}

export function createMessageFlow(payload: CreateMessageFlowPayload, token: string, tokenType: string) {
  return apiRequest<MessageFlow>("/message_flows", {
    method: "POST",
    body: payload,
    token,
    tokenType
  });
}

export function getMessageFlow(flowId: number, token: string, tokenType: string) {
  return apiRequest<MessageFlow>(`/message_flows/${flowId}`, {
    token,
    tokenType
  });
}

export function updateMessageFlow(flowId: number, payload: CreateMessageFlowPayload, token: string, tokenType: string, instance: string) {
  return apiRequest<MessageFlow>(`/message_flows/${flowId}`, {
    method: "PUT",
    body: payload,
    token,
    tokenType,
    query: { instance }
  });
}

export function deleteMessageFlow(flowId: number, token: string, tokenType: string, instance: string) {
  return apiRequest<void>(`/message_flows/${flowId}`, {
    method: "DELETE",
    token,
    tokenType,
    query: { instance }
  });
}
