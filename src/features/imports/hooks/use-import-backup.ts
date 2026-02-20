import { useMutation, useQueryClient } from "@tanstack/react-query";
import { importBackup } from "../api/imports";
import { useAuth } from "@/features/auth/context/auth-context";
import { useToast } from "@/components/ui/use-toast";

export function useImportBackupMutation() {
  const { token, tokenType } = useAuth();
  const { addToast } = useToast();
  const queryClient = useQueryClient();

  return useMutation({
    mutationKey: ["imports:backup"],
    mutationFn: ({ file, instanceName }: { file: File; instanceName: string }) => {
      if (!token) throw new Error("Faça login para continuar.");
      return importBackup(file, instanceName, token, tokenType);
    },
    onSuccess: () => {
      addToast({
        title: "Importação enviada",
        description: "Estamos processando o arquivo.",
        variant: "success"
      });
      queryClient.invalidateQueries({ queryKey: ["custom_messages"] });
      queryClient.invalidateQueries({ queryKey: ["message_flows"] });
    },
    onError: (error: unknown) => {
      addToast({
        title: "Erro ao importar",
        description: error instanceof Error ? error.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  });
}
