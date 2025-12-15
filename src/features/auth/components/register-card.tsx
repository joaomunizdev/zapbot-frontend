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
import { useRegisterMutation } from "../hooks/use-register";
import { useToast } from "@/components/ui/use-toast";
import { FormOverlay } from "@/components/shared/form-overlay";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";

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
  const { mutateAsync, isPending, error, isError } = useRegisterMutation();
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
    <div className="relative space-y-5">
      <FormOverlay show={isPending} message="Criando conta..." />
      <Form {...form}>
        <form className="space-y-4" onSubmit={form.handleSubmit(handleSubmit)}>
          <div className="grid gap-4 md:grid-cols-2">
            <FormField
              control={form.control}
              name="first_name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      placeholder="Nome"
                      autoComplete="given-name"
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
              name="last_name"
              render={({ field }) => (
                <FormItem>
                  <FormControl>
                    <Input
                      placeholder="Sobrenome"
                      autoComplete="family-name"
                      className="h-11 rounded-lg dark:border-zinc-800 dark:bg-zinc-800 text-sm placeholder:text-zinc-500 focus-visible:ring-emerald-500"
                      {...field}
                    />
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
                <FormControl>
                  <Input
                    type="email"
                    placeholder="Email"
                    autoComplete="email"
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
            name="phone"
            render={({ field }) => (
              <FormItem>
                <FormControl>
                  <Input
                    type="tel"
                    placeholder="Telefone (com DDI)"
                    autoComplete="tel"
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
                    autoComplete="new-password"
                    className="h-11 rounded-lg dark:border-zinc-800 dark:bg-zinc-800 text-sm placeholder:text-zinc-500 focus-visible:ring-emerald-500"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />

          <div className="space-y-3 pt-2">
            <Button
              type="submit"
              className="w-full h-11 rounded-lg text-sm font-semibold"
              disabled={isPending}
            >
              {isPending ? "Criando conta..." : "Registrar"}
            </Button>
            {isError ? (
              <Alert className="border-red-500/40 bg-red-500/5 text-red-200">
                <AlertTitle className="text-xs font-semibold">
                  Não foi possível criar a conta
                </AlertTitle>
                <AlertDescription className="text-[11px]">
                  {error instanceof Error
                    ? error.message
                    : "Verifique os dados e tente novamente."}
                </AlertDescription>
              </Alert>
            ) : null}
          </div>
        </form>
      </Form>
    </div>
  );
}
