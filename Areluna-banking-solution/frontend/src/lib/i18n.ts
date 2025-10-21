type Lang = "pt" | "en";

const dict = {
  pt: {
    connectService: "Conectar ao serviço",
    health: "Saúde",
    status: "Status",
    online: "Online",
    offline: "Offline",
    checking: "Verificando",
    accounts: "Contas",
    transactions: "Transações",
    payments: "Pagamentos",
    transfers: "Transferências",
    exchange: "Câmbio",
    actions: "Ações",
    create: "Criar",
    edit: "Editar",
    delete: "Apagar",
    exportCsv: "Exportar CSV",
    exportJson: "Exportar JSON",
    emptyState: "Nenhum dado encontrado.",
    configureEnv: "Configure variáveis de ambiente para habilitar esta integração.",
  },
  en: {
    connectService: "Connect to service",
    health: "Health",
    status: "Status",
    online: "Online",
    offline: "Offline",
    checking: "Checking",
    accounts: "Accounts",
    transactions: "Transactions",
    payments: "Payments",
    transfers: "Transfers",
    exchange: "Exchange",
    actions: "Actions",
    create: "Create",
    edit: "Edit",
    delete: "Delete",
    exportCsv: "Export CSV",
    exportJson: "Export JSON",
    emptyState: "No data found.",
    configureEnv: "Set environment variables to enable this integration.",
  },
};

export function t(key: keyof typeof dict["pt"], lang: Lang = "pt"): string {
  // fallback to 'en' when missing
  return dict[lang]?.[key] ?? dict["en"][key];
}