"use client";
import { useEffect, useState } from "react";
import { useMswReady } from "@/hooks/useMswReady";

export default function ApiStatus() {
  const [status, setStatus] = useState<"checking" | "online" | "offline">("checking");
  const mswReady = useMswReady();

  useEffect(() => {
    // Wait for MSW to be ready in development to avoid net::ERR_FAILED when backend is down
    if (process.env.NODE_ENV === "development" && !mswReady) return;

    const controller = new AbortController();
    const base = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";
    fetch(`${base}/health`, { signal: controller.signal })
      .then(async (res) => {
        if (res.ok) {
          const text = await res.text();
          setStatus(text.trim() === "ok" ? "online" : "offline");
        } else {
          setStatus("offline");
        }
      })
      .catch(() => setStatus("offline"));

    return () => controller.abort();
  }, [mswReady]);

  const color =
    status === "online"
      ? "text-green-600"
      : status === "offline"
      ? "text-red-600"
      : "text-neutral-500";

  return (
    <div className={`text-xs ${color}`}>
      Backend: {status === "checking" ? "verificando…" : status}
    </div>
  );
}