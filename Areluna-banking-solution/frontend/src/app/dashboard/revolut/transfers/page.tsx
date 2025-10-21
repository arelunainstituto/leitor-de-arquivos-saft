"use client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useCreateRevolutTransfer } from "@/hooks/revolut/useCreateTransfer";

const FormSchema = z.object({
  request_id: z.string().min(3),
  amount: z.number().positive(),
  currency: z.string().min(3),
  source_account_id: z.string().min(3),
  target_account_id: z.string().min(3),
  reference: z.string().optional(),
});

type FormValues = z.infer<typeof FormSchema>;

export default function RevolutTransfersPage() {
  const { mutateAsync, isPending } = useCreateRevolutTransfer();
  const { register, handleSubmit, formState: { errors }, reset } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
  });

  const onSubmit = async (values: FormValues) => {
    await mutateAsync({
      request_id: values.request_id,
      amount: values.amount,
      currency: values.currency,
      source_account_id: values.source_account_id,
      target_account_id: values.target_account_id,
      reference: values.reference,
    });
    reset();
  };

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Revolut / Transferências</h1>
      <form onSubmit={handleSubmit(onSubmit)} className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <div className="flex flex-col">
          <label className="text-sm" htmlFor="request_id">Request ID</label>
          <input id="request_id" className="border rounded px-2 py-1" {...register("request_id")} />
          {errors.request_id && <span className="text-xs text-red-600">{errors.request_id.message}</span>}
        </div>
        <div className="flex flex-col">
          <label className="text-sm" htmlFor="amount">Valor</label>
          <input id="amount" type="number" className="border rounded px-2 py-1" {...register("amount", { valueAsNumber: true })} />
          {errors.amount && <span className="text-xs text-red-600">{errors.amount.message}</span>}
        </div>
        <div className="flex flex-col">
          <label className="text-sm" htmlFor="currency">Moeda</label>
          <input id="currency" className="border rounded px-2 py-1" defaultValue="EUR" {...register("currency")} />
          {errors.currency && <span className="text-xs text-red-600">{errors.currency.message}</span>}
        </div>
        <div className="flex flex-col">
          <label className="text-sm" htmlFor="source_account_id">Conta origem</label>
          <input id="source_account_id" className="border rounded px-2 py-1" {...register("source_account_id")} />
          {errors.source_account_id && <span className="text-xs text-red-600">{errors.source_account_id.message}</span>}
        </div>
        <div className="flex flex-col">
          <label className="text-sm" htmlFor="target_account_id">Conta destino</label>
          <input id="target_account_id" className="border rounded px-2 py-1" {...register("target_account_id")} />
          {errors.target_account_id && <span className="text-xs text-red-600">{errors.target_account_id.message}</span>}
        </div>
        <div className="flex flex-col md:col-span-2">
          <label className="text-sm" htmlFor="reference">Referência</label>
          <input id="reference" className="border rounded px-2 py-1" {...register("reference")} />
        </div>
        <div className="md:col-span-2">
          <button type="submit" className="px-3 py-2 border rounded" disabled={isPending} aria-label="Criar transferência">
            {isPending ? "Enviando..." : "Criar transferência"}
          </button>
        </div>
      </form>
    </div>
  );
}