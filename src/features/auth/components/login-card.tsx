"use client";

import { useRouter } from "next/navigation";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "@/components/ui/form";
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
    <div className="relative space-y-5">
      <FormOverlay show={isPending} message="Autenticando..." />
      <Form {...form}>
        <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <FormField
            control={form.control}
            name="username"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    placeholder="Email"
                    autoComplete="username"
                    className="h-11 rounded-lg dark:border-zinc-800 dark:bg-zinc-800 text-sm placeholder:text-zinc-500 focus-visible:ring-emerald-500"
                    {...field}
                  />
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
                <FormControl>
                  <Input
                    type="password"
                    placeholder="Senha"
                    autoComplete="current-password"
                    className="h-11 rounded-lg dark:border-zinc-800 dark:bg-zinc-800 text-sm placeholder:text-zinc-500 focus-visible:ring-emerald-500"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="flex justify-end">
            <button
              type="button"
              className="text-xs font-medium text-zinc-500 hover:text-[#16A249] hover:underline"
            >
              Esqueceu a senha?
            </button>
          </div>

          <div className="space-y-3 pt-2">
            <Button
              type="submit"
              className="w-full h-11 rounded-lg text-sm font-semibold"
              disabled={isPending}
            >
              {isPending ? "Conectando..." : "Entrar"}
            </Button>
            {isError ? (
              <Alert className="border-red-500/40 bg-red-500/5 text-red-200">
                <AlertTitle className="text-xs font-semibold">
                  Não foi possível autenticar
                </AlertTitle>
                <AlertDescription className="text-[11px]">
                  {error instanceof Error
                    ? error.message
                    : "Credenciais inválidas."}
                </AlertDescription>
              </Alert>
            ) : null}
          </div>
        </form>
      </Form>
    </div>
  );
}
