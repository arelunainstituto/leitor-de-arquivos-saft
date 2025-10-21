"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { ArrowUpRight, ArrowDownLeft, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import Link from "next/link";

interface Transaction {
  id: string;
  type: string;
  amount: number;
  currency: string;
  state: string;
  created_at: string;
  description?: string;
  counterparty?: {
    name?: string;
  };
}

interface TransactionsCardProps {
  transactions: Transaction[];
  isLoading?: boolean;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function TransactionsCard({
  transactions,
  isLoading,
  onRefresh,
  isRefreshing,
}: TransactionsCardProps) {
  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Transações Recentes</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3, 4, 5].map((i) => (
            <div key={i} className="flex items-center gap-3">
              <Skeleton className="h-10 w-10 rounded-full" />
              <div className="flex-1 space-y-2">
                <Skeleton className="h-4 w-32" />
                <Skeleton className="h-3 w-24" />
              </div>
              <Skeleton className="h-4 w-20" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  const recentTransactions = transactions?.slice(0, 5) || [];

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>Transações Recentes</CardTitle>
        <Button variant="ghost" size="icon" onClick={onRefresh} disabled={isRefreshing}>
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {recentTransactions.length === 0 ? (
            <p className="text-sm text-neutral-500 text-center py-8">
              Nenhuma transação recente
            </p>
          ) : (
            recentTransactions.map((tx) => {
              const isCredit = tx.type === "credit" || tx.amount > 0;
              const Icon = isCredit ? ArrowDownLeft : ArrowUpRight;

              return (
                <div key={tx.id} className="flex items-center gap-3">
                  <div
                    className={`flex h-10 w-10 items-center justify-center rounded-full ${
                      isCredit
                        ? "bg-green-100 text-green-600 dark:bg-green-950 dark:text-green-400"
                        : "bg-red-100 text-red-600 dark:bg-red-950 dark:text-red-400"
                    }`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">
                      {tx.counterparty?.name || tx.description || "Transação"}
                    </p>
                    <p className="text-xs text-neutral-500">
                      {new Date(tx.created_at).toLocaleDateString("pt-PT", {
                        day: "2-digit",
                        month: "short",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </p>
                  </div>
                  <div className="text-right">
                    <p
                      className={`text-sm font-semibold ${
                        isCredit ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {isCredit ? "+" : "-"}
                      {new Intl.NumberFormat("pt-PT", {
                        style: "currency",
                        currency: tx.currency,
                      }).format(Math.abs(tx.amount))}
                    </p>
                    <Badge
                      variant={tx.state === "completed" ? "success" : "warning"}
                      className="text-xs"
                    >
                      {tx.state}
                    </Badge>
                  </div>
                </div>
              );
            })
          )}

          {recentTransactions.length > 0 && (
            <Link
              href="/transacoes"
              className="block text-center text-sm text-indigo-600 hover:text-indigo-700 pt-4 border-t"
            >
              Ver todas as transações →
            </Link>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

