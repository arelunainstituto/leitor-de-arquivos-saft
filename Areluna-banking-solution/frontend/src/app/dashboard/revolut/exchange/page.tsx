"use client";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useRevolutRate } from "@/hooks/revolut/useRateQuery";
import { useEffect, useState } from "react";

const FormSchema = z.object({
  pair: z.string().min(7, "Formato esperado: EUR-USD"),
  amount: z.number().positive(),
});

type FormValues = z.infer<typeof FormSchema>;

export default function RevolutExchangePage() {
  const { register, watch, formState: { errors } } = useForm<FormValues>({
    resolver: zodResolver(FormSchema),
    defaultValues: { pair: "EUR-USD", amount: 100 },
  });

  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);

  const pair = watch("pair");
  const amount = watch("amount");
  const { data, isLoading, isError } = useRevolutRate(pair);

  const rate = data?.rate ?? null;
  const converted = rate ? amount * rate : null;

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Revolut / Câmbio</h1>
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4 items-end">
        <div className="flex flex-col">
          <label className="text-sm" htmlFor="pair">Par (ex: EUR/USD)</label>
          <input id="pair" className="border rounded px-2 py-1" {...register("pair")} />
          {errors.pair && <span className="text-xs text-red-600">{errors.pair.message}</span>}
        </div>
        <div className="flex flex-col">
          <label className="text-sm" htmlFor="amount">Montante</label>
          <input id="amount" type="number" className="border rounded px-2 py-1" {...register("amount", { valueAsNumber: true })} />
          {errors.amount && <span className="text-xs text-red-600">{errors.amount.message}</span>}
        </div>
        <div className="flex flex-col">
          <label className="text-sm">Estado</label>
          {mounted && (
            isLoading ? (
              <span className="text-xs">Buscando taxa...</span>
            ) : isError ? (
              <span className="text-xs text-red-600">Falha ao obter taxa.</span>
            ) : rate ? (
              <span className="text-xs">Taxa atual: {rate}</span>
            ) : (
              <span className="text-xs text-neutral-600">Informe o par para buscar taxa.</span>
            )
          )}
        </div>
      </div>

      <div className="rounded-lg border p-4">
        {converted !== null ? (
          <div>
            <p className="text-sm">Par: <span className="font-mono">{pair}</span></p>
            <p className="text-sm">Montante: {amount}</p>
            <p className="text-sm">Conversão: <span className="font-semibold">{converted.toFixed(4)}</span></p>
          </div>
        ) : (
          <p className="text-sm text-neutral-600">Informe o par e o montante para ver a conversão.</p>
        )}
      </div>
    </div>
  );
}