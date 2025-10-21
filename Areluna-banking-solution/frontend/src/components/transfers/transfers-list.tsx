"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { ArrowRight } from "lucide-react";

// Mock data - será substituído por dados reais da API
const mockTransfers = [
  {
    id: "1",
    source_account: "Conta Principal EUR",
    target_account: "Conta USD",
    amount: 1000.0,
    currency: "EUR",
    state: "completed",
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    source_account: "Conta USD",
    target_account: "Conta GBP",
    amount: 500.0,
    currency: "USD",
    state: "completed",
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

export function TransfersList() {
  const isLoading = false; // Será conectado à query real

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Histórico de Transferências</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4">
          {[1, 2, 3].map((i) => (
            <div key={i} className="space-y-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-3 w-24" />
              <Skeleton className="h-3 w-20" />
            </div>
          ))}
        </CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle>Transferências Recentes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockTransfers.length === 0 ? (
            <p className="text-sm text-neutral-500 text-center py-8">
              Nenhuma transferência registrada
            </p>
          ) : (
            mockTransfers.map((transfer) => (
              <div
                key={transfer.id}
                className="p-4 rounded-lg border hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
              >
                <div className="flex items-center gap-2 text-sm">
                  <span className="font-medium truncate">{transfer.source_account}</span>
                  <ArrowRight className="h-4 w-4 text-neutral-400 flex-shrink-0" />
                  <span className="font-medium truncate">{transfer.target_account}</span>
                </div>
                <p className="text-sm font-semibold text-indigo-600 mt-2">
                  {new Intl.NumberFormat("pt-PT", {
                    style: "currency",
                    currency: transfer.currency,
                  }).format(transfer.amount)}
                </p>
                <div className="flex items-center gap-2 mt-2">
                  <Badge variant="success">Concluída</Badge>
                  <span className="text-xs text-neutral-500">
                    {new Date(transfer.created_at).toLocaleDateString("pt-PT", {
                      day: "2-digit",
                      month: "short",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

