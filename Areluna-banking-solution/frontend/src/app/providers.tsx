"use client";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import { useEffect, useState } from "react";
import { ThemeProvider } from "@/contexts/theme-context";
import { ToastProvider } from "@/components/ui/toast";

const startMsw = async () => {
  const { worker } = await import("../mocks/browser");
  await worker.start({
    onUnhandledRequest: "bypass",
    serviceWorker: { url: "/mockServiceWorker.js" },
  });
  (window as any).__MSW_READY = true;
  // Notify listeners that MSW is ready
  window.dispatchEvent(new Event("msw-ready"));
};

// Start MSW as early as possible in development to avoid initial network errors
if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
  // eslint-disable-next-line @typescript-eslint/no-floating-promises
  startMsw().catch(() => {});
}

function MSWBoot() {
  useEffect(() => {
    if (process.env.NODE_ENV === "development" && typeof window !== "undefined") {
      // eslint-disable-next-line @typescript-eslint/no-floating-promises
      startMsw().catch(() => {});
    }
  }, []);
  return null;
}

export default function Providers({ children }: { children: React.ReactNode }) {
  const [client] = useState(
    () => new QueryClient({
      defaultOptions: {
        queries: {
          retry: 2,
          refetchOnWindowFocus: false,
        },
        mutations: { retry: 1 },
      },
    })
  );

  return (
    <QueryClientProvider client={client}>
      <ThemeProvider>
        <ToastProvider>
          <MSWBoot />
          {children}
          <ReactQueryDevtools initialIsOpen={false} />
        </ToastProvider>
      </ThemeProvider>
    </QueryClientProvider>
  );
}