"use client";

import { ReactNode, useEffect } from "react";
import { useRouter } from "next/navigation";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "../context/auth-context";

type ProtectedProps = {
  children: ReactNode;
};

export function Protected({ children }: ProtectedProps) {
  const { isAuthenticated, isBootstrapped } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (isBootstrapped && !isAuthenticated) {
      router.replace("/");
    }
  }, [isAuthenticated, isBootstrapped, router]);

  if (!isBootstrapped) {
    return <Skeleton className="h-screen w-full" />;
  }

  if (!isAuthenticated) {
    return null;
  }

  return <>{children}</>;
}
