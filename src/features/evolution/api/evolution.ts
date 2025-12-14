import { apiRequest } from "@/lib/api-client";
import type {
  CreateEvolutionApiInstancePayload,
  CreateEvolutionApiInstanceResponse,
  GetConnectionQrCodeResponse,
  GetInstanceConnectionStateResponse,
  Instance,
  SendInstanceMessagePayload,
  SendInstanceMessageResponse
} from "@/lib/types";

export function createEvolutionInstance(payload: CreateEvolutionApiInstancePayload, token: string, tokenType: string) {
  return apiRequest<CreateEvolutionApiInstanceResponse>("/evolution_api", {
    method: "POST",
    body: payload,
    token,
    tokenType
  });
}

export function sendInstanceMessage(payload: SendInstanceMessagePayload, token: string, tokenType: string) {
  return apiRequest<SendInstanceMessageResponse>("/evolution_api/instance/send-message", {
    method: "POST",
    body: payload,
    token,
    tokenType
  });
}

export function getInstanceState(instance: string, token: string, tokenType: string) {
  return apiRequest<GetInstanceConnectionStateResponse>("/evolution_api/instance/state", {
    token,
    tokenType,
    query: { instance }
  });
}

export function getInstanceQr(instance: string, token: string, tokenType: string) {
  return apiRequest<GetConnectionQrCodeResponse>("/evolution_api/instance/connect", {
    token,
    tokenType,
    query: { instance }
  });
}

export function listInstances(token: string, tokenType: string) {
  return apiRequest<Instance[]>("/evolution_api/instances", {
    token,
    tokenType
  });
}

export function deleteInstance(instance: string, token: string, tokenType: string) {
  return apiRequest<void>("/evolution_api/instance/delete", {
    method: "DELETE",
    token,
    tokenType,
    query: { instance }
  });
}

export function disconnectInstance(instance: string, token: string, tokenType: string) {
  return apiRequest<void>("/evolution_api/instance/logout", {
    method: "DELETE",
    token,
    tokenType,
    query: { instance }
  });
}
