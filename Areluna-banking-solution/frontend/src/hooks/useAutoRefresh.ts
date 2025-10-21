"use client";

import { useEffect, useRef } from "react";

/**
 * Hook para auto-refresh de queries a cada X segundos
 * @param refetch - Função de refetch da query
 * @param interval - Intervalo em milissegundos (default: 60000 = 1 minuto)
 * @param enabled - Se o auto-refresh está habilitado (default: true)
 */
export function useAutoRefresh(
  refetch: () => void,
  interval: number = 60000,
  enabled: boolean = true
) {
  const refetchRef = useRef(refetch);

  // Atualizar ref quando refetch mudar
  useEffect(() => {
    refetchRef.current = refetch;
  }, [refetch]);

  useEffect(() => {
    if (!enabled) return;

    const intervalId = setInterval(() => {
      refetchRef.current();
    }, interval);

    return () => clearInterval(intervalId);
  }, [interval, enabled]);
}

