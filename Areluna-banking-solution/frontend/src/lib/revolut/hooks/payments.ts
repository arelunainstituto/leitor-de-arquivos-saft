import { useMutation, useQueryClient } from "@tanstack/react-query";
import { RevolutClient } from "@/lib/revolut/client";
import { CreatePaymentInput } from "@/lib/revolut/schemas";

export function useCreatePaymentDraft() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "payments", "draft"],
    mutationFn: (input: CreatePaymentInput) => RevolutClient.createPaymentDraft(input),
    onSuccess: (payment) => {
      qc.setQueryData(["revolut", "payments", payment.id], payment);
    },
  });
}

export function useApprovePayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "payments", "approve"],
    mutationFn: (id: string) => RevolutClient.approvePayment(id),
    onSuccess: (payment) => {
      qc.setQueryData(["revolut", "payments", payment.id], payment);
      // Optimistically append to transactions cache
      const queries = qc.getQueriesData({ queryKey: ["revolut", "transactions"] });
      for (const [key, data] of queries) {
        if (!data) continue;
        const d = data as any;
        if (d.pages && d.pages.length) {
          d.pages[0].items.unshift({
            id: `tx_${payment.id}`,
            created_at: new Date().toISOString(),
            completed_at: null,
            type: "payment",
            state: "completed",
            amount: -Math.abs(payment.amount),
            currency: payment.currency,
            description: payment.reference || "Pagamento aprovado",
            account_id: payment.source_account_id,
          });
          qc.setQueryData(key, { ...d });
        }
      }
    },
  });
}

export function useCreatePayment() {
  const qc = useQueryClient();
  return useMutation({
    mutationKey: ["revolut", "payments", "create"],
    mutationFn: (input: CreatePaymentInput) => RevolutClient.createPayment(input),
    onSuccess: (payment) => {
      qc.invalidateQueries({ queryKey: ["revolut", "transactions"] });
    },
  });
}