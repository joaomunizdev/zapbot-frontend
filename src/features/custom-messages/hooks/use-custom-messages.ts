import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createCustomMessage, listCustomMessages } from "../api/custom-messages";
import { useAuth } from "@/features/auth/context/auth-context";
import type { CreateCustomMessagePayload } from "@/lib/types";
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
