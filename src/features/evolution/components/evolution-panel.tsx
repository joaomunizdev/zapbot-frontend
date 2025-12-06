"use client";

import Image from "next/image";
import { startTransition, useCallback, useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FeatureCard } from "@/features/shared/components/feature-card";
import { AuthGate } from "@/features/auth/components/auth-gate";
import {
  useCreateInstanceMutation,
  useInstanceQrMutation,
  useInstanceStateMutation,
  useSendMessageMutation,
} from "../hooks/use-evolution";
import { useCustomMessagesQuery } from "@/features/custom-messages/hooks/use-custom-messages";
import { useMessageFlowsQuery } from "@/features/message-flows/hooks/use-message-flows";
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
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Separator } from "@/components/ui/separator";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import type { GetConnectionQrCodeResponse } from "@/lib/types";
import { ApiError } from "@/lib/api-client";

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

const sendSchema = z
  .object({
    instance_name: z.string().min(1, "Obrigatório."),
    phone_number: z.string().min(8, "Informe um destino."),
    message: z.string().optional(),
    custom_message_id: z.string().optional(),
    flow_id: z.string().optional(),
  })
  .refine(
    (values) =>
      Boolean(
        values.message?.trim() || values.custom_message_id || values.flow_id
      ),
    {
      message: "Informe uma mensagem ou fluxo.",
      path: ["message"],
    }
  );

type InstanceFormValues = z.infer<typeof instanceSchema>;
type SendFormValues = z.infer<typeof sendSchema>;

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

const sendDefaults: SendFormValues = {
  instance_name: "",
  phone_number: "",
  message: "",
  custom_message_id: "",
  flow_id: "",
};

