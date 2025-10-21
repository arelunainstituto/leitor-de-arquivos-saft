import { useMutation, useQuery } from "@tanstack/react-query";
import { RevolutClient } from "@/lib/revolut/client";
import { useMswReady } from "@/hooks/useMswReady";
import { ExchangeExecuteInput, ExchangeQuoteInput } from "@/lib/revolut/schemas";

export function useRatesQuery() {
  const mswReady = useMswReady();
  return useQuery({
    queryKey: ["revolut", "rates"],
    queryFn: () => RevolutClient.getRates(),
    enabled: mswReady,
    staleTime: 30_000,
  });
}

export function useExchangeQuote() {
  return useMutation({
    mutationKey: ["revolut", "exchange", "quote"],
    mutationFn: (input: ExchangeQuoteInput) => RevolutClient.exchangeQuote(input),
  });
}

export function useExchangeExecute() {
  return useMutation({
    mutationKey: ["revolut", "exchange", "execute"],
    mutationFn: (input: ExchangeExecuteInput) => RevolutClient.exchangeExecute(input),
  });
}