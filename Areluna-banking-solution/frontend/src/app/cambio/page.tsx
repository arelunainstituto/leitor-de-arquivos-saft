"use client";

import { MainLayout } from "@/components/layout/main-layout";
import { ExchangeForm } from "@/components/exchange/exchange-form";
import { ExchangeRates } from "@/components/exchange/exchange-rates";
import { ExchangeHistory } from "@/components/exchange/exchange-history";

export default function CambioPage() {
  return (
    <MainLayout>
      <div className="space-y-6">
        <div>
          <h1 className="text-3xl font-bold">Câmbio</h1>
          <p className="text-neutral-500 dark:text-neutral-400 mt-1">
            Converta moedas com as melhores taxas
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Cotações em tempo real */}
          <div className="lg:col-span-3">
            <ExchangeRates />
          </div>

          {/* Formulário de câmbio */}
          <div className="lg:col-span-2">
            <ExchangeForm />
          </div>

          {/* Histórico */}
          <div className="lg:col-span-1">
            <ExchangeHistory />
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
