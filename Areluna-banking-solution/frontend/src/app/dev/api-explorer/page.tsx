"use client";
import { useMemo, useState } from "react";
import Link from "next/link";
import { endpointsCatalog, type EndpointMeta } from "@/lib/api/catalog";

export default function ApiExplorerPage() {
  const [q, setQ] = useState("");

  const endpoints: EndpointMeta[] = useMemo(() => {
    const term = q.toLowerCase();
    return endpointsCatalog.filter((e: EndpointMeta) => {
      const h = [e.service, e.resource, e.method, e.url, e.auth ?? "", e.hook ?? "", e.page ?? ""].join(" ").toLowerCase();
      return h.includes(term);
    });
  }, [q]);

  const grouped: Array<[string, EndpointMeta[]]> = useMemo(() => {
    const map = new Map<string, EndpointMeta[]>();
    endpoints.forEach((e: EndpointMeta) => {
      const list = map.get(e.service) ?? [];
      list.push(e);
      map.set(e.service, list);
    });
    return Array.from(map.entries());
  }, [endpoints]);

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-semibold">API Explorer</h1>
        <input
          className="border rounded px-2 py-1 w-64"
          placeholder="Search endpoints..."
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>

      {grouped.map(([service, list]) => (
        <div key={service} className="space-y-2">
          <h2 className="text-lg font-medium">{service}</h2>
          <div className="rounded-lg border">
            <table className="w-full text-sm">
              <thead className="bg-neutral-100">
                <tr>
                  <th className="text-left p-2">Method</th>
                  <th className="text-left p-2">Resource</th>
                  <th className="text-left p-2">URL</th>
                  <th className="text-left p-2">Auth</th>
                  <th className="text-left p-2">Hook</th>
                  <th className="text-left p-2">Page</th>
                </tr>
              </thead>
              <tbody>
                {list.map((e: EndpointMeta) => (
                  <tr key={`${e.service}_${e.resource}_${e.method}`} className="border-t">
                    <td className="p-2"><span className="px-2 py-1 rounded bg-neutral-200 text-neutral-800">{e.method}</span></td>
                    <td className="p-2">{e.resource}</td>
                    <td className="p-2 font-mono break-all">{e.url}</td>
                    <td className="p-2">{e.auth ?? ""}</td>
                    <td className="p-2">{e.hook ?? "-"}</td>
                    <td className="p-2">
                      {e.page ? (
                        <Link href={e.page} className="text-blue-600 underline">Open</Link>
                      ) : (
                        <span className="text-neutral-500">-</span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ))}

      {grouped.length === 0 && (
        <div className="p-4 rounded border">
          <p>No endpoints found.</p>
          <p className="text-sm text-neutral-600">Try clearing the search or check the endpoint catalog.</p>
        </div>
      )}
    </div>
  );
}