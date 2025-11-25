import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { createUser, listUsers } from "../api/users";
import { useAuth } from "@/features/auth/context/auth-context";
import type { CreateUserPayload } from "@/lib/types";
import { useToast } from "@/components/ui/use-toast";

function ensureToken(token: string | null): asserts token is string {
  if (!token) {
    throw new Error("Faça login para executar esta ação.");
  }
}

export function useUsersQuery() {
  const { token, tokenType, isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["users"],
    queryFn: () => {
      ensureToken(token);
      return listUsers(token, tokenType);
    },
    enabled: isAuthenticated
  });
}

export function useCreateUserMutation() {
  const { token, tokenType } = useAuth();
  const queryClient = useQueryClient();
  const { addToast } = useToast();

  return useMutation({
    mutationKey: ["users:create"],
    mutationFn: (payload: CreateUserPayload) => {
      ensureToken(token);
      return createUser(payload, token, tokenType);
    },
    onSuccess: () => {
      addToast({
        title: "Usuário criado",
        description: "Todos os dados foram salvos com sucesso.",
        variant: "success"
      });
      queryClient.invalidateQueries({ queryKey: ["users"] });
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao criar usuário",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  });
}
