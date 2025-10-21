"use client";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { createPayment, RevolutPaymentCreate } from "@/lib/api/services/revolut";

export function useCreateRevolutPayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationFn: async (body: RevolutPaymentCreate) => {
      const res = await createPayment(body);
      if (!res.ok) throw res.error;
      return res.data!;
    },
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ["revolut", "transactions"] });
    },
  });
}