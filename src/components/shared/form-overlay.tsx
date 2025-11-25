"use client";

import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

type FormOverlayProps = {
  show: boolean;
  message?: string;
  className?: string;
};

export function FormOverlay({ show, message, className }: FormOverlayProps) {
  if (!show) return null;
  return (
    <div className={cn("absolute inset-0 z-20 flex items-center justify-center rounded-2xl bg-background/80 backdrop-blur-sm", className)}>
      <div className="flex items-center gap-2 text-sm text-muted-foreground">
        <Loader2 className="h-4 w-4 animate-spin text-primary" />
        <span>{message ?? "Carregando..."}</span>
      </div>
    </div>
  );
}
