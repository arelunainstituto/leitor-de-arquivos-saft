import { useQuery } from "@tanstack/react-query";
import { RevolutClient } from "@/lib/revolut/client";
import { useMswReady } from "@/hooks/useMswReady";

export function useBalanceQuery(accountId?: string) {
  const mswReady = useMswReady();
  return useQuery({
    queryKey: ["revolut", "balance", accountId],
    queryFn: () => {
      if (!accountId) throw new Error("Missing accountId");
      return RevolutClient.getBalance(accountId);
    },
    enabled: mswReady && !!accountId,
    staleTime: 30_000,
  });
}