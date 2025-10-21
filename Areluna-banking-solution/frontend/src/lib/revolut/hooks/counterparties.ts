import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RevolutClient } from "@/lib/revolut/client";
import { Counterparty } from "@/lib/revolut/schemas";
import { useMswReady } from "@/hooks/useMswReady";

export function useCounterpartiesQuery() {
  const mswReady = useMswReady();
  return useQuery({
    queryKey: ["revolut", "counterparties"],
    queryFn: () => RevolutClient.listCounterparties(),
    enabled: mswReady,
    staleTime: 60_000,
  });
}

export function useCreateCounterparty() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "counterparties", "create"],
    mutationFn: (input: Counterparty) => RevolutClient.createCounterparty(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "counterparties"] });
    },
  });
}

export function useUpdateCounterparty() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "counterparties", "update"],
    mutationFn: ({ id, input }: { id: string; input: Partial<Counterparty> }) => RevolutClient.updateCounterparty(id, input),
    onMutate: async ({ id, input }) => {
      await qc.cancelQueries({ queryKey: ["revolut", "counterparties"] });
      const prev = qc.getQueryData(["revolut", "counterparties"]);
      qc.setQueryData(["revolut", "counterparties"], (old: any) => {
        if (!old) return old;
        return old.map((c: any) => (c.id === id ? { ...c, ...input } : c));
      });
      return { prev };
    },
    onError: (err, _, ctx) => {
      if (ctx?.prev) {
        qc.setQueryData(["revolut", "counterparties"], ctx.prev);
      }
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "counterparties"] });
    },
  });
}

export function useDeleteCounterparty() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "counterparties", "delete"],
    mutationFn: (id: string) => RevolutClient.deleteCounterparty(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "counterparties"] });
    },
  });
}