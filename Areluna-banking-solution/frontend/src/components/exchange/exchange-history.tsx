"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { ArrowRight } from "lucide-react";

// Mock data - será substituído por dados reais da API
const mockExchanges = [
  {
    id: "1",
    from_currency: "EUR",
    to_currency: "USD",
    from_amount: 1000,
    to_amount: 1090,
    rate: 1.09,
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    from_currency: "USD",
    to_currency: "GBP",
    from_amount: 500,
    to_amount: 395,
    rate: 0.79,
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

export function ExchangeHistory() {
  return (
    <Card>
      <CardHeader>
        <CardTitle>Histórico de Conversões</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockExchanges.length === 0 ? (
            <p className="text-sm text-neutral-500 text-center py-8">
              Nenhuma conversão registrada
            </p>
          ) : (
            mockExchanges.map((exchange) => (
              <div
                key={exchange.id}
                className="p-4 rounded-lg border hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
              >
                <div className="flex items-center gap-2 mb-2">
                  <Badge variant="outline">{exchange.from_currency}</Badge>
                  <ArrowRight className="h-4 w-4 text-neutral-400" />
                  <Badge variant="outline">{exchange.to_currency}</Badge>
                </div>
                <div className="text-sm space-y-1">
                  <div className="flex justify-between">
                    <span className="text-neutral-600 dark:text-neutral-400">Convertido:</span>
                    <span className="font-medium">
                      {new Intl.NumberFormat("pt-PT", {
                        style: "currency",
                        currency: exchange.from_currency,
                      }).format(exchange.from_amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600 dark:text-neutral-400">Recebido:</span>
                    <span className="font-medium text-green-600">
                      {new Intl.NumberFormat("pt-PT", {
                        style: "currency",
                        currency: exchange.to_currency,
                      }).format(exchange.to_amount)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-neutral-600 dark:text-neutral-400">Taxa:</span>
                    <span className="font-medium">{exchange.rate.toFixed(4)}</span>
                  </div>
                </div>
                <p className="text-xs text-neutral-500 mt-2">
                  {new Date(exchange.created_at).toLocaleDateString("pt-PT", {
                    day: "2-digit",
                    month: "short",
                    hour: "2-digit",
                    minute: "2-digit",
                  })}
                </p>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

