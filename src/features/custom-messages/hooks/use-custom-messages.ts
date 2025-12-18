import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createCustomMessage, deleteCustomMessage, listCustomMessages, updateCustomMessage } from "../api/custom-messages";
import { useAuth } from "@/features/auth/context/auth-context";
import type { CreateCustomMessagePayload, CustomMessage } from "@/lib/types";
import { useToast } from "@/components/ui/use-toast";

function assertToken(token: string | null): asserts token is string {
  if (!token) throw new Error("Faça login para continuar.");
}

export function useCustomMessagesQuery() {
  const { token, tokenType, isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["custom_messages"],
    queryFn: () => {
      assertToken(token);
      return listCustomMessages(token, tokenType);
    },
    enabled: isAuthenticated
  });
}

export function useCreateCustomMessageMutation() {
  const { token, tokenType } = useAuth();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ["custom_messages:create"],
    mutationFn: (payload: CreateCustomMessagePayload) => {
      assertToken(token);
      return createCustomMessage(payload, token, tokenType);
    },
    onSuccess: () => {
      addToast({
        title: "Mensagem salva",
        description: "A mensagem personalizada está disponível para uso.",
        variant: "success"
      });
      queryClient.invalidateQueries({ queryKey: ["custom_messages"] });
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao salvar mensagem",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  });
}

export function useDeleteCustomMessageMutation() {
  const { token, tokenType } = useAuth();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ["custom_messages:delete"],
    mutationFn: (id: number) => {
      assertToken(token);
      return deleteCustomMessage(id, token, tokenType);
    },
    onSuccess: (_data, id) => {
      addToast({
        title: "Mensagem removida",
        description: "A mensagem foi deletada.",
        variant: "success"
      });
      queryClient.setQueryData<CustomMessage[]>(["custom_messages"], (current) =>
        current ? current.filter((message) => message.id !== id) : current
      );
      queryClient.invalidateQueries({ queryKey: ["custom_messages"] });
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao deletar mensagem",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  });
}

export function useUpdateCustomMessageMutation() {
  const { token, tokenType } = useAuth();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ["custom_messages:update"],
    mutationFn: ({ id, payload }: { id: number; payload: CreateCustomMessagePayload }) => {
      assertToken(token);
      return updateCustomMessage(id, payload, token, tokenType);
    },
    onSuccess: (updated) => {
      addToast({
        title: "Mensagem atualizada",
        description: "A mensagem foi editada.",
        variant: "success"
      });
      queryClient.setQueryData<CustomMessage[]>(["custom_messages"], (current) =>
        current
          ? current.map((message) => (message.id === updated.id ? updated : message))
          : current
      );
      queryClient.invalidateQueries({ queryKey: ["custom_messages"] });
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao editar mensagem",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  });
}
