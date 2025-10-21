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
import { Textarea } from "@/components/ui/textarea";
import { useToast } from "@/components/ui/toast";
import { useRevolutAccounts } from "@/hooks/revolut/useAccountsQuery";
import { useCreateRevolutPayment } from "@/hooks/revolut/useCreatePayment";
import { Upload, FileText } from "lucide-react";

// Schema de validação
const paymentSchema = z.object({
  amount: z.string().min(1, "Valor é obrigatório").refine((val) => !isNaN(Number(val)) && Number(val) > 0, {
    message: "Valor deve ser maior que zero",
  }),
  currency: z.string().min(1, "Moeda é obrigatória"),
  account_id: z.string().min(1, "Conta de origem é obrigatória"),
  receiver_name: z.string().min(1, "Nome do beneficiário é obrigatório"),
  receiver_iban: z.string().min(1, "IBAN é obrigatório").refine((val) => {
    // Validação básica de IBAN (pode ser melhorada)
    const cleanIban = val.replace(/\s/g, "");
    return /^[A-Z]{2}\d{2}[A-Z0-9]{1,30}$/.test(cleanIban);
  }, {
    message: "IBAN inválido",
  }),
  reference: z.string().optional(),
  description: z.string().optional(),
});

type PaymentFormData = z.infer<typeof paymentSchema>;

export function PaymentForm() {
  const { addToast } = useToast();
  const { data: accounts, isLoading: accountsLoading } = useRevolutAccounts();
  const createPayment = useCreateRevolutPayment();
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
    setValue,
  } = useForm<PaymentFormData>({
    resolver: zodResolver(paymentSchema),
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      
      // Aqui seria implementado o OCR/parsing da fatura
      // Por enquanto, apenas mostra o nome do arquivo
      addToast({
        title: "Fatura carregada",
        description: `Arquivo: ${file.name}`,
        variant: "success",
      });

      // Mock: simular parsing OCR
      // setValue("receiver_name", "Fornecedor Exemplo");
      // setValue("amount", "1000.00");
    }
  };

  const onSubmit = async (data: PaymentFormData) => {
    try {
      const account = accounts?.find((acc) => acc.id === data.account_id);
      
      await createPayment.mutateAsync({
        request_id: `payment-${Date.now()}`,
        amount: Number(data.amount),
        currency: data.currency,
        receiver: {
          name: data.receiver_name,
          iban: data.receiver_iban.replace(/\s/g, ""),
        },
        reference: data.reference,
      });

      addToast({
        title: "Pagamento criado",
        description: "O pagamento foi criado e está aguardando aprovação.",
        variant: "success",
      });

      reset();
      setUploadedFile(null);
    } catch (error) {
      addToast({
        title: "Erro ao criar pagamento",
        description: "Ocorreu um erro ao processar o pagamento. Tente novamente.",
        variant: "error",
      });
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Novo Pagamento</CardTitle>
        <CardDescription>
          Preencha os dados do pagamento ou faça upload de uma fatura
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-6">
          {/* Upload de Fatura */}
          <div>
            <Label>Upload de Fatura (opcional)</Label>
            <div className="mt-2">
              <label className="flex items-center justify-center w-full h-32 border-2 border-dashed border-neutral-300 rounded-lg cursor-pointer hover:border-indigo-500 transition-colors">
                <div className="text-center">
                  <Upload className="h-8 w-8 mx-auto text-neutral-400" />
                  <p className="mt-2 text-sm text-neutral-600">
                    {uploadedFile ? uploadedFile.name : "Clique para fazer upload"}
                  </p>
                  <p className="text-xs text-neutral-500">PDF ou Imagem</p>
                </div>
                <input
                  type="file"
                  className="hidden"
                  accept=".pdf,.jpg,.jpeg,.png"
                  onChange={handleFileUpload}
                />
              </label>
            </div>
          </div>

          {/* Conta de Origem */}
          <div>
            <Label required>Conta de Origem</Label>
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

          {/* Beneficiário */}
          <div>
            <Label required>Nome do Beneficiário</Label>
            <Input
              placeholder="Nome completo do fornecedor"
              {...register("receiver_name")}
              error={errors.receiver_name?.message}
            />
          </div>

          {/* IBAN */}
          <div>
            <Label required>IBAN do Beneficiário</Label>
            <Input
              placeholder="PT50 0000 0000 0000 0000 0000 0"
              {...register("receiver_iban")}
              error={errors.receiver_iban?.message}
            />
            <p className="text-xs text-neutral-500 mt-1">
              Digite o IBAN sem espaços ou com espaços (será formatado automaticamente)
            </p>
          </div>

          {/* Referência */}
          <div>
            <Label>Referência</Label>
            <Input
              placeholder="Número da fatura ou referência"
              {...register("reference")}
              error={errors.reference?.message}
            />
          </div>

          {/* Descrição */}
          <div>
            <Label>Descrição</Label>
            <Textarea
              placeholder="Descrição adicional do pagamento"
              {...register("description")}
              error={errors.description?.message}
            />
          </div>

          {/* Botões */}
          <div className="flex gap-3">
            <Button type="submit" isLoading={createPayment.isPending} className="flex-1">
              Criar Pagamento
            </Button>
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                reset();
                setUploadedFile(null);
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

