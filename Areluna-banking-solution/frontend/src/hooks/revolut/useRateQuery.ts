"use client";
import { useQuery } from "@tanstack/react-query";
import { getRate } from "@/lib/api/services/revolut";

function isMswReady() {
  if (typeof window === "undefined") return true; // SSR or test
  if (process.env.NODE_ENV !== "development") return true; // production
  return Boolean((window as any).__MSW_READY);
}

export function useRevolutRate(pair: string) {
  return useQuery({
    queryKey: ["revolut", "rate", pair],
    queryFn: async () => {
      const res = await getRate(pair);
      if (!res.ok) throw res.error;
      return res.data!;
    },
    staleTime: 5_000,
    enabled: Boolean(pair) && isMswReady(),
  });
}