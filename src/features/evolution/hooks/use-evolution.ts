import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createEvolutionInstance, deleteInstance, disconnectInstance, getInstanceQr, getInstanceState, listInstances, sendInstanceMessage } from "../api/evolution";
import { useAuth } from "@/features/auth/context/auth-context";
import type { CreateEvolutionApiInstancePayload, Instance, SendInstanceMessagePayload } from "@/lib/types";
import { useToast } from "@/components/ui/use-toast";

function assertToken(token: string | null): asserts token is string {
  if (!token) throw new Error("Faça login para continuar.");
}

export function useCreateInstanceMutation() {
  const { token, tokenType } = useAuth();
  const { addToast } = useToast();
  return useMutation({
    mutationKey: ["evolution:create_instance"],
    mutationFn: (payload: CreateEvolutionApiInstancePayload) => {
      assertToken(token);
      return createEvolutionInstance(payload, token, tokenType);
    },
    onSuccess: () => {
      addToast({
        title: "Instância criada",
        description: "Gere o QR para finalizar a conexão.",
        variant: "success"
      });
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao criar instância",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  });
}

export function useSendMessageMutation() {
  const { token, tokenType } = useAuth();
  const { addToast } = useToast();
  return useMutation({
    mutationKey: ["evolution:send_message"],
    mutationFn: (payload: SendInstanceMessagePayload) => {
      assertToken(token);
      return sendInstanceMessage(payload, token, tokenType);
    },
    onSuccess: () => {
      addToast({
        title: "Mensagem enviada",
        description: "O disparo foi realizado com sucesso.",
        variant: "success"
      });
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao enviar mensagem",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  });
}

export function useInstanceStateMutation() {
  const { token, tokenType } = useAuth();
  return useMutation({
    mutationKey: ["evolution:state"],
    mutationFn: (instance: string) => {
      assertToken(token);
      return getInstanceState(instance, token, tokenType);
    }
  });
}

export function useInstanceQrMutation() {
  const { token, tokenType } = useAuth();
  return useMutation({
    mutationKey: ["evolution:qr"],
    mutationFn: (instance: string) => {
      assertToken(token);
      return getInstanceQr(instance, token, tokenType);
    }
  });
}

export function useInstancesQuery() {
  const { token, tokenType, isAuthenticated } = useAuth();

  return useQuery({
    queryKey: ["evolution:instances"],
    queryFn: () => {
      assertToken(token);
      return listInstances(token, tokenType);
    },
    enabled: isAuthenticated
  });
}

export function useDeleteInstanceMutation() {
  const { token, tokenType } = useAuth();
  const queryClient = useQueryClient();
  const { addToast } = useToast();
  return useMutation({
    mutationKey: ["evolution:delete_instance"],
    mutationFn: (instance: string) => {
      assertToken(token);
      return deleteInstance(instance, token, tokenType);
    },
    onSuccess: (_data, instance) => {
      addToast({
        title: "Conexão deletada",
        description: "A conexão foi removida com sucesso.",
        variant: "success"
      });
      queryClient.setQueryData<Instance[]>(["evolution:instances"], (current) =>
        current ? current.filter((item) => item.instance_name !== instance) : current
      );
      queryClient.invalidateQueries({ queryKey: ["evolution:instances"] });
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao deletar conexão",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  });
}

export function useDisconnectInstanceMutation() {
  const { token, tokenType } = useAuth();
  const { addToast } = useToast();
  return useMutation({
    mutationKey: ["evolution:disconnect_instance"],
    mutationFn: (instance: string) => {
      assertToken(token);
      return disconnectInstance(instance, token, tokenType);
    },
    onSuccess: () => {
      addToast({
        title: "Conta WhatsApp desconectada",
        description: "A cconta WhatsApp foi desconectada com sucesso.",
        variant: "success"
      });
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao desconectar conta WhatsApp",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  });
}
