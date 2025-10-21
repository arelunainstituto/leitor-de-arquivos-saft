import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RevolutClient } from "@/lib/revolut/client";
import { useMswReady } from "@/hooks/useMswReady";

export function useCardsQuery() {
  const mswReady = useMswReady();
  return useQuery({
    queryKey: ["revolut", "cards"],
    queryFn: () => RevolutClient.listCards(),
    enabled: mswReady,
    staleTime: 60_000,
  });
}

export function usePauseCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "cards", "pause"],
    mutationFn: (id: string) => RevolutClient.pauseCard(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["revolut", "cards"] });
      const prev = qc.getQueryData(["revolut", "cards"]);
      qc.setQueryData(["revolut", "cards"], (old: any) => {
        if (!old) return old;
        return old.map((c: any) => (c.id === id ? { ...c, status: "paused" } : c));
      });
      return { prev };
    },
    onError: (err, _, ctx) => {
      if (ctx?.prev) qc.setQueryData(["revolut", "cards"], ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "cards"] });
    },
  });
}

export function useResumeCard() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "cards", "resume"],
    mutationFn: (id: string) => RevolutClient.resumeCard(id),
    onMutate: async (id) => {
      await qc.cancelQueries({ queryKey: ["revolut", "cards"] });
      const prev = qc.getQueryData(["revolut", "cards"]);
      qc.setQueryData(["revolut", "cards"], (old: any) => {
        if (!old) return old;
        return old.map((c: any) => (c.id === id ? { ...c, status: "active" } : c));
      });
      return { prev };
    },
    onError: (err, _, ctx) => {
      if (ctx?.prev) qc.setQueryData(["revolut", "cards"], ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "cards"] });
    },
  });
}