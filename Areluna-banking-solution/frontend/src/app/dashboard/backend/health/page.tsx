"use client";
import { useBackendHealth } from "@/hooks/useBackendHealth";

export default function BackendHealthPage() {
  const { data, isLoading, isError } = useBackendHealth();

  return (
    <div className="p-6 space-y-4">
      <h1 className="text-xl font-semibold">Backend / Health</h1>
      <div className="rounded-lg border p-4">
        {isLoading && <p>Carregando...</p>}
        {isError && <p className="text-red-600">Offline</p>}
        {data && (
          <p className="text-green-700">Online: {typeof data === "object" ? data.message ?? "ok" : String(data)}</p>
        )}
      </div>
    </div>
  );
}