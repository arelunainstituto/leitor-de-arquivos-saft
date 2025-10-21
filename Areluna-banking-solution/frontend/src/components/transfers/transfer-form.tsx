"use client";

import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { useRevolutAccounts } from "@/hooks/revolut/useAccountsQuery";
import { useCreateRevolutTransfer } from "@/hooks/revolut/useCreateTransfer";
import { ArrowLeftRight } from "lucide-react";

// Schema de validação com IBAN
const transferSchema = z.object({
  amount: z.string().min(1, "Valor é obrigatório").refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Valor deve ser maior que zero",
  }),
  currency: z.string().min(1, "Moeda é obrigatória"),
  source_account_id: z.string().min(1, "Conta de origem é obrigatória"),
  target_account_id: z.string().min(1, "Conta de destino é obrigatória"),
  reference: z.string().optional(),
  description: z.string().optional(),
});

type TransferFormData = z.infer<typeof transferSchema>;

export function TransferForm() {
  const { addToast } = useToast();
  const { data: accounts, isLoading: accountsLoading } = useRevolutAccounts();
  const createTransfer = useCreateRevolutTransfer();

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    watch,
  } = useForm<TransferFormData>({
    resolver: zodResolver(transferSchema),
  });

  const sourceAccountId = watch("source_account_id");
  const sourceAccount = accounts?.find((acc) => acc.id === sourceAccountId);

  const onSubmit = async (data: TransferFormData) => {
    try {
      await createTransfer.mutateAsync({
        request_id: `transfer-${Date.now()}`,
        amount: Number(data.amount),
        currency: data.currency,
        source_account_id: data.source_account_id,
        target_account_id: data.target_account_id,
        reference: data.reference,
      });

      addToast({
        title: "Transferência criada",
        description: "A transferência foi executada com sucesso.",
        variant: "success",
      });

      reset();
    } catch (error) {
      addToast({
        title: "Erro ao criar transferência",
        description: "Ocorreu um erro ao processar a transferência. Tente novamente.",
        variant: "error",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <ArrowLeftRight className="h-5 w-5" />
          Nova Transferência
        </CardTitle>
        <CardDescription>
          Transfira fundos entre suas contas Revolut
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Conta de Origem */}
          <div>
            <Label required>Conta de Origem</Label>
            <Select {...register("source_account_id")} error={errors.source_account_id?.message}>
              <option value="">Selecione a conta de origem</option>
              {accounts?.map((account) => (
                <option key={account.id} value={account.id}>
                  {account.name} - {account.currency} ({new Intl.NumberFormat("pt-PT", {
                    style: "currency",
                    currency: account.currency,
                  }).format(account.balance)})
                </option>
              ))}
            </Select>
            {sourceAccount && (
              <p className="text-xs text-neutral-500 mt-1">
                Saldo disponível: {new Intl.NumberFormat("pt-PT", {
                  style: "currency",
                  currency: sourceAccount.currency,
                }).format(sourceAccount.balance)}
              </p>
            )}
          </div>

          {/* Conta de Destino */}
          <div>
            <Label required>Conta de Destino</Label>
            <Select {...register("target_account_id")} error={errors.target_account_id?.message}>
              <option value="">Selecione a conta de destino</option>
              {accounts
                ?.filter((acc) => acc.id !== sourceAccountId)
                .map((account) => (
                  <option key={account.id} value={account.id}>
                    {account.name} - {account.currency} ({new Intl.NumberFormat("pt-PT", {
                      style: "currency",
                      currency: account.currency,
                    }).format(account.balance)})
                  </option>
                ))}
            </Select>
          </div>

          {/* Valor e Moeda */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label required>Valor</Label>
              <Input
                type="number"
                step="0.01"
                placeholder="0.00"
                {...register("amount")}
                error={errors.amount?.message}
              />
            </div>
            <div>
              <Label required>Moeda</Label>
              <Select {...register("currency")} error={errors.currency?.message}>
                <option value="">Selecione</option>
                <option value="EUR">EUR</option>
                <option value="USD">USD</option>
                <option value="GBP">GBP</option>
                <option value="CHF">CHF</option>
              </Select>
            </div>
          </div>

          {/* Referência */}
          <div>
            <Label>Referência</Label>
            <Input
              placeholder="Referência da transferência"
              {...register("reference")}
              error={errors.reference?.message}
            />
          </div>

          {/* Descrição */}
          <div>
            <Label>Descrição</Label>
            <Textarea
              placeholder="Descrição adicional (opcional)"
              {...register("description")}
              error={errors.description?.message}
            />
          </div>

          {/* Resumo */}
          {sourceAccountId && (
            <div className="rounded-lg bg-indigo-50 dark:bg-indigo-950 p-4 space-y-2">
              <p className="text-sm font-medium">Resumo da Transferência</p>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">De:</span>
                  <span className="font-medium">
                    {accounts?.find((a) => a.id === sourceAccountId)?.name}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Para:</span>
                  <span className="font-medium">
                    {accounts?.find((a) => a.id === watch("target_account_id"))?.name || "—"}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-neutral-600 dark:text-neutral-400">Taxa de câmbio:</span>
                  <span className="font-medium">1:1 (mesma moeda)</span>
                </div>
              </div>
            </div>
          )}

          {/* Botões */}
          <div className="flex gap-3">
            <Button type="submit" isLoading={createTransfer.isPending} className="flex-1">
              Executar Transferência
            </Button>
            <Button type="button" variant="outline" onClick={() => reset()}>
              Limpar
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

