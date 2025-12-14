import Link from "next/link";
import { LoginCard } from "@/features/auth/components/login-card";
import { Button } from "@/components/ui/button";
import { ThemeToggle } from "@/components/theme/theme-toggle";
import { ThemeLogo } from "@/components/theme/theme-logo";

export default function HomePage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-muted/40 px-6 py-12">
      <div className="grid w-full max-w-5xl gap-10 rounded-3xl border bg-background/90 p-8 shadow-xl lg:grid-cols-2">
        <div className="flex justify-end lg:hidden">
          <ThemeToggle />
        </div>
        <div className="space-y-6">
          <div className="flex justify-center lg:justify-start">
            <ThemeLogo width={300} height={80} priority />
          </div>
          <div>
            <p className="mt-2 text-sm text-muted-foreground">
              Centralize a criação de mensagens e fluxos de atendimento no WhatsApp. Faça login para começar ou crie um usuário em poucos segundos.
            </p>
          </div>
          <Button asChild variant="secondary" className="w-fit">
            <Link href="/register">Criar novo usuário</Link>
          </Button>
          <div className="hidden lg:block">
            <ThemeToggle />
          </div>
        </div>
        <LoginCard />
      </div>
    </div>
  );
}