export function EvolutionPanel() {
  const createForm = useForm<InstanceFormValues>({
    resolver: zodResolver(instanceSchema),
    defaultValues: instanceDefaults,
  });

  const sendForm = useForm<SendFormValues>({
    resolver: zodResolver(sendSchema),
    defaultValues: sendDefaults,
  });

  const createInstance = useCreateInstanceMutation();
  const sendMessage = useSendMessageMutation();
  const stateMutation = useInstanceStateMutation();
  const modalStateMutation = useInstanceStateMutation();
  const modalQrMutation = useInstanceQrMutation();
  const { data: customMessages } = useCustomMessagesQuery();
  const { data: flows } = useMessageFlowsQuery();
  const [diagnosticInstance, setDiagnosticInstance] = useState("");
  const [qrModalOpen, setQrModalOpen] = useState(false);
  const [qrCountdown, setQrCountdown] = useState(0);
  const [modalQrData, setModalQrData] =
    useState<GetConnectionQrCodeResponse | null>(null);
  const [lastInstanceName, setLastInstanceName] = useState("");
  const [qrStatusError, setQrStatusError] = useState<string | null>(null);
  const [connectionInfo, setConnectionInfo] = useState<string | null>(null);
  const [isModalGenerating, setIsModalGenerating] = useState(false);

  const closeQrModal = useCallback(() => {
    setQrModalOpen(false);
    setQrCountdown(0);
    setModalQrData(null);
    setLastInstanceName("");
    setQrStatusError(null);
  }, []);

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
      showQrModal(result.instance_name, {
        qr_code_base_64: result.qr_code_base_64,
        qr_code_code: result.qr_code_code,
        qr_code_pairing_code: result.qr_code_pairing_code,
      });
    } finally {
      createForm.reset(instanceDefaults);
    }
  }

  async function handleSend(values: SendFormValues) {
    await sendMessage.mutateAsync({
      instance_name: values.instance_name,
      phone_number: values.phone_number,
      message: values.message?.trim() || null,
      custom_message_id: values.custom_message_id
        ? Number(values.custom_message_id)
        : null,
      flow_id: values.flow_id ? Number(values.flow_id) : null,
    });
    sendForm.reset({ ...values, message: "" });
  }

  async function handleTestSend() {
    const { instance_name, phone_number } = sendForm.getValues();
    if (!instance_name || !phone_number) {
      sendForm.setError("phone_number", {
        message: "Informe a instância e o número para testar.",
      });
      return;
    }
    await sendMessage.mutateAsync({
      instance_name,
      phone_number,
      message: `Teste automático da instância ${instance_name}`,
      custom_message_id: null,
      flow_id: null,
    });
  }

  async function handleState() {
    if (!diagnosticInstance) return;
    await stateMutation.mutateAsync(diagnosticInstance);
  }

  async function handleQr() {
    setConnectionInfo(null);
    if (!diagnosticInstance) return;
    setIsModalGenerating(true);
    try {
      const qrData = await modalQrMutation.mutateAsync(diagnosticInstance);
      showQrModal(diagnosticInstance, qrData);
    } catch (error) {
      if (error instanceof ApiError && error.status === 403) {
        const payload = error.payload as { message?: string } | undefined;
        const message =
          typeof payload?.message === "string" ? payload.message : "";
        if (message.toLowerCase().includes("open")) {
          setConnectionInfo("Esta instância já está conectada.");
          return;
        }
      }
      setConnectionInfo("Não foi possível gerar o QR Code.");
    } finally {
      setIsModalGenerating(false);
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
    let cancelled = false;
    let timeout: ReturnType<typeof setTimeout>;

    const checkState = async () => {
      try {
        const result = await modalStateMutation.mutateAsync(lastInstanceName);
        if (result.state === "open") {
          if (!cancelled) {
            setQrStatusError(null);
            closeQrModal();
          }
          return;
        }
        if (result.state === "close") {
          setQrStatusError(
            "Instância ainda não conectada. Gere um novo QR Code se necessário."
          );
        } else {
          console.log(`Status atual: ${result.state}`);
          setQrStatusError(`Status atual: ${result.state}`);
        }
      } catch (err) {
        setQrStatusError(
          err instanceof Error
            ? err.message
            : "Não foi possível verificar o status."
        );
      }
      if (!cancelled) {
        timeout = setTimeout(checkState, 10000);
      }
    };

    timeout = setTimeout(checkState, 0);
    return () => {
      cancelled = true;
      clearTimeout(timeout);
    };
  }, [qrModalOpen, lastInstanceName, modalStateMutation, closeQrModal]);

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

  return (
    <FeatureCard
      title="Evolution API"
      description="Controle instâncias, status e disparos sob demanda."
    >
      <AuthGate>
        <div className="grid gap-6 lg:grid-cols-2">
          <div className="rounded-2xl border bg-card/70 p-5">
            <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">
              Criar instância
            </h3>
            <Form {...createForm}>
              <form
                className="mt-4 space-y-4"
                onSubmit={createForm.handleSubmit(handleCreate)}
              >
                <FormField
                  control={createForm.control}
                  name="instance_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome da instância</FormLabel>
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
                <div className="grid gap-3 sm:grid-cols-2">
                  <FormField
                    control={createForm.control}
                    name="integration_type"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Integração</FormLabel>
                        <FormControl>
                          <select
                            className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                            value={field.value}
                            onChange={field.onChange}
                          >
                            <option value="WHATSAPP-BAILEYS">
                              WHATSAPP-BAILEYS
                            </option>
                            <option value="WHATSAPP-BUSINESS">
                              WHATSAPP-BUSINESS
                            </option>
                          </select>
                        </FormControl>
                        <FormDescription className="text-xs">
                          Baileys: WhatsApp comum. Business: WhatsApp Business
                          oficial.
                        </FormDescription>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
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
                </div>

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
                            {key.replaceAll("_", " ")}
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

                <Button
                  type="submit"
                  className="w-full"
                  disabled={createInstance.isPending}
                >
                  {createInstance.isPending ? "Criando..." : "Criar instância"}
                </Button>
              </form>
            </Form>
          </div>

          <div className="space-y-6">
            <div className="rounded-2xl border bg-muted/40 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                Enviar mensagem
              </h3>
              <Form {...sendForm}>
                <form
                  className="mt-4 space-y-3"
                  onSubmit={sendForm.handleSubmit(handleSend)}
                >
                  <FormField
                    control={sendForm.control}
                    name="instance_name"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Instância</FormLabel>
                        <FormControl>
                          <Input placeholder="zapbot-suporte" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={sendForm.control}
                    name="phone_number"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Destino</FormLabel>
                        <FormControl>
                          <Input placeholder="559999999" {...field} />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={sendForm.control}
                    name="message"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Mensagem rápida</FormLabel>
                        <FormControl>
                          <Textarea
                            placeholder="Texto opcional"
                            rows={3}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <div className="grid gap-3 sm:grid-cols-2">
                    <FormField
                      control={sendForm.control}
                      name="custom_message_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Mensagem Customizada</FormLabel>
                          <FormControl>
                            <select
                              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                              value={field.value}
                              onChange={field.onChange}
                            >
                              <option value="">Selecione</option>
                              {customMessages?.map((message) => (
                                <option key={message.id} value={message.id}>
                                  {message.title}
                                </option>
                              ))}
                            </select>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={sendForm.control}
                      name="flow_id"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Fluxo</FormLabel>
                          <FormControl>
                            <select
                              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                              value={field.value}
                              onChange={field.onChange}
                            >
                              <option value="">Selecione</option>
                              {flows?.map((flow) => (
                                <option key={flow.id} value={flow.id}>
                                  {flow.name}
                                </option>
                              ))}
                            </select>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </div>
                  <div className="flex flex-col gap-3">
                    <Button
                      type="submit"
                      className="w-full"
                      disabled={sendMessage.isPending}
                    >
                      {sendMessage.isPending
                        ? "Enviando..."
                        : "Enviar personalizado"}
                    </Button>
                  </div>
                  {sendMessage.data ? (
                    <Alert>
                      <AlertTitle>Envio realizado</AlertTitle>
                      <AlertDescription>
                        {sendMessage.data.messages_sent} mensagem(ns) entregues.
                      </AlertDescription>
                    </Alert>
                  ) : null}
                </form>
              </Form>
            </div>

            <div className="rounded-2xl border bg-background/80 p-5">
              <h3 className="text-sm font-semibold uppercase tracking-[0.3em] text-muted-foreground">
                Diagnóstico
              </h3>
              <div className="mt-4 space-y-3">
                <Input
                  placeholder="Nome ou ID da instância"
                  value={diagnosticInstance}
                  onChange={(event) =>
                    setDiagnosticInstance(event.target.value)
                  }
                />
                <div className="flex flex-wrap gap-3">
                  <Button
                    onClick={handleState}
                    disabled={stateMutation.isPending}
                  >
                    Consultar status
                  </Button>
                  <Button
                    onClick={handleQr}
                    variant="secondary"
                    disabled={isModalGenerating || !diagnosticInstance}
                  >
                    {isModalGenerating ? "Gerando..." : "Gerar QR Code"}
                  </Button>
                </div>
                {connectionInfo ? (
                  <Alert>
                    <AlertDescription>{connectionInfo}</AlertDescription>
                  </Alert>
                ) : null}
                {stateMutation.data ? (
                  <Badge variant="outline" className="text-base font-semibold">
                    {stateMutation.data.state === "open"
                      ? "Conectado"
                      : "Não conectado"}
                  </Badge>
                ) : null}
              </div>
            </div>
          </div>
        </div>
        <Dialog open={qrModalOpen} onOpenChange={setQrModalOpen}>
          <DialogContent className="max-w-md">
            <DialogHeader>
              <DialogTitle>Conecte sua instância</DialogTitle>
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
                      Pairing Code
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
      </AuthGate>
    </FeatureCard>
  );
}
