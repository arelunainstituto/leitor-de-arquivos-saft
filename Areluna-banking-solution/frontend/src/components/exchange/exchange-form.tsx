"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { useRevolutAccounts } from "@/hooks/revolut/useAccountsQuery";
import { useRevolutRate } from "@/hooks/revolut/useRateQuery";
import { ArrowDownUp, Calculator } from "lucide-react";

// Schema de validação
const exchangeSchema = z.object({
  from_currency: z.string().min(1, "Moeda de origem é obrigatória"),
  to_currency: z.string().min(1, "Moeda de destino é obrigatória"),
  amount: z.string().min(1, "Valor é obrigatório").refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Valor deve ser maior que zero",
  }),
  account_id: z.string().min(1, "Conta é obrigatória"),
});

type ExchangeFormData = z.infer<typeof exchangeSchema>;

export function ExchangeForm() {
  const { addToast } = useToast();
  const { data: accounts } = useRevolutAccounts();
  const [estimatedAmount, setEstimatedAmount] = useState<number | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    watch,
    reset,
    setValue,
  } = useForm<ExchangeFormData>({
    resolver: zodResolver(exchangeSchema),
  });

  const fromCurrency = watch("from_currency");
  const toCurrency = watch("to_currency");
  const amount = watch("amount");

  // Buscar taxa de câmbio
  const pair = fromCurrency && toCurrency ? `${fromCurrency}-${toCurrency}` : null;
  const { data: rateData } = useRevolutRate(pair || "");

  // Calcular valor estimado
  const calculateEstimate = () => {
    if (amount && rateData?.rate) {
      const estimated = Number(amount) * rateData.rate;
      setEstimatedAmount(estimated);
    } else {
      setEstimatedAmount(null);
    }
  };

  const swapCurrencies = () => {
    const from = fromCurrency;
    const to = toCurrency;
    setValue("from_currency", to);
    setValue("to_currency", from);
  };

  const onSubmit = async (data: ExchangeFormData) => {
    try {
      // Aqui seria feita a chamada real à API de câmbio
      // Por enquanto, apenas simulamos
      addToast({
        title: "Conversão realizada",
        description: `${data.amount} ${data.from_currency} convertidos para ${estimatedAmount?.toFixed(2)} ${data.to_currency}`,
        variant: "success",
      });

      reset();
      setEstimatedAmount(null);
    } catch (error) {
      addToast({
        title: "Erro na conversão",
        description: "Ocorreu um erro ao processar a conversão. Tente novamente.",
        variant: "error",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ArrowDownUp className="h-5 w-5" />
          Converter Moeda
        </CardTitle>
        <CardDescription>
          Converta entre moedas com taxas competitivas
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Conta */}
          <div>
            <Label required>Conta</Label>
            <Select {...register("account_id")} error={errors.account_id?.message}>
              <option value="">Selecione uma conta</option>
              {accounts?.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name} - {account.currency} ({new Intl.NumberFormat("pt-PT", {
                    style: "currency",
                    currency: account.currency,
                  }).format(account.balance)})
                </option>
              ))}
            </Select>
          </div>

          {/* De - Para com botão de swap */}
          <div className="grid grid-cols-[1fr,auto,1fr] gap-4 items-end">
            <div>
              <Label required>De</Label>
              <Select {...register("from_currency")} error={errors.from_currency?.message}>
                <option value="">Moeda</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
                <option value="GBP">GBP</option>
                <option value="CHF">CHF</option>
              </Select>
            </div>

            <Button
              type="button"
              variant="outline"
              size="icon"
              onClick={swapCurrencies}
              className="mb-1"
            >
              <ArrowDownUp className="h-4 w-4" />
            </Button>

            <div>
              <Label required>Para</Label>
              <Select {...register("to_currency")} error={errors.to_currency?.message}>
                <option value="">Moeda</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
                <option value="GBP">GBP</option>
                <option value="CHF">CHF</option>
              </Select>
            </div>
          </div>

          {/* Valor */}
          <div>
            <Label required>Valor a Converter</Label>
            <Input
              type="number"
              step="0.01"
              placeholder="0.00"
              {...register("amount")}
              error={errors.amount?.message}
            />
          </div>

          {/* Taxa e Estimativa */}
          {rateData && (
            <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950 p-4 space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-neutral-600 dark:text-neutral-400">Taxa de câmbio:</span>
                <span className="text-sm font-semibold">
                  1 {fromCurrency} = {rateData.rate.toFixed(4)} {toCurrency}
                </span>
              </div>

              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={calculateEstimate}
                className="w-full"
              >
                <Calculator className="h-4 w-4 mr-2" />
                Calcular Valor Estimado
              </Button>

              {estimatedAmount !== null && (
                <div className="pt-3 border-t border-indigo-200 dark:border-indigo-800">
                  <div className="flex items-center justify-between">
                    <span className="text-sm text-neutral-600 dark:text-neutral-400">Você receberá:</span>
                    <span className="text-lg font-bold text-indigo-600">
                      {new Intl.NumberFormat("pt-PT", {
                        style: "currency",
                        currency: toCurrency,
                      }).format(estimatedAmount)}
                    </span>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* Botões */}
          <div className="flex gap-3">
            <Button type="submit" className="flex-1">
              Executar Conversão
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setEstimatedAmount(null);
              }}
            >
              Limpar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

