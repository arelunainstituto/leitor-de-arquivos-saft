export default function DashboardHome() {
  return (
    <div className="p-6 space-y-4">
      <h1 className="text-2xl font-semibold">LBB Dashboard</h1>
      <p className="text-sm text-neutral-600">Selecione um serviço para explorar endpoints e interagir com recursos.</p>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <a href="/dashboard/backend/health" className="border rounded-lg p-4 hover:bg-neutral-50">
          <h2 className="font-medium">Backend</h2>
          <p className="text-sm">Health endpoint</p>
        </a>
        <a href="/dashboard/revolut/accounts" className="border rounded-lg p-4 hover:bg-neutral-50">
          <h2 className="font-medium">Revolut</h2>
          <p className="text-sm">Contas, transações, pagamentos, transferências, câmbio</p>
        </a>
        <a href="/dev/api-explorer" className="border rounded-lg p-4 hover:bg-neutral-50">
          <h2 className="font-medium">API Explorer</h2>
          <p className="text-sm">Catálogo de endpoints detectados</p>
        </a>
      </div>
    </div>
  );
}