"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { ReactNode } from "react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { API_BASE_URL } from "@/lib/api-client";
import { useAuth } from "@/features/auth/context/auth-context";
import { cn } from "@/lib/utils";
import { ThemeToggle } from "@/components/theme/theme-toggle";

const links = [
  { href: "/dashboard/whatsapp", label: "WhatsApp" },
  { href: "/dashboard/instance", label: "Instância" },
  { href: "/dashboard/messages", label: "Mensagens Customizadas" },
  { href: "/dashboard/flows", label: "Flows" }
];

type DashboardShellProps = {
  children: ReactNode;
};

export function DashboardShell({ children }: DashboardShellProps) {
  const pathname = usePathname();
  const router = useRouter();
  const { logout } = useAuth();

  function handleLogout() {
    logout();
    router.replace("/");
  }

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="hidden w-64 flex-shrink-0 border-r bg-background/95 p-6 lg:flex lg:flex-col">
        <div>
          <p className="text-xs font-semibold uppercase tracking-[0.5em] text-primary">ZapBot</p>
          <p className="text-xl font-bold text-foreground">Painel</p>
        </div>
        <nav className="mt-8 flex flex-col gap-2">
          {links.map((link) => {
            const isActive = pathname?.startsWith(link.href);
            return (
              <Link
                key={link.href}
                href={link.href}
                className={cn(
                  "rounded-xl px-4 py-2 text-sm font-medium transition",
                  isActive ? "bg-primary text-primary-foreground shadow" : "text-muted-foreground hover:bg-muted/70"
                )}
              >
                {link.label}
              </Link>
            );
          })}
        </nav>
        <div className="mt-auto space-y-2">
          <ThemeToggle className="w-full" />
          <Badge variant="secondary" className="w-full justify-center text-xs">
            {API_BASE_URL}
          </Badge>
          <Button variant="outline" className="w-full" onClick={handleLogout}>
            Sair
          </Button>
        </div>
      </aside>
      <div className="flex w-full flex-1 flex-col">
        <header className="flex items-center justify-between gap-3 border-b bg-background/80 px-6 py-4 shadow-sm lg:hidden">
          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.5em] text-primary">ZapBot</p>
            <p className="text-lg font-bold text-foreground">Menu</p>
          </div>
          <div className="flex items-center gap-2">
            <ThemeToggle />
            <Button variant="outline" size="sm" onClick={handleLogout}>
              Sair
            </Button>
          </div>
        </header>
        <main className="flex-1 overflow-y-auto px-4 py-6 lg:px-10">
          <div className="mb-4 flex gap-2 overflow-x-auto lg:hidden">
            {links.map((link) => {
              const isActive = pathname?.startsWith(link.href);
              return (
                <Link
                  key={link.href}
                  href={link.href}
                  className={cn(
                    "flex-shrink-0 rounded-full px-4 py-2 text-sm font-medium",
                    isActive ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
                  )}
                >
                  {link.label}
                </Link>
              );
            })}
          </div>
          {children}
        </main>
      </div>
    </div>
  );
}
