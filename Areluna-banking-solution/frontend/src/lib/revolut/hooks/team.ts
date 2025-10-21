import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { RevolutClient } from "@/lib/revolut/client";
import { Member } from "@/lib/revolut/schemas";
import { useMswReady } from "@/hooks/useMswReady";

export function useRolesQuery() {
  const mswReady = useMswReady();
  return useQuery({
    queryKey: ["revolut", "roles"],
    queryFn: () => RevolutClient.listRoles(),
    enabled: mswReady,
    staleTime: 60_000,
  });
}

export function useMembersQuery() {
  const mswReady = useMswReady();
  return useQuery({
    queryKey: ["revolut", "members"],
    queryFn: () => RevolutClient.listMembers(),
    enabled: mswReady,
    staleTime: 60_000,
  });
}

export function useCreateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "members", "create"],
    mutationFn: (input: Member) => RevolutClient.createMember(input),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "members"] });
    },
  });
}

export function useUpdateMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "members", "update"],
    mutationFn: ({ id, input }: { id: string; input: Partial<Member> }) => RevolutClient.updateMember(id, input),
    onMutate: async ({ id, input }) => {
      await qc.cancelQueries({ queryKey: ["revolut", "members"] });
      const prev = qc.getQueryData(["revolut", "members"]);
      qc.setQueryData(["revolut", "members"], (old: any) => {
        if (!old) return old;
        return old.map((m: any) => (m.id === id ? { ...m, ...input } : m));
      });
      return { prev };
    },
    onError: (err, _, ctx) => {
      if (ctx?.prev) qc.setQueryData(["revolut", "members"], ctx.prev);
    },
    onSettled: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "members"] });
    },
  });
}

export function useDeleteMember() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "members", "delete"],
    mutationFn: (id: string) => RevolutClient.deleteMember(id),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "members"] });
    },
  });
}