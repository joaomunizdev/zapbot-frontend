import Link from "next/link";
import { RegisterCard } from "@/features/auth/components/register-card";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";

export default function RegisterPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/50 px-6 py-12">
      <div className="grid w-full max-w-5xl gap-10 rounded-3xl border bg-background/90 p-8 shadow-xl lg:grid-cols-2">
        <div className="flex justify-end lg:hidden">
          <ThemeToggle />
        </div>
        <div className="space-y-6">
          <p className="text-xs font-semibold uppercase tracking-[0.8em] text-primary">ZapBot</p>
          <div>
            <h1 className="text-3xl font-bold text-foreground">Criar usuário</h1>
            <p className="mt-2 text-sm text-muted-foreground">
              Cadastre um usuário para poder acessar o painel do ZapBot e gerenciar suas automações.
            </p>
          </div>
          <Button asChild variant="outline" className="w-fit">
            <Link href="/">Voltar para o login</Link>
          </Button>
          <div className="hidden lg:block">
            <ThemeToggle />
          </div>
        </div>
        <RegisterCard />
      </div>
    </div>
  );
}
