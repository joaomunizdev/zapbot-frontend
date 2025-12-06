"use client";

import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { API_BASE_URL } from "@/lib/api-client";
import { useAuth } from "@/features/auth/context/auth-context";

type AppShellProps = {
  children: ReactNode;
};

export function AppShell({ children }: AppShellProps) {
  const { isAuthenticated, logout } = useAuth();

  return (
    <div className="mx-auto flex min-h-screen w-full max-w-7xl flex-col gap-6 p-6 lg:p-10">
      <header className="flex flex-col gap-4 rounded-3xl border bg-card/80 p-6 shadow-sm lg:flex-row lg:items-center lg:justify-between">
        <div>
          <p className="text-sm font-semibold uppercase tracking-[0.3em] text-primary">ZapBot</p>
          <h1 className="text-3xl font-bold tracking-tight text-foreground">Painel de automações</h1>
          <p className="text-sm text-muted-foreground">Gerencie usuários, mensagens e integrações Evolution API em um só lugar.</p>
        </div>
        <div className="flex items-center gap-3">
          <Badge variant="secondary" className="text-xs">
            {API_BASE_URL}
          </Badge>
          {isAuthenticated ? (
            <Button variant="outline" className="text-xs" onClick={logout}>
              Sair
            </Button>
          ) : null}
        </div>
      </header>
      <Separator />
      <main className="flex flex-1 flex-col gap-6 pb-10">{children}</main>
    </div>
  );
}
