import { http, HttpResponse } from "msw";
import { revolutHandlers } from "./handlers/revolut";

// Global handlers aggregator. Keep non-Revolut handlers here (e.g., local backend health)
export const handlers = [
  // Backend health mock (in case backend is down)
  http.get("http://localhost:4000/health", async () => {
    return HttpResponse.text("ok", { status: 200 });
  }),

  // Revolut API mocks (scoped in ./handlers/revolut.ts) with simulation modes
  ...revolutHandlers,
];