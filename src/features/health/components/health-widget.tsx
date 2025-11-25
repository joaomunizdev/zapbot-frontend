"use client";

import { Activity, CheckCircle2, RefreshCcw } from "lucide-react";
import { FeatureCard } from "@/features/shared/components/feature-card";
import { useHealthQuery } from "../hooks/use-health";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

export function HealthWidget() {
  const { data, isLoading, refetch, isFetching } = useHealthQuery();

  return (
    <FeatureCard
      title="Status da API"
      description="Monitora a disponibilidade do backend em tempo real."
      actionSlot={
        <Button size="sm" variant="ghost" onClick={() => refetch()} disabled={isFetching}>
          <RefreshCcw className="mr-2 h-4 w-4" />
          Atualizar
        </Button>
      }
    >
      {isLoading ? (
        <div className="space-y-3">
          <Skeleton className="h-8 w-full" />
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-4 w-24" />
        </div>
      ) : (
        <div className="flex flex-col gap-3">
          <div className="flex items-center gap-3 rounded-2xl bg-primary/10 p-4 text-primary">
            <CheckCircle2 className="h-6 w-6" />
            <div>
              <p className="text-xs uppercase tracking-[0.2em]">Disponibilidade</p>
              <p className="text-lg font-semibold">{data?.message ?? "Indisponível"}</p>
            </div>
          </div>

          <div className="flex flex-wrap gap-3">
            <Badge variant="secondary" className="gap-2">
              <Activity className="h-4 w-4" />
              Status: {data?.status ?? "DESCONHECIDO"}
            </Badge>
            <Badge variant="outline" className="gap-2 text-xs">
              Versão {data?.version ?? "—"}
            </Badge>
          </div>
        </div>
      )}
    </FeatureCard>
  );
}
