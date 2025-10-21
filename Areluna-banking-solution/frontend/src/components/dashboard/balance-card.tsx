"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import { Badge } from "@/components/ui/badge";
import { TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";

interface BalanceCardProps {
  accounts: Array<{
    id: string;
    name: string;
    currency: string;
    balance: number;
    state: string;
  }>;
  isLoading?: boolean;
  onRefresh?: () => void;
  isRefreshing?: boolean;
}

export function BalanceCard({ accounts, isLoading, onRefresh, isRefreshing }: BalanceCardProps) {
  // Agrupar saldos por moeda
  const balancesByCurrency = accounts?.reduce((acc, account) => {
    if (!acc[account.currency]) {
      acc[account.currency] = 0;
    }
    acc[account.currency] += account.balance;
    return acc;
  }, {} as Record<string, number>);

  const currencies = Object.entries(balancesByCurrency || {});

  // Calcular total em EUR (conversão simplificada)
  const totalInEUR = currencies.reduce((sum, [currency, amount]) => {
    // Mock conversion rates
    const rates: Record<string, number> = { EUR: 1, USD: 0.92, GBP: 1.17, CHF: 1.05 };
    return sum + amount * (rates[currency] || 1);
  }, 0);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Saldos</CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <Skeleton className="h-8 w-32" />
          <Skeleton className="h-4 w-24" />
          <div className="pt-4 space-y-2">
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
          </div>
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <CardTitle>Saldos</CardTitle>
        <Button
          variant="ghost"
          size="icon"
          onClick={onRefresh}
          disabled={isRefreshing}
        >
          <RefreshCw className={`h-4 w-4 ${isRefreshing ? "animate-spin" : ""}`} />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {/* Total consolidado */}
          <div>
            <div className="text-3xl font-bold">
              {new Intl.NumberFormat("pt-PT", {
                style: "currency",
                currency: "EUR",
              }).format(totalInEUR)}
            </div>
            <p className="text-sm text-neutral-500 dark:text-neutral-400">
              Total consolidado (aprox.)
            </p>
          </div>

          {/* Breakdown por moeda */}
          <div className="space-y-2 pt-4 border-t">
            <p className="text-sm font-medium">Por moeda:</p>
            {currencies.map(([currency, amount]) => (
              <div key={currency} className="flex items-center justify-between">
                <span className="text-sm flex items-center gap-2">
                  <Badge variant="outline">{currency}</Badge>
                </span>
                <span className="font-medium">
                  {new Intl.NumberFormat("pt-PT", {
                    style: "currency",
                    currency,
                  }).format(amount)}
                </span>
              </div>
            ))}
          </div>

          {/* Número de contas */}
          <div className="flex items-center justify-between text-sm pt-4 border-t">
            <span className="text-neutral-500">Contas ativas</span>
            <span className="font-medium">{accounts?.length || 0}</span>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

