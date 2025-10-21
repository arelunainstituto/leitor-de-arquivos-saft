import { z } from "zod";
import { ApiClient } from "../client";

const BASE = process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:4000";

export const HealthSchema = z.object({ message: z.string().optional() }).or(z.literal("ok")).transform((val) => {
  if (typeof val === "string") return { message: val };
  return val;
});
export type HealthResponse = z.infer<typeof HealthSchema>;

export const backendClient = new ApiClient({ baseUrl: BASE });

export async function getHealth() {
  return backendClient.request<HealthResponse>("/health", HealthSchema, {
    method: "GET",
    timeoutMs: 5000,
    retries: 1,
  });
}