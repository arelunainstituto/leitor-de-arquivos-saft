"use client";
import { useQuery } from "@tanstack/react-query";
import { getAccounts } from "@/lib/api/services/revolut";
import { useMswReady } from "../useMswReady";

export function useRevolutAccounts() {
  const mswReady = useMswReady();
  const enabled = process.env.NODE_ENV !== "development" ? true : mswReady;

  return useQuery({
    queryKey: ["revolut", "accounts"],
    queryFn: async () => {
      const res = await getAccounts();
      if (!res.ok) throw res.error;
      return res.data!;
    },
    staleTime: 30_000,
    enabled,
  });
}