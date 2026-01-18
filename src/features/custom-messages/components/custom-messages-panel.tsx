"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRouter } from "next/navigation";
import { FeatureCard } from "@/features/shared/components/feature-card";
import { AuthGate } from "@/features/auth/components/auth-gate";
import { useCreateCustomMessageMutation, useCustomMessagesQuery, useDeleteCustomMessageMutation, useUpdateCustomMessageMutation } from "../hooks/use-custom-messages";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Button } from "@/components/ui/button";
import { ScrollArea } from "@/components/ui/scroll-area";
import { ColumnDef } from "@tanstack/react-table";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import type { CustomMessage, MessageType } from "@/lib/types";
import { fileToBase64 } from "@/lib/file-utils";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { DataTable } from "@/components/shared/data-table";
import { Trash2, MoreVertical, Eye, Pencil } from "lucide-react";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger
} from "@/components/ui/dropdown-menu";
import { API_BASE_URL } from "@/lib/api-client";
import { useAuth } from "@/features/auth/context/auth-context";
import { useToast } from "@/components/ui/use-toast";
import { ImportBackupButton } from "@/features/imports/components/import-backup-button";

const customMessageSchema = z
  .object({
    title: z.string().min(1, "Informe um título."),
    message_type: z.enum(["TEXT", "IMAGE", "VIDEO", "AUDIO", "DOCUMENT"]),
    content: z.string().optional(),
    has_file: z.boolean().optional()
  })
  .refine(
    (values) =>
      values.message_type !== "TEXT" || Boolean(values.content && values.content.trim()),
    {
      message: "Conteúdo obrigatório para mensagens de texto.",
      path: ["content"]
    }
  )
  .refine(
    (values) => values.message_type === "TEXT" || values.has_file,
    {
      message: "Envie um arquivo de mídia.",
      path: ["has_file"]
    }
  );

type CustomMessageFormValues = z.infer<typeof customMessageSchema>;

const messageDefaults: CustomMessageFormValues = {
  title: "",
  message_type: "TEXT",
  content: "",
  has_file: false
};

const messageTypeLabel: Record<MessageType, string> = {
  TEXT: "Texto",
  IMAGE: "Imagem",
  VIDEO: "Vídeo",
  AUDIO: "Áudio",
  DOCUMENT: "Documento"
};

function getAcceptByType(type: MessageType) {
  if (type === "IMAGE") return "image/*";
  if (type === "VIDEO") return "video/*";
  if (type === "AUDIO") return "audio/*";
  return ".pdf,.doc,.docx,.txt,.xls,.xlsx,.csv,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,application/pdf,text/plain,application/vnd.ms-excel,application/vnd.openxmlformats-officedocument.spreadsheetml.sheet";
}

function isFileValidForType(file: File, type: MessageType) {
  if (type === "IMAGE") return file.type.startsWith("image/");
  if (type === "VIDEO") return file.type.startsWith("video/");
  if (type === "AUDIO") return file.type.startsWith("audio/");
  if (type === "DOCUMENT") return !file.type.startsWith("image/") && !file.type.startsWith("video/") && !file.type.startsWith("audio/");
  return true;
}

function decodeFileName(value?: string | null) {
  if (!value) return null;
  try {
    return atob(value);
  } catch {
    return value;
  }
}

