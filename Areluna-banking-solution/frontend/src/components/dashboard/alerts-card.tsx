"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Info, CheckCircle } from "lucide-react";

export function AlertsCard() {
  // Mock alerts - pode ser substituído por dados reais
  const alerts = [
    {
      id: "1",
      type: "warning" as const,
      title: "Saldo baixo em USD",
      message: "Conta USD abaixo de $1,000",
      timestamp: new Date().toISOString(),
    },
    {
      id: "2",
      type: "info" as const,
      title: "Taxa de câmbio favorável",
      message: "EUR/USD em valor histórico baixo",
      timestamp: new Date().toISOString(),
    },
  ];

  const iconMap = {
    warning: AlertTriangle,
    info: Info,
    success: CheckCircle,
  };

  const variantMap = {
    warning: "warning" as const,
    info: "default" as const,
    success: "success" as const,
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>Alertas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {alerts.length === 0 ? (
            <p className="text-sm text-neutral-500 text-center py-4">Sem alertas</p>
          ) : (
            alerts.map((alert) => {
              const Icon = iconMap[alert.type];
              return (
                <div key={alert.id} className="flex gap-3 p-3 rounded-lg border">
                  <Icon className={`h-5 w-5 flex-shrink-0 mt-0.5 ${
                    alert.type === "warning" ? "text-yellow-600" :
                    alert.type === "info" ? "text-blue-600" :
                    "text-green-600"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">{alert.title}</p>
                      <Badge variant={variantMap[alert.type]} className="text-xs">
                        {alert.type}
                      </Badge>
                    </div>
                    <p className="text-xs text-neutral-500 mt-1">{alert.message}</p>
                  </div>
                </div>
              );
            })
          )}
        </div>
      </CardContent>
    </Card>
  );
}

