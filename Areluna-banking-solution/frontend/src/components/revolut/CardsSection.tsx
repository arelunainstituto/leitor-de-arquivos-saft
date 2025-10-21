"use client";
import { useCardsQuery, usePauseCard, useResumeCard } from "@/lib/revolut/hooks/cards";

export function CardsSection() {
  const { data, isLoading, isError } = useCardsQuery();
  const pause = usePauseCard();
  const resume = useResumeCard();

  return (
    <div className="rounded-2xl border bg-white p-4">
      <h2 className="text-xl font-semibold">Cartões</h2>
      {isLoading && <div className="mt-2 text-sm text-neutral-600">A carregar…</div>}
      {isError && <div className="mt-2 text-sm text-red-600">Erro ao carregar cartões.</div>}
      <div className="mt-3 grid gap-3">
        {data?.map((card) => (
          <div key={card.id} className="flex items-center justify-between rounded-xl border p-3">
            <div>
              <div className="font-medium">{card.holder || "Cartão"} • {card.type}</div>
              <div className="text-xs text-neutral-600">•••• {card.last4 || "0000"} • {card.currency || "EUR"} • {card.status}</div>
            </div>
            <div className="flex items-center gap-2">
              {card.status === "active" ? (
                <button className="rounded-xl border px-3 py-1 text-xs" onClick={() => pause.mutate(card.id)}>Pausar</button>
              ) : (
                <button className="rounded-xl border px-3 py-1 text-xs" onClick={() => resume.mutate(card.id)}>Retomar</button>
              )}
            </div>
          </div>
        ))}
        {data?.length === 0 && !isLoading && <div className="rounded-xl border p-3 text-sm text-neutral-600">Sem cartões.</div>}
      </div>
    </div>
  );
}