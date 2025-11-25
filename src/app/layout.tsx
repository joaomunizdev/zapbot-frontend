import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Providers } from "@/providers/providers";
import { PageLoader } from "@/features/layout/components/page-loader";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ZapBot",
  description: "Interface simples para gerenciar mensagens automáticas via Evolution API"
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-br" suppressHydrationWarning>
      <body className={cn(inter.className, "min-h-screen bg-muted/40")}>
        <Providers>
          <PageLoader />
          {children}
        </Providers>
      </body>
    </html>
  );
}
