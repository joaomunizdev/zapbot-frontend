import type { Metadata } from "next";
import Script from "next/script";
import { Inter } from "next/font/google";
import "./globals.css";
import { cn } from "@/lib/utils";
import { Providers } from "@/providers/providers";
import { PageLoader } from "@/features/layout/components/page-loader";

const inter = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
  title: "ZapFluxo Pro",
  description:
    "Interface simples para gerenciar mensagens automáticas via Evolution API",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="pt-br" suppressHydrationWarning>
      <head>
        <Script id="polyfill-randomuuid" strategy="beforeInteractive">
          {`(function(){
            if (typeof globalThis.crypto === 'undefined') globalThis.crypto = {};
            if (typeof globalThis.crypto.randomUUID !== 'function') {
              (function(){
                var getRand = (globalThis.crypto && globalThis.crypto.getRandomValues) ? 
                  function(buf){ return globalThis.crypto.getRandomValues(buf); } :
                  function(buf){ for(var i=0;i<buf.length;i++) buf[i]=Math.floor(Math.random()*256); return buf; };
                globalThis.crypto.randomUUID = function randomUUID() {
                  var bytes = new Uint8Array(16);
                  getRand(bytes);
                  bytes[6] = (bytes[6] & 0x0f) | 0x40;
                  bytes[8] = (bytes[8] & 0x3f) | 0x80;
                  var hex = Array.from(bytes).map(function(b){return b.toString(16).padStart(2,'0');}).join('');
                  return hex.substr(0,8) + '-' + hex.substr(8,4) + '-' + hex.substr(12,4) + '-' + hex.substr(16,4) + '-' + hex.substr(20,12);
                };
              })();
            }
          })();`}
        </Script>
      </head>
      <body className={cn(inter.className, "min-h-screen bg-muted/40")} suppressHydrationWarning>
        <Providers>
          <PageLoader />
          {children}
        </Providers>
      </body>
    </html>
  );
}
