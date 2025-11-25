"use client";

import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { FeatureCard } from "@/features/shared/components/feature-card";
import { AuthGate } from "@/features/auth/components/auth-gate";
import { useCreateUserMutation, useUsersQuery } from "../hooks/use-users";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";

const userSchema = z.object({
  first_name: z.string().min(1, "Obrigatório."),
  last_name: z.string().min(1, "Obrigatório."),
  email: z.string().email("E-mail inválido."),
  phone: z.string().min(8, "Telefone inválido."),
  password: z.string().min(6, "Mínimo de 6 caracteres."),
  is_active: z.boolean()
});

type UserFormValues = z.infer<typeof userSchema>;

export function UserManagement() {
  const { data, isLoading, isError } = useUsersQuery();
  const { mutateAsync, isPending, error } = useCreateUserMutation();
  const form = useForm<UserFormValues>({
    resolver: zodResolver(userSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      password: "",
      is_active: true
    }
  });

  async function handleSubmit(values: UserFormValues) {
    await mutateAsync(values);
    form.reset({ ...values, password: "" });
  }

  return (
    <FeatureCard title="Usuários" description="Cadastre e visualize os usuários do ZapBot.">
      <AuthGate>
        <div className="grid gap-6 lg:grid-cols-[1.5fr_1fr]">
          <div className="rounded-2xl border bg-muted/30 p-4">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground">Lista de usuários</h3>
            {isLoading ? (
              <div className="space-y-3">
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
                <Skeleton className="h-10 w-full" />
              </div>
            ) : isError ? (
              <Alert>
                <AlertDescription>Não foi possível carregar os usuários.</AlertDescription>
              </Alert>
            ) : (
              <ScrollArea className="h-[320px] pr-4">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead>Nome</TableHead>
                      <TableHead>E-mail</TableHead>
                      <TableHead>Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {data?.map((user) => (
                      <TableRow key={user.id}>
                        <TableCell>
                          <div className="font-semibold">{user.first_name} {user.last_name}</div>
                          <span className="text-xs text-muted-foreground">{user.phone}</span>
                        </TableCell>
                        <TableCell className="text-sm">{user.email}</TableCell>
                        <TableCell>
                          <Badge variant={user.is_active ? "default" : "secondary"}>{user.is_active ? "Ativo" : "Inativo"}</Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </ScrollArea>
            )}
          </div>

          <div className="rounded-2xl border bg-card/70 p-4 shadow-inner">
            <h3 className="mb-3 text-sm font-semibold uppercase tracking-widest text-muted-foreground">Criar usuário</h3>
            <Form {...form}>
              <form className="space-y-3" onSubmit={form.handleSubmit(handleSubmit)}>
                <FormField
                  control={form.control}
                  name="first_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Nome</FormLabel>
                      <FormControl>
                        <Input placeholder="Maria" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="last_name"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Sobrenome</FormLabel>
                      <FormControl>
                        <Input placeholder="Oliveira" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="email"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>E-mail</FormLabel>
                      <FormControl>
                        <Input type="email" placeholder="maria@zapbot.com" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="phone"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Telefone</FormLabel>
                      <FormControl>
                        <Input placeholder="11999990000" {...field} />
                      </FormControl>
                      <FormDescription>Use somente números.</FormDescription>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="password"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Senha temporária</FormLabel>
                      <FormControl>
                        <Input type="password" placeholder="•••••••" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="is_active"
                  render={({ field }) => (
                    <FormItem className="flex flex-row items-center justify-between space-y-0 rounded-xl border bg-background/40 px-3 py-2">
                      <div className="space-y-0.5">
                        <FormLabel>Usuário ativo</FormLabel>
                        <FormDescription>Controle o acesso imediatamente.</FormDescription>
                      </div>
                      <FormControl>
                        <Switch checked={field.value} onCheckedChange={field.onChange} />
                      </FormControl>
                    </FormItem>
                  )}
                />

                <Button type="submit" className="w-full" disabled={isPending}>
                  {isPending ? "Salvando..." : "Criar usuário"}
                </Button>
                {error ? (
                  <Alert>
                    <AlertDescription>{error instanceof Error ? error.message : "Erro ao salvar."}</AlertDescription>
                  </Alert>
                ) : null}
              </form>
            </Form>
          </div>
        </div>
      </AuthGate>
    </FeatureCard>
  );
}
