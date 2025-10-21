"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createTransfer, RevolutTransfer } from "@/lib/api/services/revolut";

export function useCreateRevolutTransfer() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: RevolutTransfer) => {
      const res = await createTransfer(body);
      if (!res.ok) throw res.error;
      return res.data!;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "transactions"] });
    },
  });
}