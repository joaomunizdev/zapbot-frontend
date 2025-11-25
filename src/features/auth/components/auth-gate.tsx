"use client";

import { ReactNode } from "react";
import { useAuth } from "../context/auth-context";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Skeleton } from "@/components/ui/skeleton";
import { Lock } from "lucide-react";

type AuthGateProps = {
  children: ReactNode;
  title?: string;
  description?: string;
};

export function AuthGate({ children, title = "Área protegida", description = "Faça login para liberar esta funcionalidade." }: AuthGateProps) {
  const { isAuthenticated, isBootstrapped } = useAuth();

  if (!isBootstrapped) {
    return <Skeleton className="h-32 w-full rounded-2xl" />;
  }

  if (!isAuthenticated) {
    return (
      <Alert className="flex items-start gap-3">
        <Lock className="mt-0.5 h-5 w-5 text-muted-foreground" />
        <div>
          <AlertTitle>{title}</AlertTitle>
          <AlertDescription>{description}</AlertDescription>
        </div>
      </Alert>
    );
  }

  return <>{children}</>;
}
