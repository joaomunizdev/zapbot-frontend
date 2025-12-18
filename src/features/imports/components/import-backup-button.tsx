import { useMemo, useRef, useState } from "react";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useImportBackupMutation } from "../hooks/use-import-backup";
import { useInstancesQuery } from "@/features/evolution/hooks/use-evolution";
import { downloadInvalidItemsXlsx } from "@/lib/export-xlsx";
import { useToast } from "@/components/ui/use-toast";

type ImportBackupButtonProps = {
  onImported?: () => void;
};

export function ImportBackupButton({ onImported }: ImportBackupButtonProps) {
  const { data: instances } = useInstancesQuery();
  const importBackup = useImportBackupMutation();
  const [dialogOpen, setDialogOpen] = useState(false);
  const [instanceName, setInstanceName] = useState("");
  const [file, setFile] = useState<File | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const { addToast } = useToast();

  const instanceOptions = useMemo(() => instances?.map((instance) => instance.instance_name) ?? [], [instances]);

  const canSubmit = Boolean(instanceName && file && !importBackup.isPending);

  async function handleSubmit() {
    if (!file || !instanceName || importBackup.isPending) return;
    const response = await importBackup.mutateAsync({ file, instanceName });
    if (response?.invalid_items?.length) {
      downloadInvalidItemsXlsx(response.invalid_items as Record<string, unknown>[], "erros-importacao.xlsx");
      addToast({
        title: "Importação incompleta",
        description: "Baixe o relatório de itens inválidos.",
        variant: "destructive"
      });
    }
    if (onImported) onImported();
    setDialogOpen(false);
    setFile(null);
    setInstanceName("");
    if (fileInputRef.current) {
      fileInputRef.current.value = "";
    }
  }

  return (
    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
      <Button variant="secondary" onClick={() => setDialogOpen(true)} disabled={importBackup.isPending}>
        Importar backup ZAP Voice
      </Button>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <DialogTitle>Importar backup ZAP Voice</DialogTitle>
          <DialogDescription>Envie o arquivo .json e selecione a instância.</DialogDescription>
        </DialogHeader>
        <div className="space-y-3">
          <div className="space-y-1">
            <label className="text-sm font-medium">Instância</label>
            <select
              className="h-10 w-full rounded-md border border-input bg-background px-3 text-sm focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
              value={instanceName}
              onChange={(event) => setInstanceName(event.target.value)}
            >
              <option value="">Selecione</option>
              {instanceOptions.map((name) => (
                <option key={name} value={name}>
                  {name}
                </option>
              ))}
            </select>
          </div>
          <div className="space-y-1">
            <label className="text-sm font-medium">Arquivo (.json)</label>
            <Input
              ref={fileInputRef}
              type="file"
              accept=".json,application/json"
              onChange={(event) => {
                const current = event.target.files?.[0] ?? null;
                setFile(current);
              }}
            />
            {file ? <p className="text-xs text-muted-foreground">{file.name}</p> : null}
          </div>
          <Button onClick={handleSubmit} className="w-full" disabled={!canSubmit}>
            {importBackup.isPending ? "Enviando..." : "Importar"}
          </Button>
        </div>
      </DialogContent>
    </Dialog>
  );
}
