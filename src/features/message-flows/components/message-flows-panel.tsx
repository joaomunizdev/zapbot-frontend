"use client";

import { useEffect, useMemo, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { FeatureCard } from "@/features/shared/components/feature-card";
import { AuthGate } from "@/features/auth/components/auth-gate";
import { useCreateMessageFlowMutation, useDeleteMessageFlowMutation, useLazyMessageFlow, useMessageFlowsQuery, useUpdateMessageFlowMutation } from "../hooks/use-message-flows";
import { useCustomMessagesQuery } from "@/features/custom-messages/hooks/use-custom-messages";
import { useInstancesQuery } from "@/features/evolution/hooks/use-evolution";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Plus, Trash2, MoreVertical, Eye, Pencil } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { ColumnDef } from "@tanstack/react-table";
import { DataTable } from "@/components/shared/data-table";
import type { MessageFlow } from "@/lib/types";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuSeparator, DropdownMenuTrigger } from "@/components/ui/dropdown-menu";
import { useToast } from "@/components/ui/use-toast";
import { ImportBackupButton } from "@/features/imports/components/import-backup-button";

const flowSchema = z.object({
  instance_name: z.string().min(1, "Selecione uma instância."),
  name: z.string().min(1, "Informe um nome."),
  description: z.string().optional(),
  steps: z
    .array(
      z.object({
        custom_message_id: z.string().min(1, "Selecione uma mensagem."),
        order: z.number().int().positive("Ordem inválida.")
      })
    )
    .min(1, "Inclua ao menos um passo.")
});

type FlowFormValues = z.infer<typeof flowSchema>;

const flowDefaults: FlowFormValues = {
  instance_name: "",
  name: "",
  description: "",
  steps: [{ custom_message_id: "", order: 1 }]
};

