"use client";

import { MainLayout } from "@/components/layout/main-layout";
import { TransferForm } from "@/components/transfers/transfer-form";
import { TransfersList } from "@/components/transfers/transfers-list";

export default function TransferenciasPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Transferências</h1>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Transfira fundos entre suas contas
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Formulário de transferência */}
          <div className="lg:col-span-2">
            <TransferForm />
          </div>

          {/* Histórico de transferências */}
          <div className="lg:col-span-1">
            <TransfersList />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
