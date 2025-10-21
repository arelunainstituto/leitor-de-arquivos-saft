import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RevolutClient } from "@/lib/revolut/client";
import { ScheduledPayment } from "@/lib/revolut/schemas";
import { useMswReady } from "@/hooks/useMswReady";

export function useSchedulesQuery() {
  const mswReady = useMswReady();
  return useQuery({
    queryKey: ["revolut", "schedules"],
    queryFn: () => RevolutClient.listSchedules(),
    enabled: mswReady,
    staleTime: 60_000,
  });
}

export function useCreateSchedule() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "schedules", "create"],
    mutationFn: (input: ScheduledPayment) => RevolutClient.createSchedule(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "schedules"] });
    },
  });
}

export function useUpdateSchedule() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "schedules", "update"],
    mutationFn: ({ id, input }: { id: string; input: Partial<ScheduledPayment> }) => RevolutClient.updateSchedule(id, input),
    onMutate: async ({ id, input }) => {
      await qc.cancelQueries({ queryKey: ["revolut", "schedules"] });
      const prev = qc.getQueryData(["revolut", "schedules"]);
      qc.setQueryData(["revolut", "schedules"], (old: any) => {
        if (!old) return old;
        return old.map((s: any) => (s.id === id ? { ...s, ...input } : s));
      });
      return { prev };
    },
    onError: (err, _, ctx) => {
      if (ctx?.prev) qc.setQueryData(["revolut", "schedules"], ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "schedules"] });
    },
  });
}

export function useDeleteSchedule() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "schedules", "delete"],
    mutationFn: (id: string) => RevolutClient.deleteSchedule(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "schedules"] });
    },
  });
}