"use client";

import Image from "next/image";
import { useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useQueryClient } from "@tanstack/react-query";
import { MoreVertical, Plus, Trash2, RotateCw, Wifi, WifiOff, WifiSync } from "lucide-react";
import { FeatureCard } from "@/features/shared/components/feature-card";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Switch } from "@/components/ui/switch";
import { Alert, AlertDescription } from "@/components/ui/alert";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  useCreateInstanceMutation,
  useDeleteInstanceMutation,
  useDisconnectInstanceMutation,
  useInstanceQrMutation,
  useInstancesQuery,
} from "@/features/evolution/hooks/use-evolution";
import type { Instance, GetConnectionQrCodeResponse } from "@/lib/types";
import { ApiError } from "@/lib/api-client";
import { getInstanceState } from "@/features/evolution/api/evolution";
import { useAuth } from "@/features/auth/context/auth-context";

const instanceSchema = z.object({
  instance_name: z.string().min(1, "Obrigatório."),
  phone_number: z.string().min(8, "Informe um número válido."),
  qr_code: z.boolean(),
  integration_type: z.string().min(1, "Informe o tipo."),
  reject_call: z.boolean(),
  msg_call: z.string().min(1, "Informe a mensagem de ligação."),
  ignore_groups: z.boolean(),
  always_online: z.boolean(),
  read_messages: z.boolean(),
  read_status: z.boolean(),
});

type InstanceFormValues = z.infer<typeof instanceSchema>;

const instanceDefaults: InstanceFormValues = {
  instance_name: "",
  phone_number: "",
  qr_code: true,
  integration_type: "WHATSAPP-BAILEYS",
  reject_call: true,
  msg_call: "Não consigo atender, envie uma mensagem.",
  ignore_groups: true,
  always_online: true,
  read_messages: true,
  read_status: true,
};

const toggleLabels: Record<
  | "qr_code"
  | "reject_call"
  | "ignore_groups"
  | "always_online"
  | "read_messages"
  | "read_status",
  string
> = {
  qr_code: "QR CODE",
  reject_call: "Rejeitar Ligações",
  ignore_groups: "Ignorar Grupos",
  always_online: "Sempre Online",
  read_messages: "Ler mensagens",
  read_status: "Ler Status",
};

