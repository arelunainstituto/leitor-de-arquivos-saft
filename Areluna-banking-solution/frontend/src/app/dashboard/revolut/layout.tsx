import Link from "next/link";

export default function RevolutLayout({ children }: { children: React.ReactNode }) {
  const navItems = [
    { href: "/dashboard/revolut/accounts", label: "Contas" },
    { href: "/dashboard/revolut/transactions", label: "Transações" },
    { href: "/dashboard/revolut/payments", label: "Pagamentos" },
    { href: "/dashboard/revolut/transfers", label: "Transferências" },
    { href: "/dashboard/revolut/exchange", label: "Câmbio" },
    { href: "/dashboard/revolut/counterparties", label: "Contrapartes" },
    { href: "/dashboard/revolut/cards", label: "Cartões" },
    { href: "/dashboard/revolut/webhooks", label: "Webhooks" },
    { href: "/dashboard/revolut/team", label: "Times" },
    { href: "/dashboard/revolut/schedules", label: "Agendamentos" },
  ];

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-semibold">Revolut / Operações</h1>
      </div>
      <nav className="flex flex-wrap gap-2 rounded p-2 bg-surface-1 border border-default">
        {navItems.map((item) => (
          <Link
            key={item.href}
            href={item.href}
            className="px-2 py-1 text-sm rounded border border-default hover:bg-surface-2 focus:outline-none focus-visible:focus-ring"
          >
            {item.label}
          </Link>
        ))}
      </nav>
      <div className="rounded-lg border border-default bg-surface-1">
        {children}
      </div>
    </div>
  );
}