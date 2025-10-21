"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import { useRevolutRate } from "@/hooks/revolut/useRateQuery";
import { TrendingUp, TrendingDown, RefreshCw } from "lucide-react";
import { useAutoRefresh } from "@/hooks/useAutoRefresh";

const CURRENCY_PAIRS = [
  { from: "EUR", to: "USD", label: "EUR → USD" },
  { from: "EUR", to: "GBP", label: "EUR → GBP" },
  { from: "EUR", to: "CHF", label: "EUR → CHF" },
  { from: "USD", to: "GBP", label: "USD → GBP" },
  { from: "GBP", to: "CHF", label: "GBP → CHF" },
];

export function ExchangeRates() {
  // Em produção, buscaríamos todas as taxas de uma vez
  // Por simplicidade, vamos buscar apenas EUR/USD como exemplo
  const { data: eurUsdRate, isLoading, refetch, isRefetching } = useRevolutRate("EUR-USD");

  // Auto-refresh a cada 30 segundos
  useAutoRefresh(refetch, 30000, true);

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Taxas de Câmbio em Tempo Real</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {CURRENCY_PAIRS.map((pair, i) => (
              <Skeleton key={i} className="h-24" />
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  // Mock rates - em produção viriam da API
  const mockRates = {
    "EUR-USD": eurUsdRate?.rate || 1.09,
    "EUR-GBP": 0.86,
    "EUR-CHF": 0.95,
    "USD-GBP": 0.79,
    "GBP-CHF": 1.11,
  };

  const mockChanges = {
    "EUR-USD": +0.5,
    "EUR-GBP": -0.2,
    "EUR-CHF": +0.1,
    "USD-GBP": -0.3,
    "GBP-CHF": +0.4,
  };

  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between pb-2">
        <div>
          <CardTitle>Taxas de Câmbio em Tempo Real</CardTitle>
          <p className="text-sm text-neutral-500 dark:text-neutral-400 mt-1">
            Atualizado automaticamente a cada 30 segundos
          </p>
        </div>
        <Button variant="ghost" size="icon" onClick={() => refetch()} disabled={isRefetching}>
          <RefreshCw className={`h-4 w-4 ${isRefetching ? "animate-spin" : ""}`} />
        </Button>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
          {CURRENCY_PAIRS.map((pair) => {
            const pairKey = `${pair.from}-${pair.to}` as keyof typeof mockRates;
            const rate = mockRates[pairKey];
            const change = mockChanges[pairKey];
            const isPositive = change > 0;

            return (
              <div
                key={pairKey}
                className="rounded-lg border bg-white dark:bg-neutral-950 p-4 hover:shadow-md transition-shadow"
              >
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-medium text-neutral-500">{pair.label}</span>
                  <Badge variant={isPositive ? "success" : "destructive"} className="text-xs">
                    {isPositive ? <TrendingUp className="h-3 w-3" /> : <TrendingDown className="h-3 w-3" />}
                  </Badge>
                </div>
                <div className="text-2xl font-bold">{rate.toFixed(4)}</div>
                <div className={`text-xs mt-1 ${isPositive ? "text-green-600" : "text-red-600"}`}>
                  {isPositive ? "+" : ""}{change.toFixed(2)}% (24h)
                </div>
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

