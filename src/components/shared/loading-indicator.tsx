"use client";

import { Loader2 } from "lucide-react";

type LoadingIndicatorProps = {
  message?: string;
};

export function LoadingIndicator({ message }: LoadingIndicatorProps) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-background/60 backdrop-blur-sm">
      <div className="flex items-center gap-3 rounded-2xl border bg-card px-6 py-4 shadow-lg">
        <Loader2 className="h-5 w-5 animate-spin text-primary" />
        <p className="text-sm font-medium text-muted-foreground">{message ?? "Carregando..."}</p>
      </div>
    </div>
  );
}
