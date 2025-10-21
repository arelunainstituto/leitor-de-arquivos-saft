import { useQuery } from "@tanstack/react-query";
import { RevolutClient } from "@/lib/revolut/client";
import { useMswReady } from "@/hooks/useMswReady";

export function useAccountsQuery() {
  const mswReady = useMswReady();
  return useQuery({
    queryKey: ["revolut", "accounts"],
    queryFn: () => RevolutClient.getAccounts(),
    enabled: mswReady,
    staleTime: 60_000,
  });
}