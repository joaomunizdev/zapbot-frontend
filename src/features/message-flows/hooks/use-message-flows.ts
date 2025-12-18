import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createMessageFlow, deleteMessageFlow, getMessageFlow, listMessageFlows, updateMessageFlow } from "../api/message-flows";
import { useAuth } from "@/features/auth/context/auth-context";
import type { CreateMessageFlowPayload } from "@/lib/types";
import { useToast } from "@/components/ui/use-toast";

function assertToken(token: string | null): asserts token is string {
  if (!token) throw new Error("Token inválido.");
}

export function useMessageFlowsQuery() {
  const { token, tokenType, isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["message_flows"],
    queryFn: () => {
      assertToken(token);
      return listMessageFlows(token, tokenType);
    },
    enabled: isAuthenticated
  });
}

export function useCreateMessageFlowMutation() {
  const { token, tokenType } = useAuth();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ["message_flows:create"],
    mutationFn: (payload: CreateMessageFlowPayload) => {
      assertToken(token);
      return createMessageFlow(payload, token, tokenType);
    },
    onSuccess: () => {
      addToast({
        title: "Fluxo criado",
        description: "O fluxo foi salvo com sucesso.",
        variant: "success"
      });
      queryClient.invalidateQueries({ queryKey: ["message_flows"] });
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao criar fluxo",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  });
}

export function useLazyMessageFlow() {
  const { token, tokenType } = useAuth();
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ["message_flows:get"],
    mutationFn: (flowId: number) => {
      assertToken(token);
      return getMessageFlow(flowId, token, tokenType);
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao buscar fluxo",
        description: error instanceof Error ? error.message : "Não foi possível consultar o fluxo.",
        variant: "destructive"
      });
    },
    onSuccess: () => {
      addToast({
        title: "Fluxo encontrado",
        description: "Fluxo carregado com sucesso.",
        variant: "success"
      });
    }
  });
}

export function useUpdateMessageFlowMutation() {
  const { token, tokenType } = useAuth();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ["message_flows:update"],
    mutationFn: ({ id, payload, instance }: { id: number; payload: CreateMessageFlowPayload; instance: string }) => {
      assertToken(token);
      return updateMessageFlow(id, payload, token, tokenType, instance);
    },
    onSuccess: () => {
      addToast({
        title: "Fluxo atualizado",
        description: "O fluxo foi salvo.",
        variant: "success"
      });
      queryClient.invalidateQueries({ queryKey: ["message_flows"] });
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao atualizar fluxo",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  });
}

export function useDeleteMessageFlowMutation() {
  const { token, tokenType } = useAuth();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ["message_flows:delete"],
    mutationFn: ({ id, instance }: { id: number; instance: string }) => {
      assertToken(token);
      return deleteMessageFlow(id, token, tokenType, instance);
    },
    onSuccess: (_data, { id }) => {
      addToast({
        title: "Fluxo removido",
        description: "O fluxo foi deletado.",
        variant: "success"
      });
      queryClient.setQueryData<MessageFlow[]>(["message_flows"], (current) =>
        current ? current.filter((flow) => flow.id !== id) : current
      );
      queryClient.invalidateQueries({ queryKey: ["message_flows"] });
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao deletar fluxo",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  });
}