export default function WhatsAppPage() {
  const queryClient = useQueryClient();
  const { token, tokenType } = useAuth();
  const { data: instances, isLoading } = useInstancesQuery();
  const createInstance = useCreateInstanceMutation();
  const deleteInstanceMutation = useDeleteInstanceMutation();
  const disconnectInstanceMutation = useDisconnectInstanceMutation();
  const modalQrMutation = useInstanceQrMutation();

  const [createDialogOpen, setCreateDialogOpen] = useState(false);
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrCountdown, setQrCountdown] = useState(0);
  const [modalQrData, setModalQrData] =
    useState<GetConnectionQrCodeResponse | null>(null);
  const [lastInstanceName, setLastInstanceName] = useState("");
  const [qrStatusError, setQrStatusError] = useState<string | null>(null);
  const [isModalGenerating, setIsModalGenerating] = useState(false);
  const [loadingQrModalOpen, setLoadingQrModalOpen] = useState(false);
  const [loadingQrInstanceName, setLoadingQrInstanceName] = useState<string | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [instanceToDelete, setInstanceToDelete] = useState<string | null>(null);
  const [disconnectModalOpen, setDisconnectModalOpen] = useState(false);
  const [instanceToDisconnect, setInstanceToDisconnect] = useState<string | null>(null);
  const [instanceStates, setInstanceStates] = useState<Record<string, string>>({});
  const [loadingInstances, setLoadingInstances] = useState<Set<string>>(new Set());

  const createForm = useForm<InstanceFormValues>({
    resolver: zodResolver(instanceSchema),
    defaultValues: instanceDefaults,
  });

  const closeQrModal = useCallback(() => {
    // Salva o nome da instância antes de limpar o estado
    const instanceNameToUpdate = lastInstanceName;
    
    // Fecha o modal imediatamente
    setQrModalOpen(false);
    setQrCountdown(0);
    setModalQrData(null);
    setLastInstanceName("");
    setQrStatusError(null);

    // Atualiza o status da instância em segundo plano (sem bloquear o fechamento)
    if (instanceNameToUpdate && token) {
      // Marca a instância como carregando
      setLoadingInstances((prev) => new Set(prev).add(instanceNameToUpdate));
      
      getInstanceState(instanceNameToUpdate, token, tokenType)
        .then((result) => {
          setInstanceStates((prev) => ({
            ...prev,
            [instanceNameToUpdate]: result.state,
          }));
        })
        .catch((error) => {
          // Ignora erros ao atualizar o status ao fechar
          console.error("Erro ao atualizar status ao fechar modal:", error);
        })
        .finally(() => {
          // Remove do estado de carregando quando a requisição terminar
          setLoadingInstances((prev) => {
            const newSet = new Set(prev);
            newSet.delete(instanceNameToUpdate);
            return newSet;
          });
        });
    }
  }, [lastInstanceName, token, tokenType]);

  const showQrModal = useCallback(
    (instanceName: string, data: GetConnectionQrCodeResponse) => {
      setModalQrData(data);
      setLastInstanceName(instanceName);
      setQrModalOpen(true);
      setQrCountdown(120);
      setQrStatusError(null);
    },
    []
  );

  const regenerateModalQr = useCallback(async () => {
    if (!lastInstanceName) return;
    setIsModalGenerating(true);
    try {
      const qrData = await modalQrMutation.mutateAsync(lastInstanceName);
      showQrModal(lastInstanceName, qrData);
    } catch (error) {
      setQrStatusError(
        error instanceof Error
          ? error.message
          : "Não foi possível gerar um novo QR Code."
      );
      setQrCountdown(120);
    } finally {
      setIsModalGenerating(false);
    }
  }, [lastInstanceName, modalQrMutation, showQrModal]);

  function getImageSrc(value?: string | null) {
    if (!value) return "";
    return value.startsWith("data:image")
      ? value
      : `data:image/png;base64,${value}`;
  }

  async function handleCreate(values: InstanceFormValues) {
    try {
      const result = await createInstance.mutateAsync(values);
      setCreateDialogOpen(false);
      createForm.reset(instanceDefaults);
      queryClient.invalidateQueries({ queryKey: ["evolution:instances"] });
      showQrModal(result.instance_name, {
        qr_code_base_64: result.qr_code_base_64,
        qr_code_code: result.qr_code_code,
        qr_code_pairing_code: result.qr_code_pairing_code,
      });
    } catch (error) {
      // Erro já é tratado pelo hook
    }
  }

  function handleDelete(instanceName: string) {
    setInstanceToDelete(instanceName);
    setDeleteDialogOpen(true);
  }

  async function confirmDelete() {
    if (!instanceToDelete) return;
    try {
      await deleteInstanceMutation.mutateAsync(instanceToDelete);
      queryClient.invalidateQueries({ queryKey: ["evolution:instances"] });
      setDeleteDialogOpen(false);
      setInstanceToDelete(null);
    } catch (error) {
      // Erro já é tratado pelo hook
    }
  }

  async function handleConnect(instanceName: string) {
    try {
      setIsModalGenerating(true);
      setQrStatusError(null);
      // Abre o modal de loading antes de buscar o QR Code
      setLoadingQrInstanceName(instanceName);
      setLoadingQrModalOpen(true);
      
      // Verifica se a instância está com status "connecting"
      const currentState = instanceStates[instanceName]?.toLowerCase();
      if (currentState === "connecting") {
        // Cancela a conexão atual chamando o endpoint logout
        await disconnectInstanceMutation.mutateAsync(instanceName);
        // Atualiza o status local
        setInstanceStates((prev) => ({
          ...prev,
          [instanceName]: "close",
        }));
      }
      
      // Chama o endpoint /evolution_api/instance/connect para obter o QR Code
      const qrData = await modalQrMutation.mutateAsync(instanceName);
      // Fecha o modal de loading e abre o modal com os dados do QR Code
      setLoadingQrModalOpen(false);
      setLoadingQrInstanceName(null);
      showQrModal(instanceName, qrData);
    } catch (error) {
      // Fecha o modal de loading em caso de erro
      setLoadingQrModalOpen(false);
      setLoadingQrInstanceName(null);
      // Tratamento de erro específico para instâncias já conectadas
      if (error instanceof ApiError && error.status === 403) {
        const payload = error.payload as { message?: string } | undefined;
        const message =
          typeof payload?.message === "string" ? payload.message : "";
        if (message.toLowerCase().includes("open")) {
          setQrStatusError("Esta instância já está conectada.");
          return;
        }
      }
      // Outros erros são tratados pelo hook, mas podemos definir uma mensagem genérica
      setQrStatusError("Não foi possível gerar o QR Code. Tente novamente.");
    } finally {
      setIsModalGenerating(false);
    }
  }

  async function handleDisconnect(instanceName: string) {
    try {
      setInstanceToDisconnect(instanceName);
      setDisconnectModalOpen(true);
      await disconnectInstanceMutation.mutateAsync(instanceName);
      queryClient.invalidateQueries({ queryKey: ["evolution:instances"] });
      setInstanceStates((prev) => ({
        ...prev,
        [instanceName]: "close",
      }));
    } catch (error) {
      // Erro já é tratado pelo hook
    } finally {
      setDisconnectModalOpen(false);
      setInstanceToDisconnect(null);
    }
  }

  useEffect(() => {
    if (!qrModalOpen) return;
    const timer = setInterval(() => {
      setQrCountdown((prev) => (prev > 0 ? prev - 1 : 0));
    }, 1000);
    return () => clearInterval(timer);
  }, [qrModalOpen]);

  useEffect(() => {
    if (!qrModalOpen || !lastInstanceName) return;
    if (qrCountdown > 0) return;
    if (modalQrMutation.isPending) return;
    regenerateModalQr();
  }, [
    qrModalOpen,
    qrCountdown,
    lastInstanceName,
    regenerateModalQr,
    modalQrMutation.isPending,
  ]);

  // Polling para verificar o status da instância a cada 30 segundos quando o modal estiver aberto
  useEffect(() => {
    if (!qrModalOpen || !lastInstanceName || !token) return;

    const checkInstanceStatus = async () => {
      try {
        const result = await getInstanceState(lastInstanceName, token, tokenType);
        const currentState = result.state.toLowerCase();
        
        // Atualiza o badge com o status atual
        setInstanceStates((prev) => ({
          ...prev,
          [lastInstanceName]: result.state,
        }));

        // Se a instância estiver conectada, fecha o modal
        if (currentState === "open") {
          closeQrModal();
        }
      } catch (error) {
        // Ignora erros no polling, continua verificando
        console.error("Erro ao verificar status da instância:", error);
      }
    };

    // Verifica imediatamente ao abrir o modal
    checkInstanceStatus();

    // Configura o polling a cada 30 segundos
    const interval = setInterval(checkInstanceStatus, 30000);

    return () => clearInterval(interval);
  }, [qrModalOpen, lastInstanceName, token, tokenType, closeQrModal]);

  // Buscar status de todas as instâncias do endpoint /evolution_api/instance/state
  // O status é obtido enviando o nome da instância via query param 'instance'
  useEffect(() => {
    if (!instances || instances.length === 0 || !token) return;

    const fetchStates = async () => {
      const states: Record<string, string> = {};
      await Promise.all(
        instances.map(async (instance) => {
          try {
            // Chama GET /evolution_api/instance/state?instance={instance_name}
            const result = await getInstanceState(instance.instance_name, token, tokenType);
            states[instance.instance_name] = result.state;
          } catch (error) {
            states[instance.instance_name] = "unknown";
          }
        })
      );
      setInstanceStates(states);
    };

    fetchStates();
  }, [instances, token, tokenType]);

  function getStatusBadge(state: string | undefined, instanceName: string) {
    // Se a instância estiver carregando, mostra "Carregando"
    if (loadingInstances.has(instanceName)) {
      return (
        <Badge variant="outline" className="bg-blue-500/10 text-blue-700 border-blue-500/20 dark:text-blue-400 dark:bg-blue-500/20">
          <RotateCw className="mr-1.5 h-3 w-3 animate-spin" />
          Carregando
        </Badge>
      );
    }

    if (!state) {
      return (
        <Badge variant="outline" className="bg-blue-500/10 text-blue-700 border-blue-500/20 dark:text-blue-400 dark:bg-blue-500/20">
          <RotateCw className="mr-1.5 h-3 w-3 animate-spin" />
          Carregando
        </Badge>
      );
    }

    const statusConfig: Record<string, { label: string; className: string }> = {
      open: {
        label: "Conectado",
        className: "bg-green-500/10 text-green-700 border-green-500/20 dark:text-green-400 dark:bg-green-500/20",
      },
      close: {
        label: "Desconectado",
        className: "bg-red-500/10 text-red-700 border-red-500/20 dark:text-red-400 dark:bg-red-500/20",
      },
      connecting: {
        label: "Conectando",
        className: "bg-yellow-500/10 text-yellow-700 border-yellow-500/20 dark:text-yellow-400 dark:bg-yellow-500/20",
      },
      unknown: {
        label: "Desconhecido",
        className: "bg-gray-500/10 text-gray-700 border-gray-500/20 dark:text-gray-400 dark:bg-gray-500/20",
      },
    };

    const config = statusConfig[state.toLowerCase()] || statusConfig.unknown;

    return (
      <Badge variant="outline" className={config.className}>
        {state.toLowerCase() === "open" && (
          <Wifi className="mr-1.5 h-3 w-3" />
        )}
        {state.toLowerCase() === "close" && (
          <WifiOff className="mr-1.5 h-3 w-3" />
        )}
        {
          state.toLowerCase() === "connecting" && (
            <WifiSync className="mr-1.5 h-3 w-3" />
          )
        }
        {config.label}
      </Badge>
    );
  }

  return (
    <>
      <FeatureCard
        title="WhatsApp"
        description="Gerenciamento e configurações do WhatsApp"
        actionSlot={
          <Button onClick={() => setCreateDialogOpen(true)}>
            <Plus className="mr-2 h-4 w-4" />
            Novo WhatsApp
          </Button>
        }
      >
        <div className="space-y-4">
          {isLoading ? (
            <>
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
              <Skeleton className="h-32 w-full" />
            </>
          ) : instances && instances.length > 0 ? (
            instances.map((instance: Instance) => (
              <Card key={instance.id} className="w-full">
                <CardHeader className="flex flex-row items-center justify-between gap-3">
                  <div className="flex flex-col gap-2">
                    <div className="flex items-center gap-3">
                      <div className="flex h-14 w-14 items-center justify-center rounded-lg bg-[#25D366]/10">
                        <svg
                          className="h-6 w-6 text-[#25D366]"
                          viewBox="0 0 24 24"
                          fill="none"
                          xmlns="http://www.w3.org/2000/svg"
                        >
                          <path
                            fillRule="evenodd"
                            clipRule="evenodd"
                            d="M3.50002 12C3.50002 7.30558 7.3056 3.5 12 3.5C16.6944 3.5 20.5 7.30558 20.5 12C20.5 16.6944 16.6944 20.5 12 20.5C10.3278 20.5 8.77127 20.0182 7.45798 19.1861C7.21357 19.0313 6.91408 18.9899 6.63684 19.0726L3.75769 19.9319L4.84173 17.3953C4.96986 17.0955 4.94379 16.7521 4.77187 16.4751C3.9657 15.176 3.50002 13.6439 3.50002 12ZM12 1.5C6.20103 1.5 1.50002 6.20101 1.50002 12C1.50002 13.8381 1.97316 15.5683 2.80465 17.0727L1.08047 21.107C0.928048 21.4637 0.99561 21.8763 1.25382 22.1657C1.51203 22.4552 1.91432 22.5692 2.28599 22.4582L6.78541 21.1155C8.32245 21.9965 10.1037 22.5 12 22.5C17.799 22.5 22.5 17.799 22.5 12C22.5 6.20101 17.799 1.5 12 1.5ZM14.2925 14.1824L12.9783 15.1081C12.3628 14.7575 11.6823 14.2681 10.9997 13.5855C10.2901 12.8759 9.76402 12.1433 9.37612 11.4713L10.2113 10.7624C10.5697 10.4582 10.6678 9.94533 10.447 9.53028L9.38284 7.53028C9.23954 7.26097 8.98116 7.0718 8.68115 7.01654C8.38113 6.96129 8.07231 7.046 7.84247 7.24659L7.52696 7.52195C6.76823 8.18414 6.3195 9.2723 6.69141 10.3741C7.07698 11.5163 7.89983 13.314 9.58552 14.9997C11.3991 16.8133 13.2413 17.5275 14.3186 17.8049C15.1866 18.0283 16.008 17.7288 16.5868 17.2572L17.1783 16.7752C17.4313 16.5691 17.5678 16.2524 17.544 15.9269C17.5201 15.6014 17.3389 15.308 17.0585 15.1409L15.3802 14.1409C15.0412 13.939 14.6152 13.9552 14.2925 14.1824Z"
                            fill="currentColor"
                          />
                        </svg>
                      </div>
                      <div>
                        <CardTitle className="mb-2">{instance.instance_name}</CardTitle>
                        {getStatusBadge(instanceStates[instance.instance_name], instance.instance_name)}
                      </div>
                    </div>
                  </div>
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="outline"
                        size="icon"
                        aria-label="Opções da instância"
                      >
                        <MoreVertical className="h-4 w-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent align="end">
                      {instanceStates[instance.instance_name]?.toLowerCase() === "open" ? (
                        <DropdownMenuItem
                          onClick={() => handleDisconnect(instance.instance_name)}
                          disabled={disconnectInstanceMutation.isPending}
                        >
                          <WifiOff className="mr-2 h-4 w-4" />
                          Desconectar
                        </DropdownMenuItem>
                      ) : (
                        <DropdownMenuItem
                          onClick={() => handleConnect(instance.instance_name)}
                          disabled={modalQrMutation.isPending || isModalGenerating}
                        >
                          <Wifi className="mr-2 h-4 w-4" />
                          Conectar
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuSeparator />
                      <DropdownMenuItem
                        onClick={() => handleDelete(instance.instance_name)}
                        disabled={deleteInstanceMutation.isPending}
                        className="text-destructive focus:text-destructive"
                      >
                        <Trash2 className="mr-2 h-4 w-4" />
                        Deletar
                      </DropdownMenuItem>
                    </DropdownMenuContent>
                  </DropdownMenu>
                </CardHeader>
                <CardContent>
                  <div className="space-y-2">
                    <p className="text-sm text-muted-foreground">
                      <span className="font-semibold">Número:</span> {instance.phone_number}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      <span className="font-semibold">ID da Instância:</span> {instance.instance_id}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      Criado em: {new Date(instance.created_at).toLocaleString("pt-BR")}
                    </p>
                  </div>
                </CardContent>
              </Card>
            ))
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <p>Nenhuma instância encontrada.</p>
            </div>
          )}
        </div>
      </FeatureCard>

      <Dialog open={createDialogOpen} onOpenChange={setCreateDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Conectar novo número WhatsApp</DialogTitle>
            <DialogDescription>
              Preencha os dados para criar uma nova instância do WhatsApp.
            </DialogDescription>
          </DialogHeader>
          <Form {...createForm}>
            <form
              className="space-y-4"
              onSubmit={createForm.handleSubmit(handleCreate)}
            >
              <FormField
                control={createForm.control}
                name="instance_name"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Nome da conexão</FormLabel>
                    <FormControl>
                      <Input placeholder="zapbot-suporte" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="phone_number"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Número</FormLabel>
                    <FormControl>
                      <Input placeholder="55DDD999999999" {...field} />
                    </FormControl>
                    <FormDescription>
                      Informar com código do país.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={createForm.control}
                name="integration_type"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Tipo de WhatsApp</FormLabel>
                    <FormControl>
                      <select
                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                        value={field.value}
                        onChange={field.onChange}
                      >
                        <option value="WHATSAPP-BAILEYS">
                          Comum
                        </option>
                        <option value="WHATSAPP-BUSINESS">
                          Business
                        </option>
                      </select>
                    </FormControl>
                    <FormDescription className="text-xs">
                      Comum: WhatsApp comum. Business: WhatsApp Business oficial.
                    </FormDescription>
                    <FormMessage />
                  </FormItem>
                )}
              />

              <Accordion type="single" collapsible className="w-full">
                <AccordionItem value="advanced">
                  <AccordionTrigger>Configurações Avançadas</AccordionTrigger>
                  <AccordionContent>
                    <div className="space-y-4">
                      <FormField
                        control={createForm.control}
                        name="msg_call"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Mensagem de ligação</FormLabel>
                            <FormControl>
                              <Input {...field} />
                            </FormControl>
                            <FormMessage />
                          </FormItem>
                        )}
                      />

                      <div className="grid gap-3 sm:grid-cols-2">
                        {(
                          [
                            "qr_code",
                            "reject_call",
                            "ignore_groups",
                            "always_online",
                            "read_messages",
                            "read_status",
                          ] as const
                        ).map((key) => (
                          <FormField
                            key={key}
                            control={createForm.control}
                            name={key}
                            render={({ field }) => (
                              <FormItem className="flex flex-row items-center justify-between rounded-xl border bg-background/60 px-3 py-2">
                                <FormLabel className="text-xs font-semibold uppercase tracking-widest">
                                  {toggleLabels[key]}
                                </FormLabel>
                                <FormControl>
                                  <Switch
                                    checked={field.value}
                                    onCheckedChange={field.onChange}
                                  />
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        ))}
                      </div>
                    </div>
                  </AccordionContent>
                </AccordionItem>
              </Accordion>

              <Button
                type="submit"
                className="w-full"
                disabled={createInstance.isPending}
              >
                {createInstance.isPending ? "Criando..." : "Conectar WhatsApp"}
              </Button>
            </form>
          </Form>
        </DialogContent>
      </Dialog>

      <Dialog open={qrModalOpen} onOpenChange={(open) => {
        if (!open) {
          closeQrModal();
        }
      }}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>Conecte seu WhatsApp</DialogTitle>
            <DialogDescription>
              Escaneie o QR Code abaixo em até {qrCountdown}s para finalizar o
              pareamento.
            </DialogDescription>
          </DialogHeader>
          {modalQrData ? (
            <div className="space-y-4">
              <div className="flex flex-col items-center gap-4 rounded-2xl border bg-card p-4">
                <div className="rounded-lg border bg-white p-2">
                  <Image
                    src={getImageSrc(modalQrData.qr_code_base_64)}
                    alt="QR Code de pareamento"
                    width={220}
                    height={220}
                    unoptimized
                    className="h-[220px] w-[220px]"
                  />
                </div>
                <div className="w-full rounded-xl border border-dashed p-3 text-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                    Código
                  </p>
                  <p className="break-all font-mono text-sm text-foreground">
                    {modalQrData.qr_code_code}
                  </p>
                </div>
                <div className="w-full rounded-xl border border-dashed p-3 text-center">
                  <p className="text-xs font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                    Código de pareamento
                  </p>
                  <p className="font-mono text-2xl tracking-[0.4em]">
                    {modalQrData.qr_code_pairing_code}
                  </p>
                </div>
              </div>
              {qrStatusError ? (
                <Alert>
                  <AlertDescription className="flex flex-col gap-2">
                    {qrStatusError}
                    <Button
                      type="button"
                      variant="secondary"
                      size="sm"
                      onClick={regenerateModalQr}
                      disabled={modalQrMutation.isPending}
                    >
                      Gerar novo QR Code
                    </Button>
                  </AlertDescription>
                </Alert>
              ) : null}
            </div>
          ) : (
            <p className="text-sm text-muted-foreground">
              Preparando QR Code...
            </p>
          )}
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent hideCloseButton>
          <DialogHeader>
            <DialogTitle>Deletar instância</DialogTitle>
            <DialogDescription>
              Tem certeza que deseja deletar a conexão com a conta de WhatsApp{" "}
              <span className="font-semibold">{instanceToDelete}</span>? Esta
              ação não pode ser desfeita.
            </DialogDescription>
          </DialogHeader>
          <div className="flex justify-end gap-2">
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setInstanceToDelete(null);
              }}
            >
              Cancelar
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
              disabled={deleteInstanceMutation.isPending}
            >
              {deleteInstanceMutation.isPending ? "Deletando..." : "Deletar"}
            </Button>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={disconnectModalOpen} onOpenChange={() => {}}>
        <DialogContent className="max-w-md" hideCloseButton>
          <DialogHeader>
            <DialogTitle>Desconectando WhatsApp</DialogTitle>
            <DialogDescription>
              Aguarde enquanto desconectamos a instância{" "}
              <span className="font-semibold">{instanceToDisconnect}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center gap-4 py-6">
            <RotateCw className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              Desconectando...
            </p>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={loadingQrModalOpen} onOpenChange={() => {}}>
        <DialogContent className="max-w-md" hideCloseButton>
          <DialogHeader>
            <DialogTitle>Gerando QR Code</DialogTitle>
            <DialogDescription>
              Aguarde enquanto geramos o QR Code para a conexão com WhatsApp{" "}
              <span className="font-semibold">{loadingQrInstanceName}</span>.
            </DialogDescription>
          </DialogHeader>
          <div className="flex flex-col items-center justify-center gap-4 py-6">
            <RotateCw className="h-8 w-8 animate-spin text-primary" />
            <p className="text-sm text-muted-foreground">
              Carregando QR Code...
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
