import { useInfiniteQuery, useQueryClient } from "@tanstack/react-query";
import { RevolutClient } from "@/lib/revolut/client";
import { useMswReady } from "@/hooks/useMswReady";

export function useTransactionsInfiniteQuery(filters?: { account_id?: string; limit?: number }) {
  const mswReady = useMswReady();
  return useInfiniteQuery({
    queryKey: ["revolut", "transactions", filters],
    enabled: mswReady,
    initialPageParam: undefined as string | undefined,
    queryFn: ({ pageParam }) => RevolutClient.getTransactions({ account_id: filters?.account_id, cursor: pageParam, limit: filters?.limit ?? 20 }),
    getNextPageParam: (lastPage) => lastPage.next_cursor ?? undefined,
    staleTime: 15_000,
    select: (data) => ({
      pages: data.pages.map((p) => ({ ...p, items: p.items.sort((a, b) => (a.created_at > b.created_at ? -1 : 1)) })),
      pageParams: data.pageParams,
    }),
  });
}

export function useTransactionsExporter() {
  const client = useQueryClient();
  const exportJSON = () => {
    const data = client.getQueriesData({ queryKey: ["revolut", "transactions"] });
    const items = [] as any[];
    for (const [, value] of data) {
      const pages = (value as any)?.pages || [];
      for (const p of pages) items.push(...(p.items || []));
    }
    const blob = new Blob([JSON.stringify(items, null, 2)], { type: "application/json" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions-${new Date().toISOString()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };
  const exportCSV = () => {
    const data = client.getQueriesData({ queryKey: ["revolut", "transactions"] });
    const items = [] as any[];
    for (const [, value] of data) {
      const pages = (value as any)?.pages || [];
      for (const p of pages) items.push(...(p.items || []));
    }
    const header = ["id", "created_at", "type", "state", "amount", "currency", "description"].join(",");
    const rows = items.map((i) => [i.id, i.created_at, i.type, i.state, i.amount, i.currency, JSON.stringify(i.description || "")].join(","));
    const blob = new Blob([header + "\n" + rows.join("\n")], { type: "text/csv" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `transactions-${new Date().toISOString()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };
  return { exportJSON, exportCSV };
}