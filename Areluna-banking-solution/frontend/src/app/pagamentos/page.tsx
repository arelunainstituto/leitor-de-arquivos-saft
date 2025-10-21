"use client";

import { MainLayout } from "@/components/layout/main-layout";
import { PaymentForm } from "@/components/payments/payment-form";
import { PaymentsList } from "@/components/payments/payments-list";

export default function PagamentosPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Pagamentos</h1>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Crie e gerencie pagamentos a fornecedores
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulário de novo pagamento */}
          <div className="lg:col-span-2">
            <PaymentForm />
          </div>

          {/* Lista de pagamentos recentes */}
          <div className="lg:col-span-1">
            <PaymentsList />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}