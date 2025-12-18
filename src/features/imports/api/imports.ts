import { apiRequest } from "@/lib/api-client";

export type ImportBackupResponse = {
  invalid_items?: unknown[];
  message?: string;
};

export function importBackup(file: File, instanceName: string, token: string, tokenType: string) {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("instance_name", instanceName);

  return apiRequest<ImportBackupResponse>("/imports/backup", {
    method: "POST",
    body: formData,
    token,
    tokenType
  });
}
