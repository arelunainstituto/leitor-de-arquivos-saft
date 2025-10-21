"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Clock, CheckCircle, XCircle } from "lucide-react";

// Mock data - seria substituído por dados reais da API
const mockPayments = [
  {
    id: "1",
    receiver_name: "Fornecedor XYZ Lda",
    amount: 1500.0,
    currency: "EUR",
    state: "pending",
    created_at: new Date().toISOString(),
  },
  {
    id: "2",
    receiver_name: "Supplier ABC Inc",
    amount: 2300.5,
    currency: "USD",
    state: "completed",
    created_at: new Date(Date.now() - 86400000).toISOString(),
  },
];

export function PaymentsList() {
  const isLoading = false; // Será conectado à query real

  if (isLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>Pagamentos Recentes</CardTitle>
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

  const getStatusIcon = (state: string) => {
    switch (state) {
      case "completed":
        return <CheckCircle className="h-4 w-4 text-green-600" />;
      case "pending":
        return <Clock className="h-4 w-4 text-yellow-600" />;
      case "rejected":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-neutral-600" />;
    }
  };

  const getStatusBadge = (state: string) => {
    switch (state) {
      case "completed":
        return <Badge variant="success">Concluído</Badge>;
      case "pending":
        return <Badge variant="warning">Pendente</Badge>;
      case "rejected":
        return <Badge variant="destructive">Rejeitado</Badge>;
      default:
        return <Badge variant="default">{state}</Badge>;
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Pagamentos Recentes</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockPayments.length === 0 ? (
            <p className="text-sm text-neutral-500 text-center py-8">
              Nenhum pagamento registrado
            </p>
          ) : (
            mockPayments.map((payment) => (
              <div
                key={payment.id}
                className="flex items-start gap-3 p-4 rounded-lg border hover:bg-neutral-50 dark:hover:bg-neutral-900 transition-colors"
              >
                <div className="mt-1">{getStatusIcon(payment.state)}</div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium truncate">{payment.receiver_name}</p>
                  <p className="text-sm font-semibold text-indigo-600 mt-1">
                    {new Intl.NumberFormat("pt-PT", {
                      style: "currency",
                      currency: payment.currency,
                    }).format(payment.amount)}
                  </p>
                  <div className="flex items-center gap-2 mt-2">
                    {getStatusBadge(payment.state)}
                    <span className="text-xs text-neutral-500">
                      {new Date(payment.created_at).toLocaleDateString("pt-PT", {
                        day: "2-digit",
                        month: "short",
                      })}
                    </span>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

