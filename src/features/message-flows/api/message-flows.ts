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