export function MessageFlowsPanel() {
  const [detailId, setDetailId] = useState("");
  const [detailError, setDetailError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedFlow, setSelectedFlow] = useState<MessageFlow | null>(null);
  const [editingFlow, setEditingFlow] = useState<MessageFlow | null>(null);
  const [page, setPage] = useState(1);
  const [instanceFilter, setInstanceFilter] = useState("");
  const pageSize = 10;
  const { data: flowPage, isLoading } = useMessageFlowsQuery(instanceFilter || undefined, page, pageSize);
  const { data: messagesPage } = useCustomMessagesQuery(1, 10);
  const messages = messagesPage?.items ?? [];
  const { data: instances } = useInstancesQuery();
  const { mutateAsync, isPending, error } = useCreateMessageFlowMutation();
  const updateFlow = useUpdateMessageFlowMutation();
  const deleteFlow = useDeleteMessageFlowMutation();
  const lazyFlow = useLazyMessageFlow();
  const { addToast } = useToast();

  const form = useForm<FlowFormValues>({
    resolver: zodResolver(flowSchema),
    defaultValues: flowDefaults
  });

  const { fields, append, remove } = useFieldArray({
    control: form.control,
    name: "steps"
  });

  const editForm = useForm<FlowFormValues>({
    resolver: zodResolver(flowSchema),
    defaultValues: flowDefaults
  });

  const { fields: editFields, append: editAppend, remove: editRemove, replace: editReplace } = useFieldArray({
    control: editForm.control,
    name: "steps"
  });

  const [stepsErrorCreate, setStepsErrorCreate] = useState<string | null>(null);
  const [stepsErrorEdit, setStepsErrorEdit] = useState<string | null>(null);

  function hasDuplicateOrders(
    steps: { order: number; custom_message_id: string }[],
    setError: typeof form.setError,
    setMessage: (value: string | null) => void
  ) {
    setMessage(null);
    const counts: Record<number, number> = {};
    const titlesById = new Map(messages?.map((msg) => [String(msg.id), msg.title]));
    const orderTitles: Record<number, string[]> = {};
    steps.forEach((step) => {
      counts[step.order] = (counts[step.order] || 0) + 1;
      const title = titlesById.get(step.custom_message_id) ?? `Mensagem ${step.custom_message_id}`;
      orderTitles[step.order] = orderTitles[step.order] ? [...orderTitles[step.order], title] : [title];
    });
    const duplicates = Object.entries(counts).filter(([, count]) => count > 1);
    if (duplicates.length === 0) return false;
    steps.forEach((step, index) => {
      if (counts[step.order] > 1) {
        setError(`steps.${index}.order`, { message: "Ordem repetida." });
      }
    });
    const description = duplicates
      .map(([order]) => `Ordem ${order}: ${orderTitles[Number(order)].join(", ")}`)
      .join(" | ");
    setMessage(description);
    return true;
  }

  async function handleSubmit(values: FlowFormValues) {
    form.clearErrors("steps");
    setStepsErrorCreate(null);
    if (hasDuplicateOrders(values.steps, form.setError, setStepsErrorCreate)) return;
    try {
      await mutateAsync({
        instance_name: values.instance_name,
        name: values.name,
        description: values.description,
        steps: values.steps.map((step) => ({
          custom_message_id: Number(step.custom_message_id),
          order: step.order
        }))
      });
      setPage(1);
    } finally {
      form.reset({
        ...flowDefaults,
        steps: flowDefaults.steps.map((step) => ({ ...step }))
      });
      setDialogOpen(false);
    }
  }

  async function handleEditSubmit(values: FlowFormValues) {
    if (!editingFlow) return;
    editForm.clearErrors("steps");
    setStepsErrorEdit(null);
    if (hasDuplicateOrders(values.steps, editForm.setError, setStepsErrorEdit)) return;
    try {
      await updateFlow.mutateAsync({
        id: editingFlow.id,
        instance: values.instance_name,
        payload: {
          instance_name: values.instance_name,
          name: values.name,
          description: values.description,
          steps: values.steps.map((step) => ({
            custom_message_id: Number(step.custom_message_id),
            order: step.order
          }))
        }
      });
      setEditDialogOpen(false);
      setEditingFlow(null);
    } finally {
      editForm.reset({
        ...flowDefaults,
        steps: flowDefaults.steps.map((step) => ({ ...step }))
      });
    }
  }

  async function fetchDetail() {
    setDetailError(null);
    if (!detailId) return;
    const id = Number(detailId);
    if (Number.isNaN(id)) {
      setDetailError("Informe um ID válido.");
      return;
    }
    try {
      const data = await lazyFlow.mutateAsync(id);
      setSelectedFlow(data);
      setViewDialogOpen(true);
    } catch (flowError) {
      setDetailError(flowError instanceof Error ? flowError.message : "Não foi possível consultar o fluxo.");
    }
  }

  const flows = useMemo(() => flowPage?.items ?? [], [flowPage]);
  const totalPages = Math.max(1, flowPage?.total_pages ?? 1);
  const currentPage = flowPage?.page ?? page;
  const instanceOptions = useMemo(() => {
    const names = new Set<string>();
    instances?.forEach((instance) => names.add(instance.instance_name));
    flows?.forEach((flow) => names.add(flow.instance_name));
    return Array.from(names);
  }, [instances, flows]);

  useEffect(() => {
    if (!flowPage) return;
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [flowPage, page, totalPages]);

  useEffect(() => {
    setPage(1);
  }, [instanceFilter]);

  const columns = useMemo<ColumnDef<MessageFlow>[]>(() => {
    return [
      {
        header: "Nome",
        accessorKey: "name",
        cell: ({ row }) => <span className="block max-w-[240px] truncate font-semibold">{row.original.name}</span>
      },
      {
        header: "Descrição",
        accessorKey: "description",
        cell: ({ row }) => (
          <span className="block max-w-3xl truncate break-words text-sm text-muted-foreground">
            {row.original.description ?? "Sem descrição."}
          </span>
        )
      },
      {
        header: "Passos",
        accessorKey: "steps",
        cell: ({ row }) => (
          <div className="text-center">
            <Badge variant="outline">{row.original.steps.length}</Badge>
          </div>
        )
      },
      {
        header: "Atualizado em",
        accessorKey: "updated_at",
        cell: ({ row }) => <span className="whitespace-nowrap text-xs text-muted-foreground">{new Date(row.original.updated_at).toLocaleString("pt-BR")}</span>
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <DropdownMenu>
            <DropdownMenuTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Ações do fluxo">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  setSelectedFlow(row.original);
                  setViewDialogOpen(true);
                }}
              >
                <Eye className="mr-2 h-4 w-4" />
                Visualizar
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setEditingFlow(row.original);
                  editForm.reset({
                    instance_name: row.original.instance_name,
                    name: row.original.name,
                    description: row.original.description ?? "",
                    steps: row.original.steps.map((step) => ({
                      custom_message_id: String(step.custom_message.id),
                      order: step.step_order
                    }))
                  });
                  editReplace(
                    row.original.steps.map((step) => ({
                      id: step.id,
                      custom_message_id: String(step.custom_message.id),
                      order: step.step_order
                    }))
                  );
                  setEditDialogOpen(true);
                }}
              >
                <Pencil className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() =>
                  deleteFlow.mutateAsync({ id: row.original.id, instance: row.original.instance_name }).then(() => {
                    setSelectedFlow(null);
                    setViewDialogOpen(false);
                  })
                }
                disabled={deleteFlow.isPending}
                className="text-destructive focus:text-destructive"
              >
                <Trash2 className="mr-2 h-4 w-4" />
                Deletar
              </DropdownMenuItem>
            </DropdownMenuContent>
          </DropdownMenu>
        )
      }
    ];
  }, [deleteFlow, editForm, editReplace]);

  return (
    <FeatureCard title="Fluxos de mensagens" description="Monte sequências com mensagens personalizadas.">
      <AuthGate>
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border bg-muted/30 p-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div className="flex flex-wrap items-center gap-3">
                <Input placeholder="ID do fluxo" value={detailId} onChange={(event) => setDetailId(event.target.value)} className="w-48" />
                <Button onClick={fetchDetail} disabled={lazyFlow.isPending}>
                  Consultar
                </Button>
                <select
                  className="h-10 w-48 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                  value={instanceFilter}
                  onChange={(event) => setInstanceFilter(event.target.value)}
                >
                  <option value="">Todas as instâncias</option>
                  {instanceOptions.map((name) => (
                    <option key={name} value={name}>
                      {name}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex flex-wrap gap-2">
                <ImportBackupButton onImported={() => setPage(1)} />
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <Button onClick={() => setDialogOpen(true)}>Novo fluxo</Button>
                  <DialogContent className="max-w-3xl">
                    <DialogHeader>
                      <DialogTitle>Criar fluxo</DialogTitle>
                      <DialogDescription>Combine mensagens customizadas para automatizar seus envios.</DialogDescription>
                    </DialogHeader>
                    <Form {...form}>
                      <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
                        {stepsErrorCreate ? (
                          <Alert className="border-destructive/60 bg-destructive/5 text-destructive">
                            <AlertTitle>Passos repetidos</AlertTitle>
                            <AlertDescription>{stepsErrorCreate}</AlertDescription>
                          </Alert>
                        ) : null}
                        <FormField
                          control={form.control}
                          name="instance_name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Instância</FormLabel>
                              <FormControl>
                                <select
                                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                  value={field.value}
                                  onChange={field.onChange}
                                >
                                  <option value="">Selecione</option>
                                  {instanceOptions.map((name) => (
                                    <option key={name} value={name}>
                                      {name}
                                    </option>
                                  ))}
                                </select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nome</FormLabel>
                              <FormControl>
                                <Input placeholder="Fluxo boas-vindas" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={form.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Descrição</FormLabel>
                              <FormControl>
                                <Textarea placeholder="Objetivo do fluxo (opcional)" rows={3} {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold text-muted-foreground">Passos</p>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => append({ custom_message_id: "", order: fields.length + 1 })}
                              disabled={!messages || messages.length === 0}
                            >
                              <Plus className="mr-2 h-4 w-4" />
                              Adicionar
                            </Button>
                          </div>
                          {fields.map((field, index) => (
                            <div key={field.id} className="space-y-2 rounded-2xl border border-dashed border-border/80 p-3">
                              <div className="flex items-center justify-between text-xs uppercase tracking-widest text-muted-foreground">
                                <span>Passo {index + 1}</span>
                                <button type="button" className="text-destructive" onClick={() => remove(index)} aria-label={`Remover passo ${index + 1}`}>
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                              <FormField
                                control={form.control}
                                name={`steps.${index}.custom_message_id`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Mensagem</FormLabel>
                                    <FormControl>
                                      <select
                                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                        value={field.value}
                                        onChange={field.onChange}
                                      >
                                        <option value="">Selecione</option>
                                        {messages?.map((message) => (
                                          <option key={message.id} value={message.id}>
                                            {message.title}
                                          </option>
                                        ))}
                                      </select>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={form.control}
                                name={`steps.${index}.order`}
                                render={({ field }) => (
                                  <FormItem>
                                    <FormLabel>Ordem</FormLabel>
                                    <FormControl>
                                      <Input
                                        type="number"
                                        min={1}
                                        value={field.value}
                                        onChange={(event) => field.onChange(Number(event.target.value) || 1)}
                                      />
                                    </FormControl>
                                    <FormDescription>Defina a prioridade de execução.</FormDescription>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                          ))}
                        </div>

                        <Button type="submit" className="w-full" disabled={isPending}>
                          {isPending ? "Criando..." : "Salvar fluxo"}
                        </Button>
                        {error ? (
                          <Alert>
                            <AlertTitle>Erro ao salvar</AlertTitle>
                            <AlertDescription>{error instanceof Error ? error.message : "Tente novamente."}</AlertDescription>
                          </Alert>
                        ) : null}
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
                <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
                  <DialogContent className="max-w-3xl">
                    <DialogHeader>
                      <DialogTitle>Editar fluxo</DialogTitle>
                      <DialogDescription>Altere os passos e dados do fluxo.</DialogDescription>
                    </DialogHeader>
                    <Form {...editForm}>
                      <form className="space-y-4" onSubmit={editForm.handleSubmit(handleEditSubmit)}>
                        {stepsErrorEdit ? (
                          <Alert className="border-destructive/60 bg-destructive/5 text-destructive">
                            <AlertTitle>Passos repetidos</AlertTitle>
                            <AlertDescription>{stepsErrorEdit}</AlertDescription>
                          </Alert>
                        ) : null}
                        <FormField
                          control={editForm.control}
                          name="instance_name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Instância</FormLabel>
                              <FormControl>
                                <select
                                  className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                  value={field.value}
                                  onChange={field.onChange}
                                >
                                  <option value="">Selecione</option>
                                  {instanceOptions.map((name) => (
                                    <option key={name} value={name}>
                                      {name}
                                    </option>
                                  ))}
                                </select>
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={editForm.control}
                          name="name"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Nome</FormLabel>
                              <FormControl>
                                <Input placeholder="Fluxo boas-vindas" {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <FormField
                          control={editForm.control}
                          name="description"
                          render={({ field }) => (
                            <FormItem>
                              <FormLabel>Descrição</FormLabel>
                              <FormControl>
                                <Textarea placeholder="Objetivo do fluxo (opcional)" rows={3} {...field} />
                              </FormControl>
                              <FormMessage />
                            </FormItem>
                          )}
                        />
                        <div className="space-y-3">
                          <div className="flex items-center justify-between">
                            <p className="text-sm font-semibold text-muted-foreground">Passos</p>
                            <Button
                              type="button"
                              variant="ghost"
                              size="sm"
                              onClick={() => editAppend({ custom_message_id: "", order: editFields.length + 1 })}
                              disabled={!messages || messages.length === 0}
                            >
                              <Plus className="mr-2 h-4 w-4" />
                              Adicionar
                            </Button>
                          </div>
                          {editFields.map((field, index) => (
                            <div key={field.id} className="space-y-2 rounded-2xl border border-dashed border-border/80 p-3">
                              <div className="flex items-center justify-between text-xs uppercase tracking-widest text-muted-foreground">
                                <span>Passo {index + 1}</span>
                                <button type="button" className="text-destructive" onClick={() => editRemove(index)} aria-label={`Remover passo ${index + 1}`}>
                                  <Trash2 className="h-4 w-4" />
                                </button>
                              </div>
                              <FormField
                                control={editForm.control}
                                name={`steps.${index}.custom_message_id`}
                                render={({ field: stepField }) => (
                                  <FormItem>
                                    <FormLabel>Mensagem</FormLabel>
                                    <FormControl>
                                      <select
                                        className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                                        value={stepField.value}
                                        onChange={stepField.onChange}
                                      >
                                        <option value="">Selecione</option>
                                        {messages?.map((message) => (
                                          <option key={message.id} value={message.id}>
                                            {message.title}
                                          </option>
                                        ))}
                                      </select>
                                    </FormControl>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                              <FormField
                                control={editForm.control}
                                name={`steps.${index}.order`}
                                render={({ field: orderField }) => (
                                  <FormItem>
                                    <FormLabel>Ordem</FormLabel>
                                    <FormControl>
                                      <Input
                                        type="number"
                                        min={1}
                                        value={orderField.value}
                                        onChange={(event) => orderField.onChange(Number(event.target.value) || 1)}
                                      />
                                    </FormControl>
                                    <FormDescription>Defina a prioridade de execução.</FormDescription>
                                    <FormMessage />
                                  </FormItem>
                                )}
                              />
                            </div>
                          ))}
                        </div>

                        <Button type="submit" className="w-full" disabled={updateFlow.isPending}>
                          {updateFlow.isPending ? "Salvando..." : "Salvar alterações"}
                        </Button>
                        {updateFlow.error ? (
                          <Alert>
                            <AlertTitle>Erro ao salvar</AlertTitle>
                            <AlertDescription>{updateFlow.error instanceof Error ? updateFlow.error.message : "Tente novamente."}</AlertDescription>
                          </Alert>
                        ) : null}
                      </form>
                    </Form>
                  </DialogContent>
                </Dialog>
              </div>
            </div>
            {detailError ? (
              <Alert className="mb-4">
                <AlertDescription>{detailError}</AlertDescription>
              </Alert>
            ) : null}
          </div>
          <div className="rounded-2xl border bg-card/70">
            {isLoading ? (
              <div className="space-y-3 p-6">
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
                <Skeleton className="h-8 w-full" />
              </div>
            ) : (
              <ScrollArea className="rounded-2xl">
                <DataTable
                  data={flows}
                  columns={columns}
                  emptyMessage="Nenhum fluxo cadastrado."
                  footer={
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Página {currentPage} de {totalPages}</span>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setPage((prev) => Math.max(1, (flowPage?.page ?? prev) - 1))}
                          disabled={currentPage <= 1}
                        >
                          Anterior
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setPage((prev) => Math.min(totalPages, (flowPage?.page ?? prev) + 1))}
                          disabled={currentPage >= totalPages}
                        >
                          Próxima
                        </Button>
                      </div>
                    </div>
                  }
                />
              </ScrollArea>
            )}
          </div>
        </div>
        <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
          <DialogContent className="max-w-3xl">
            <DialogHeader>
              <DialogTitle>{selectedFlow?.name ?? "Fluxo"}</DialogTitle>
              <DialogDescription>Detalhes do fluxo e passos configurados.</DialogDescription>
            </DialogHeader>
            {selectedFlow ? (
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground">Descrição</p>
                  <p className="text-sm">{selectedFlow.description ?? "Sem descrição."}</p>
                </div>
                <div className="space-y-2">
                  {selectedFlow.steps.map((step) => (
                    <div key={step.id} className="rounded-xl border border-dashed border-border/70 p-3 text-sm">
                      <p className="font-semibold">Passo {step.step_order}</p>
                      <p className="text-muted-foreground">{step.custom_message.title}</p>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}
          </DialogContent>
        </Dialog>
      </AuthGate>
    </FeatureCard>
  );
}
