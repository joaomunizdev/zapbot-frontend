"use client";

import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactNode, useState } from "react";
import { ThemeProvider } from "next-themes";
import { AuthProvider } from "@/features/auth/context/auth-context";
import { ToastNotificationsProvider } from "@/components/ui/use-toast";

type ProvidersProps = {
  children: ReactNode;
};

export function Providers({ children }: ProvidersProps) {
  const [queryClient] = useState(
    () =>
      new QueryClient({
        defaultOptions: {
          queries: {
            refetchOnWindowFocus: false,
            retry: 1
          }
        }
      })
  );

  return (
    <ThemeProvider attribute="class" defaultTheme="system" enableSystem disableTransitionOnChange>
      <QueryClientProvider client={queryClient}>
        <ToastNotificationsProvider>
          <AuthProvider>{children}</AuthProvider>
        </ToastNotificationsProvider>
      </QueryClientProvider>
    </ThemeProvider>
  );
}
