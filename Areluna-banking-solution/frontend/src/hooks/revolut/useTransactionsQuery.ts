"use client";
import { useQuery } from "@tanstack/react-query";
import { getTransactions } from "@/lib/api/services/revolut";
import { useMswReady } from "../useMswReady";

export function useRevolutTransactions(params: { account_id?: string; from?: string; to?: string; limit?: number }) {
  const mswReady = useMswReady();
  const enabled = process.env.NODE_ENV !== "development" ? true : mswReady;

  return useQuery({
    queryKey: ["revolut", "transactions", params],
    queryFn: async () => {
      const res = await getTransactions(params);
      if (!res.ok) throw res.error;
      return res.data!;
    },
    staleTime: 10_000,
    enabled,
  });
}