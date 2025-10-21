"use client";

import { MainLayout } from "@/components/layout/main-layout";
import { BalanceCard } from "@/components/dashboard/balance-card";
import { TransactionsCard } from "@/components/dashboard/transactions-card";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { AlertsCard } from "@/components/dashboard/alerts-card";
import { useRevolutAccounts } from "@/hooks/revolut/useAccountsQuery";
import { useRevolutTransactions } from "@/hooks/revolut/useTransactionsQuery";
import { useAutoRefresh } from "@/hooks/useAutoRefresh";
import { useToast } from "@/components/ui/toast";
import { useEffect } from "react";

export default function Home() {
  const { addToast } = useToast();
  
  // Fetch accounts
  const { 
    data: accountsData, 
    isLoading: accountsLoading, 
    refetch: refetchAccounts,
    isRefetching: accountsRefetching,
    error: accountsError
  } = useRevolutAccounts();

  // Fetch recent transactions
  const { 
    data: transactionsData, 
    isLoading: transactionsLoading, 
    refetch: refetchTransactions,
    isRefetching: transactionsRefetching,
    error: transactionsError
  } = useRevolutTransactions({ limit: 10 });

  // Auto-refresh a cada 60 segundos
  useAutoRefresh(refetchAccounts, 60000, true);
  useAutoRefresh(refetchTransactions, 60000, true);

  // Notificar erros
  useEffect(() => {
    if (accountsError) {
      addToast({
        title: "Erro ao carregar contas",
        description: "Não foi possível carregar os dados das contas.",
        variant: "error",
      });
    }
  }, [accountsError, addToast]);

  useEffect(() => {
    if (transactionsError) {
      addToast({
        title: "Erro ao carregar transações",
        description: "Não foi possível carregar as transações recentes.",
        variant: "error",
      });
    }
  }, [transactionsError, addToast]);

  return (
    <MainLayout>
      <div className="space-y-6">
        {/* Header */}
        <div>
          <h1 className="text-3xl font-bold">Dashboard</h1>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Visão geral das suas contas e transações
          </p>
        </div>

        {/* Grid Principal */}
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-3">
          {/* Coluna Principal (2/3) */}
          <div className="space-y-6 lg:col-span-2">
            {/* Saldos */}
            <BalanceCard
              accounts={accountsData || []}
              isLoading={accountsLoading}
              onRefresh={refetchAccounts}
              isRefreshing={accountsRefetching}
            />

            {/* Transações Recentes */}
            <TransactionsCard
              transactions={transactionsData || []}
              isLoading={transactionsLoading}
              onRefresh={refetchTransactions}
              isRefreshing={transactionsRefetching}
            />
          </div>

          {/* Sidebar (1/3) */}
          <div className="space-y-6">
            {/* Ações Rápidas */}
            <QuickActions />

            {/* Alertas */}
            <AlertsCard />
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard
            title="Pagamentos Pendentes"
            value="0"
            description="Aguardando aprovação"
          />
          <StatCard
            title="Transferências (30d)"
            value="—"
            description="Total do mês"
          />
          <StatCard
            title="Câmbio (30d)"
            value="—"
            description="Volume convertido"
          />
          <StatCard
            title="Economia em taxas"
            value="—"
            description="vs. bancos tradicionais"
          />
        </div>
      </div>
    </MainLayout>
  );
}

function StatCard({
  title,
  value,
  description,
}: {
  title: string;
  value: string;
  description: string;
}) {
  return (
    <div className="rounded-lg border border-neutral-200 dark:border-neutral-800 bg-white dark:bg-neutral-950 p-6">
      <p className="text-sm font-medium text-neutral-500 dark:text-neutral-400">{title}</p>
      <p className="mt-2 text-2xl font-bold">{value}</p>
      <p className="mt-1 text-xs text-neutral-500 dark:text-neutral-400">{description}</p>
    </div>
  );
}
