import { useMutation, useQuery } from "@tanstack/react-query";
import { RevolutClient } from "@/lib/revolut/client";
import { useMswReady } from "@/hooks/useMswReady";

export function useWebhooksQuery() {
  const mswReady = useMswReady();
  return useQuery({
    queryKey: ["revolut", "webhooks"],
    queryFn: () => RevolutClient.listWebhooks(),
    enabled: mswReady,
    staleTime: 60_000,
  });
}

export function useRegisterWebhook() {
  return useMutation({
    mutationKey: ["revolut", "webhooks", "register"],
    mutationFn: (input: { id: string; url: string; secret?: string }) => RevolutClient.registerWebhook(input as any),
  });
}

export function useDeleteWebhook() {
  return useMutation({
    mutationKey: ["revolut", "webhooks", "delete"],
    mutationFn: (id: string) => RevolutClient.deleteWebhook(id),
  });
}

export function useWebhookFeed() {
  // Poll local receiver list
  return useQuery({
    queryKey: ["revolut", "webhook-feed"],
    queryFn: async () => {
      const res = await fetch("/api/webhooks/revolut");
      return res.ok ? res.json() : [];
    },
    refetchInterval: 2000,
  });
}