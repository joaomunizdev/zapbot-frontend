"use client";

import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Form, FormControl, FormDescription, FormField, FormItem, FormLabel, FormMessage } from "@/components/ui/form";
import { FeatureCard } from "@/features/shared/components/feature-card";
import { useLoginMutation } from "../hooks/use-login";
import { useAuth } from "../context/auth-context";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { FormOverlay } from "@/components/shared/form-overlay";
import { useToast } from "@/components/ui/use-toast";

const loginSchema = z.object({
  username: z.string().min(1, "Informe o usuário."),
  password: z.string().min(1, "Informe a senha.")
});

type LoginFormValues = z.infer<typeof loginSchema>;

export function LoginCard() {
  const router = useRouter();
  const form = useForm<LoginFormValues>({
    resolver: zodResolver(loginSchema),
    defaultValues: { username: "", password: "" }
  });
  const { mutateAsync, isPending, isError, error } = useLoginMutation();
  const { login } = useAuth();
  const { addToast } = useToast();

  async function handleSubmit(values: LoginFormValues) {
    try {
      const result = await mutateAsync(values);
      login({ 
        accessToken: result.access_token, 
        refreshToken: result.refresh_token,
        tokenType: result.token_type 
      });
      form.reset({ ...values, password: "" });
      addToast({
        title: "Bem-vindo!",
        description: "Login realizado com sucesso.",
        variant: "success"
      });
      router.replace("/dashboard/whatsapp");
    } catch (err) {
      addToast({
        title: "Falha ao autenticar",
        description: err instanceof Error ? err.message : "Não foi possível gerar o token.",
        variant: "destructive"
      });
    }
  }

  return (
    <FeatureCard title="Autenticação">
      <div className="relative">
        <FormOverlay show={isPending} message="Autenticando..." />
        <Form {...form}>
          <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Usuário ou e-mail</FormLabel>
                <FormControl>
                  <Input placeholder="contato@empresa.com" autoComplete="username" {...field} />
                </FormControl>
                <FormDescription>Credencial cadastrada na API.</FormDescription>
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
                  <Input type="password" placeholder="••••••••" autoComplete="current-password" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

            <div className="space-y-3">
              <Button type="submit" className="w-full" disabled={isPending}>
                {isPending ? "Conectando..." : "Entrar"}
              </Button>
              {isError ? (
                <Alert>
                  <AlertTitle>Não foi possível autenticar</AlertTitle>
                  <AlertDescription>{error instanceof Error ? error.message : "Credenciais inválidas."}</AlertDescription>
                </Alert>
              ) : null}
            </div>
          </form>
        </Form>
      </div>
    </FeatureCard>
  );
}