export function CustomMessagesPanel() {
  const { token, tokenType } = useAuth();
  const { addToast } = useToast();
  const { mutateAsync, isPending, error } = useCreateCustomMessageMutation();
  const deleteMessage = useDeleteCustomMessageMutation();
  const updateMessage = useUpdateCustomMessageMutation();
  const [file, setFile] = useState<File | null>(null);
  const [editFile, setEditFile] = useState<File | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editDialogOpen, setEditDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<CustomMessage | null>(null);
  const [editingMessage, setEditingMessage] = useState<CustomMessage | null>(null);
  const [editExistingFileName, setEditExistingFileName] = useState<string | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [nameFilter, setNameFilter] = useState("");
  const [messageTypeInput, setMessageTypeInput] = useState<MessageType | "">("");
  const [messageTypeFilter, setMessageTypeFilter] = useState<MessageType | "">("");
  const [page, setPage] = useState(1);
  const pageSize = 20;
  const { data, isLoading } = useCustomMessagesQuery(
    page,
    pageSize,
    nameFilter || undefined,
    messageTypeFilter || undefined
  );
  const form = useForm<CustomMessageFormValues>({
    resolver: zodResolver(customMessageSchema),
    defaultValues: messageDefaults
  });
  const messageType = form.watch("message_type");
  const setHasFile = useCallback(
    (value: boolean) => {
      form.setValue("has_file", value, { shouldValidate: true });
    },
    [form]
  );
  const editForm = useForm<CustomMessageFormValues>({
    resolver: zodResolver(customMessageSchema),
    defaultValues: messageDefaults
  });
  const editMessageType = editForm.watch("message_type");
  const setEditHasFile = useCallback(
    (value: boolean) => {
      editForm.setValue("has_file", value, { shouldValidate: true });
    },
    [editForm]
  );
  const accept = useMemo(() => getAcceptByType(messageType), [messageType]);
  const editAccept = useMemo(() => getAcceptByType(editMessageType), [editMessageType]);

  const messages = data?.items ?? [];

  const router = useRouter();

  const totalPages = Math.max(1, data?.total_pages ?? 1);
  const currentPage = data?.page ?? page;

  const handleDelete = useCallback(
    async (id: number) => {
      await deleteMessage.mutateAsync(id);
      setPage(1);
      setSelectedMessage(null);
      setViewDialogOpen(false);
      router.refresh();
    },
    [deleteMessage, router]
  );
  const getDownloadFileName = useCallback((message: CustomMessage | null) => {
    if (!message) return null;
    if (message.media_path) {
      return message.media_path.replace(/^custom-messages\/user_\d+\//, "");
    }
    const decoded = decodeFileName(message.media_name_base64);
    return decoded || null;
  }, []);

  const handleDownload = useCallback(async () => {
    const fileName = getDownloadFileName(selectedMessage);
    if (!selectedMessage || !fileName) {
      addToast({
        title: "Arquivo indisponível",
        description: "Nenhuma mídia encontrada para esta mensagem.",
        variant: "destructive"
      });
      return;
    }
    try {
      const url = new URL("/custom_messages/media", API_BASE_URL);
      url.searchParams.set("file_name", fileName);
      const headers = new Headers();
      if (token) {
        headers.set("Authorization", `${tokenType ?? "Bearer"} ${token}`);
      }
      const response = await fetch(url.toString(), {
        method: "GET",
        headers
      });
      if (!response.ok) {
        throw new Error("Não foi possível baixar o arquivo.");
      }
      const blob = await response.blob();
      const downloadUrl = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = downloadUrl;
      link.download = fileName;
      document.body.appendChild(link);
      link.click();
      link.remove();
      URL.revokeObjectURL(downloadUrl);
    } catch (err) {
      addToast({
        title: "Erro no download",
        description: err instanceof Error ? err.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  }, [addToast, getDownloadFileName, selectedMessage, token, tokenType]);

  useEffect(() => {
    if (!data) return;
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [data, totalPages, page]);

  useEffect(() => {
    if (messageType === "TEXT") {
      setFile(null);
      setHasFile(false);
    }
  }, [messageType, setHasFile]);
  useEffect(() => {
    if (editMessageType === "TEXT") {
      setEditFile(null);
      setEditHasFile(false);
      setEditExistingFileName(null);
    }
  }, [editMessageType, setEditHasFile]);
  useEffect(() => {
    setPage(1);
  }, [nameFilter, messageTypeFilter]);

  const columns = useMemo<ColumnDef<CustomMessage>[]>(() => {
    return [
      {
        header: "Título",
        accessorKey: "title",
        cell: ({ row }) => <span className="block max-w-[220px] truncate font-semibold">{row.original.title}</span>
      },
      {
        header: "Tipo",
        accessorKey: "message_type",
        cell: ({ row }) => <Badge variant="secondary">{messageTypeLabel[row.original.message_type]}</Badge>
      },
      {
        header: "Conteúdo",
        accessorKey: "content",
        cell: ({ row }) => (
          <span className="block max-w-3xl truncate break-words text-sm text-muted-foreground">
            {row.original.content ?? "Sem conteúdo textual."}
          </span>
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
              <Button variant="ghost" size="icon" aria-label="Ações da mensagem">
                <MoreVertical className="h-4 w-4" />
              </Button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              <DropdownMenuItem
                onClick={() => {
                  setSelectedMessage(row.original);
                  setViewDialogOpen(true);
                }}
              >
                <Eye className="mr-2 h-4 w-4" />
                Visualizar
              </DropdownMenuItem>
              <DropdownMenuItem
                onClick={() => {
                  setEditingMessage(row.original);
                  const existingFile =
                    row.original.message_type === "TEXT" ? null : getDownloadFileName(row.original);
                  setEditExistingFileName(existingFile);
                  editForm.reset({
                    title: row.original.title,
                    message_type: row.original.message_type,
                    content: row.original.content ?? "",
                    has_file: row.original.message_type === "TEXT" ? false : Boolean(existingFile)
                  });
                  setEditFile(null);
                  setEditHasFile(row.original.message_type === "TEXT" ? false : Boolean(existingFile));
                  setEditDialogOpen(true);
                }}
              >
                <Pencil className="mr-2 h-4 w-4" />
                Editar
              </DropdownMenuItem>
              <DropdownMenuSeparator />
              <DropdownMenuItem
                onClick={() => handleDelete(row.original.id)}
                disabled={deleteMessage.isPending}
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
  }, [deleteMessage, editForm, getDownloadFileName, handleDelete, setEditHasFile]);

  async function handleSubmit(values: CustomMessageFormValues) {
    let fileName: string | undefined;
    let fileBase64: string | undefined;

    if (values.message_type !== "TEXT") {
      if (!file) {
        form.setError("has_file", { message: "Envie um arquivo de mídia." });
        return;
      }
      if (!isFileValidForType(file, values.message_type)) {
        form.setError("has_file", { message: "Formato de arquivo inválido para este tipo." });
        return;
      }
    }

    if (file && values.message_type !== "TEXT") {
      fileName = file.name;
      fileBase64 = await fileToBase64(file);
    }

    try {
      await mutateAsync({
        title: values.title,
        message_type: values.message_type,
        content: values.content ?? null,
        file_name: fileName,
        file_data_base64: fileBase64
      });
      setPage(1);
    } finally {
      setFile(null);
      form.reset(messageDefaults);
      setDialogOpen(false);
    }
  }

  async function handleEditSubmit(values: CustomMessageFormValues) {
    if (!editingMessage) return;
    let fileName: string | undefined;
    let fileBase64: string | undefined;

    if (values.message_type !== "TEXT") {
      const existingFile = editExistingFileName;
      if (!editFile && !existingFile) {
        editForm.setError("has_file", { message: "Envie um arquivo de mídia." });
        return;
      }
      if (editFile && !isFileValidForType(editFile, values.message_type)) {
        editForm.setError("has_file", { message: "Formato de arquivo inválido para este tipo." });
        return;
      }
    }

    if (editFile && values.message_type !== "TEXT") {
      fileName = editFile.name;
      fileBase64 = await fileToBase64(editFile);
    }

    try {
      await updateMessage.mutateAsync({
        id: editingMessage.id,
        payload: {
          title: values.title,
          message_type: values.message_type,
          content: values.content ?? null,
          file_name: fileName,
          file_data_base64: fileBase64
        }
      });
      setEditDialogOpen(false);
      setEditingMessage(null);
    } finally {
      setEditFile(null);
      editForm.reset(messageDefaults);
    }
  }

  return (
    <FeatureCard title="Mensagens personalizadas" description="Estruture conteúdos reutilizáveis para fluxos e envios manuais.">
      <AuthGate>
        <div className="space-y-4">
          <div className="flex flex-col gap-3 rounded-2xl border bg-muted/30 p-4">
            <div className="flex flex-wrap items-end justify-between gap-3">
              <div className="flex flex-wrap items-end gap-3">
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Título da mensagem</p>
                  <Input
                    placeholder="Digite o título da mensagem..."
                    value={nameInput}
                    onChange={(event) => setNameInput(event.target.value)}
                    className="w-56"
                  />
                </div>
                <div className="space-y-1">
                  <p className="text-xs text-muted-foreground">Tipo de mensagem</p>
                  <select
                    className="h-10 w-48 rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                    value={messageTypeInput}
                    onChange={(event) => setMessageTypeInput(event.target.value as MessageType | "")}
                  >
                    <option value="">Todos</option>
                    {Object.entries(messageTypeLabel).map(([value, label]) => (
                      <option key={value} value={value}>
                        {label}
                      </option>
                    ))}
                  </select>
                </div>
                <Button
                  onClick={() => {
                    setNameFilter(nameInput.trim());
                    setMessageTypeFilter(messageTypeInput);
                    setPage(1);
                  }}
                >
                  Consultar
                </Button>
              </div>
              <div className="flex flex-wrap gap-2">
                <ImportBackupButton onImported={() => setPage(1)} />
                <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                  <Button onClick={() => setDialogOpen(true)}>Nova mensagem</Button>
                  <DialogContent className="max-w-2xl">
                    <DialogHeader>
                      <DialogTitle>Nova mensagem personalizada</DialogTitle>
                      <DialogDescription>Cadastre conteúdos reutilizáveis para seus fluxos.</DialogDescription>
                    </DialogHeader>
                <Form {...form}>
                  <form className="space-y-3" onSubmit={form.handleSubmit(handleSubmit)}>
                    <FormField
                      control={form.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Título</FormLabel>
                          <FormControl>
                            <Input placeholder="Mensagem de boas-vindas" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="message_type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipo</FormLabel>
                          <FormControl>
                            <select
                              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                              value={field.value}
                              onChange={field.onChange}
                            >
                              {Object.entries(messageTypeLabel).map(([value, label]) => (
                                <option key={value} value={value}>
                                  {label}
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
                      name="content"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Conteúdo</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Texto opcional" rows={4} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={form.control}
                      name="has_file"
                      render={() => (
                        <FormItem>
                          <FormLabel>Mídia (opcional)</FormLabel>
                          <FormControl>
                            <Input
                              type="file"
                              accept={accept}
                              disabled={messageType === "TEXT"}
                              onChange={(event) => {
                                const currentFile = event.target.files?.[0] ?? null;
                                if (!currentFile) {
                                  setFile(null);
                                  setHasFile(false);
                                  form.setError("has_file", { message: messageType === "TEXT" ? "" : "Envie um arquivo de mídia." });
                                  return;
                                }
                                if (!isFileValidForType(currentFile, messageType)) {
                                  setFile(null);
                                  setHasFile(false);
                                  form.setError("has_file", { message: "Formato de arquivo inválido para este tipo." });
                                  return;
                                }
                                form.clearErrors("has_file");
                                setFile(currentFile);
                                setHasFile(true);
                              }}
                            />
                          </FormControl>
                          {file ? <p className="text-xs text-muted-foreground">{file.name}</p> : null}
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={isPending}>
                      {isPending ? "Salvando..." : "Cadastrar mensagem"}
                    </Button>
                    {error ? <p className="text-sm text-destructive">Erro ao salvar mensagem.</p> : null}
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
            <Dialog open={editDialogOpen} onOpenChange={setEditDialogOpen}>
              <DialogContent className="max-w-2xl">
                <DialogHeader>
                  <DialogTitle>Editar mensagem personalizada</DialogTitle>
                  <DialogDescription>Atualize os dados conforme necessário.</DialogDescription>
                </DialogHeader>
                <Form {...editForm}>
                  <form className="space-y-3" onSubmit={editForm.handleSubmit(handleEditSubmit)}>
                    <FormField
                      control={editForm.control}
                      name="title"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Título</FormLabel>
                          <FormControl>
                            <Input placeholder="Mensagem de boas-vindas" {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="message_type"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Tipo</FormLabel>
                          <FormControl>
                            <select
                              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
                              value={field.value}
                              onChange={(event) => {
                                field.onChange(event);
                                setEditHasFile(false);
                                setEditFile(null);
                              }}
                            >
                              {Object.entries(messageTypeLabel).map(([value, label]) => (
                                <option key={value} value={value}>
                                  {label}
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
                      name="content"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Conteúdo</FormLabel>
                          <FormControl>
                            <Textarea placeholder="Texto opcional" rows={4} {...field} />
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <FormField
                      control={editForm.control}
                      name="has_file"
                      render={() => (
                        <FormItem>
                          <FormLabel>Mídia (opcional)</FormLabel>
                          <FormControl>
                            <Input
                              type="file"
                              accept={editAccept}
                              disabled={editMessageType === "TEXT"}
                              onChange={(event) => {
                                const currentFile = event.target.files?.[0] ?? null;
                                if (!currentFile) {
                                  setEditFile(null);
                                  setEditHasFile(false);
                                  editForm.setError("has_file", { message: editMessageType === "TEXT" ? "" : "Envie um arquivo de mídia." });
                                  return;
                                }
                                if (!isFileValidForType(currentFile, editMessageType)) {
                                  setEditFile(null);
                                  setEditHasFile(false);
                                  editForm.setError("has_file", { message: "Formato de arquivo inválido para este tipo." });
                                  return;
                                }
                                editForm.clearErrors("has_file");
                                setEditFile(currentFile);
                                setEditHasFile(true);
                              }}
                            />
                          </FormControl>
                          {editFile ? (
                            <p className="text-xs text-muted-foreground">{editFile.name}</p>
                          ) : editExistingFileName && editMessageType !== "TEXT" ? (
                            <p className="text-xs text-muted-foreground">Atual: {editExistingFileName}</p>
                          ) : null}
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                    <Button type="submit" className="w-full" disabled={updateMessage.isPending}>
                      {updateMessage.isPending ? "Salvando..." : "Salvar alterações"}
                    </Button>
                    {updateMessage.error ? <p className="text-sm text-destructive">Erro ao salvar mensagem.</p> : null}
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
              </div>
            </div>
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
                  data={messages}
                  columns={columns}
                  emptyMessage="Nenhuma mensagem cadastrada."
                  footer={
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Página {currentPage} de {totalPages}</span>
                      <div className="flex gap-2">
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setPage((prev) => Math.max(1, (data?.page ?? prev) - 1))}
                          disabled={currentPage <= 1}
                        >
                          Anterior
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => setPage((prev) => Math.min(totalPages, (data?.page ?? prev) + 1))}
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
          <DialogContent>
            <DialogHeader>
              <DialogTitle>{selectedMessage?.title}</DialogTitle>
              <DialogDescription>Detalhes da mensagem personalizada.</DialogDescription>
            </DialogHeader>
            {selectedMessage ? (
              <div className="space-y-3 text-sm">
                <div>
                  <p className="text-muted-foreground">Tipo</p>
                  <Badge variant="secondary">{messageTypeLabel[selectedMessage.message_type]}</Badge>
                </div>
                <div>
                  <p className="text-muted-foreground">Conteúdo</p>
                  <p className="break-words">{selectedMessage.content ?? "Sem conteúdo textual."}</p>
                </div>
                <div className="text-xs text-muted-foreground">
                  Atualizado em {new Date(selectedMessage.updated_at).toLocaleString("pt-BR")}
                </div>
                {getDownloadFileName(selectedMessage) ? (
                  <Button
                    variant="secondary"
                    onClick={handleDownload}
                    className="w-full"
                    disabled={selectedMessage.message_type === "TEXT"}
                  >
                    Baixar mídia
                  </Button>
                ) : null}
              </div>
            ) : null}
          </DialogContent>
        </Dialog>
      </AuthGate>
    </FeatureCard>
  );
}
