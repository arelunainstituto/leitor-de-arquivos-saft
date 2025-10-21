"use client";
import { useEffect, useState } from "react";

export function useMswReady(): boolean {
  const [ready, setReady] = useState<boolean>(() => {
    if (typeof window === "undefined") return false; // SSR: disable to avoid hydration mismatch
    if (process.env.NODE_ENV !== "development") return true; // In prod, no MSW gating
    return Boolean((window as any).__MSW_READY);
  });

  useEffect(() => {
    if (typeof window === "undefined") return;
    if (process.env.NODE_ENV !== "development") return;

    const onReady = () => setReady(true);
    // If already ready, ensure state
    if ((window as any).__MSW_READY) setReady(true);
    window.addEventListener("msw-ready", onReady);
    return () => window.removeEventListener("msw-ready", onReady);
  }, []);

  return ready;
}