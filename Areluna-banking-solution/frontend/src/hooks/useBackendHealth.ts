"use client";
import { useQuery } from "@tanstack/react-query";
import { getHealth } from "@/lib/api/services/backend";

export function useBackendHealth() {
  return useQuery({
    queryKey: ["backend", "health"],
    queryFn: async () => {
      const res = await getHealth();
      if (!res.ok) throw res.error;
      return res.data;
    },
    staleTime: 10_000,
    refetchInterval: 20_000,
  });
}