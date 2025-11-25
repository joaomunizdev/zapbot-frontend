"use client";

import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Form, FormControl, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { useRegisterMutation } from "../hooks/use-register";
import { useToast } from "@/components/ui/use-toast";
import { FormOverlay } from "@/components/shared/form-overlay";

const registerSchema = z.object({
  first_name: z.string().min(1, "Informe o nome."),
  last_name: z.string().min(1, "Informe o sobrenome."),
  email: z.string().email("E-mail inválido."),
  phone: z.string().min(9, "Telefone inválido."),
  password: z.string().min(6, "Mínimo de 6 caracteres.")
});

type RegisterValues = z.infer<typeof registerSchema>;

export function RegisterCard() {
  const router = useRouter();
  const { mutateAsync, isPending, error, isSuccess } = useRegisterMutation();
  const { addToast } = useToast();
  const form = useForm<RegisterValues>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      first_name: "",
      last_name: "",
      email: "",
      phone: "",
      password: ""
    }
  });

  async function handleSubmit(values: RegisterValues) {
    try {
      await mutateAsync(values);
      addToast({
        title: "Usuário criado!",
        description: "Você já pode fazer login.",
        variant: "success"
      });
      router.replace("/");
    } catch (err) {
      addToast({
        title: "Não foi possível criar o usuário",
        description: err instanceof Error ? err.message : "Tente novamente.",
        variant: "destructive"
      });
    }
  }

  return (
    <Card className="border-none bg-card/90 shadow-xl">
      <CardHeader>
        <CardTitle className="text-2xl font-semibold">Criar conta</CardTitle>
        <p className="text-sm text-muted-foreground">Preencha seus dados para criar um acesso ao ZapBot.</p>
      </CardHeader>
      <CardContent>
        <div className="relative">
          <FormOverlay show={isPending} message="Criando usuário..." className="rounded-xl" />
          <Form {...form}>
            <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
            <div className="grid gap-4 md:grid-cols-2">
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
            </div>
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
                  <FormLabel>Telefone (com DDI)</FormLabel>
                  <FormControl>
                    <Input placeholder="5511999990000" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="password"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Senha</FormLabel>
                  <FormControl>
                    <Input type="password" placeholder="••••••••" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
              {error ? <p className="text-sm font-medium text-destructive">Não foi possível criar o usuário.</p> : null}
              {isSuccess ? <p className="text-sm font-medium text-primary">Usuário criado! Redirecionando...</p> : null}
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Criando..." : "Registrar"}
              </Button>
            </form>
          </Form>
        </div>
      </CardContent>
    </Card>
  );
}
