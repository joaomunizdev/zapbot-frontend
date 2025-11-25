"use client";

import { useEffect, useMemo, useState } from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FeatureCard } from "@/features/shared/components/feature-card";
import { AuthGate } from "@/features/auth/components/auth-gate";
import { useCreateCustomMessageMutation, useCustomMessagesQuery } from "../hooks/use-custom-messages";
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

const customMessageSchema = z.object({
  title: z.string().min(1, "Informe um título."),
  message_type: z.enum(["TEXT", "IMAGE", "VIDEO", "AUDIO", "DOCUMENT"]),
  content: z.string().optional()
});

type CustomMessageFormValues = z.infer<typeof customMessageSchema>;

const messageDefaults: CustomMessageFormValues = {
  title: "",
  message_type: "TEXT",
  content: ""
};

const messageTypeLabel: Record<MessageType, string> = {
  TEXT: "Texto",
  IMAGE: "Imagem",
  VIDEO: "Vídeo",
  AUDIO: "Áudio",
  DOCUMENT: "Documento"
};

export function CustomMessagesPanel() {
  const { data, isLoading } = useCustomMessagesQuery();
  const { mutateAsync, isPending, error } = useCreateCustomMessageMutation();
  const [file, setFile] = useState<File | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);
  const [selectedMessage, setSelectedMessage] = useState<CustomMessage | null>(null);
  const [page, setPage] = useState(1);
  const pageSize = 6;
  const form = useForm<CustomMessageFormValues>({
    resolver: zodResolver(customMessageSchema),
    defaultValues: messageDefaults
  });

  const orderedMessages = useMemo(() => {
    if (!data) return [];
    return [...data].sort((a, b) => a.title.localeCompare(b.title));
  }, [data]);

  const totalPages = Math.max(1, Math.ceil(orderedMessages.length / pageSize));
  const pagedMessages = orderedMessages.slice((page - 1) * pageSize, page * pageSize);

  useEffect(() => {
    if (page > totalPages) {
      setPage(totalPages);
    }
  }, [totalPages, page]);

  const columns = useMemo<ColumnDef<CustomMessage>[]>(() => {
    return [
      {
        header: "Título",
        accessorKey: "title",
        cell: ({ row }) => <span className="font-semibold">{row.original.title}</span>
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
          <span className="max-w-xs truncate text-sm text-muted-foreground">
            {row.original.content ?? <span className="text-xs italic text-muted-foreground">Sem conteúdo textual.</span>}
          </span>
        )
      },
      {
        header: "Atualizado em",
        accessorKey: "updated_at",
        cell: ({ row }) => <span className="text-xs text-muted-foreground">{new Date(row.original.updated_at).toLocaleString("pt-BR")}</span>
      },
      {
        id: "actions",
        header: "",
        cell: ({ row }) => (
          <div className="text-right">
            <Button
              variant="ghost"
              size="sm"
              onClick={() => {
                setSelectedMessage(row.original);
                setViewDialogOpen(true);
              }}
            >
              Visualizar
            </Button>
          </div>
        )
      }
    ];
  }, []);

  async function handleSubmit(values: CustomMessageFormValues) {
    let fileName: string | undefined;
    let fileBase64: string | undefined;

    if (file) {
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
    } finally {
      setFile(null);
      form.reset(messageDefaults);
      setDialogOpen(false);
    }
  }

  return (
    <FeatureCard title="Mensagens personalizadas" description="Estruture conteúdos reutilizáveis para fluxos e envios manuais.">
      <AuthGate>
        <div className="space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-muted-foreground">Mensagens disponíveis</p>
            </div>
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
                    <div className="space-y-1">
                      <p className="text-sm font-medium text-muted-foreground">Mídia (opcional)</p>
                      <Input
                        type="file"
                        onChange={(event) => {
                          const currentFile = event.target.files?.[0] ?? null;
                          setFile(currentFile);
                        }}
                      />
                      {file ? <p className="text-xs text-muted-foreground">{file.name}</p> : null}
                    </div>
                    <Button type="submit" className="w-full" disabled={isPending}>
                      {isPending ? "Salvando..." : "Cadastrar mensagem"}
                    </Button>
                    {error ? <p className="text-sm text-destructive">Erro ao salvar mensagem.</p> : null}
                  </form>
                </Form>
              </DialogContent>
            </Dialog>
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
                  data={pagedMessages}
                  columns={columns}
                  emptyMessage="Nenhuma mensagem cadastrada."
                  footer={
                    <div className="flex items-center justify-between text-sm text-muted-foreground">
                      <span>Página {page} de {totalPages}</span>
                      <div className="flex gap-2">
                        <Button variant="ghost" size="sm" onClick={() => setPage((prev) => Math.max(1, prev - 1))} disabled={page === 1}>
                          Anterior
                        </Button>
                        <Button variant="ghost" size="sm" onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))} disabled={page === totalPages}>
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
              </div>
            ) : null}
          </DialogContent>
        </Dialog>
      </AuthGate>
    </FeatureCard>
  );
}
