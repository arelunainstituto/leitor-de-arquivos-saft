"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Send, ArrowLeftRight, DollarSign, FileText } from "lucide-react";
import Link from "next/link";

export function QuickActions() {
  const actions = [
    {
      label: "Novo Pagamento",
      icon: Send,
      href: "/pagamentos",
      variant: "default" as const,
    },
    {
      label: "Transferência",
      icon: ArrowLeftRight,
      href: "/transferencias",
      variant: "outline" as const,
    },
    {
      label: "Câmbio",
      icon: DollarSign,
      href: "/cambio",
      variant: "outline" as const,
    },
    {
      label: "Extrato",
      icon: FileText,
      href: "/extratos",
      variant: "outline" as const,
    },
  ];

  return (
    <Card>
      <CardHeader>
        <CardTitle>Ações Rápidas</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.label} href={action.href}>
                <Button variant={action.variant} className="w-full h-auto py-4 flex-col gap-2">
                  <Icon className="h-5 w-5" />
                  <span className="text-xs">{action.label}</span>
                </Button>
              </Link>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

