"use client";

import Image from "next/image";
import { useTheme } from "next-themes";
import { useEffect, useState } from "react";

type ThemeLogoProps = {
  width?: number;
  height?: number;
  priority?: boolean;
  className?: string;
};

export function ThemeLogo({ width = 300, height = 80, priority = false, className }: ThemeLogoProps) {
  const { theme, systemTheme } = useTheme();
  const [mounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  // Determina o tema atual (considera system theme também)
  const currentTheme = theme === "system" ? (systemTheme || "light") : theme;
  const isDark = currentTheme === "dark";

  // Evita flash de conteúdo incorreto durante hidratação
  if (!mounted) {
    return (
      <div className={className} style={{ width, height }}>
        {/* Placeholder durante carregamento */}
      </div>
    );
  }

  return (
    <Image
      src={isDark ? "/logo_dark.svg" : "/logo_light.svg"}
      alt="ZapFluxo Pro Logo"
      width={width}
      height={height}
      priority={priority}
      className={className}
      draggable="false"
    />
  );
}

