"use client";

import { startTransition, useEffect, useState } from "react";
import { usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function PageLoader() {
  const pathname = usePathname();
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    startTransition(() => setLoading(true));
    const timeout = setTimeout(() => setLoading(false), 600);
    return () => clearTimeout(timeout);
  }, [pathname]);

  return (
    <div className="pointer-events-none fixed inset-x-0 top-0 z-50 h-1">
      <div
        className={cn(
          "h-full w-full origin-left rounded-full bg-primary transition duration-500",
          loading ? "scale-x-100 opacity-100" : "scale-x-0 opacity-0"
        )}
      />
    </div>
  );
}
