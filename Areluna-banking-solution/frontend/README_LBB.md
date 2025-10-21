# LunaBotBank (LBB) - Documentação da Interface

## 📋 Visão Geral

O LunaBotBank é uma solução moderna e robusta para gestão bancária integrada ao Revolut Business. Esta interface foi desenvolvida com foco em usabilidade, performance e segurança.

## 🚀 Tecnologias Utilizadas

- **Next.js 15** - Framework React com App Router
- **React 19** - Biblioteca UI
- **TypeScript** - Tipagem estática
- **Tailwind CSS** - Estilização
- **React Query** - Gerenciamento de estado assíncrono
- **React Hook Form + Zod** - Formulários e validação
- **Lucide React** - Ícones
- **MSW** - Mock Service Worker para desenvolvimento

## 🏗️ Estrutura do Projeto

```
frontend/
├── src/
│   ├── app/                    # Páginas do App Router
│   │   ├── page.tsx           # Dashboard principal
│   │   ├── pagamentos/        # Página de pagamentos
│   │   ├── transferencias/    # Página de transferências
│   │   ├── cambio/            # Página de câmbio
│   │   └── layout.tsx         # Layout raiz
│   │
│   ├── components/
│   │   ├── ui/                # Componentes base (Button, Card, etc.)
│   │   ├── layout/            # Layout principal e navegação
│   │   ├── dashboard/         # Componentes do dashboard
│   │   ├── payments/          # Componentes de pagamentos
│   │   ├── transfers/         # Componentes de transferências
│   │   └── exchange/          # Componentes de câmbio
│   │
│   ├── hooks/
│   │   ├── revolut/           # Hooks de integração Revolut
│   │   ├── useAutoRefresh.ts  # Auto-refresh de queries
│   │   └── useMswReady.ts     # MSW ready state
│   │
│   ├── lib/
│   │   ├── api/               # Cliente API e serviços
│   │   ├── revolut/           # Schemas e tipos Revolut
│   │   └── utils/             # Utilitários (export, IBAN, etc.)
│   │
│   └── contexts/
│       └── theme-context.tsx  # Contexto de tema
│
└── public/                    # Arquivos estáticos
```

## 🎨 Sistema de Design

### Componentes UI

Todos os componentes seguem o padrão shadcn/ui adaptado:

- **Button** - Botões com variantes e estados de loading
- **Card** - Cards para conteúdo
- **Badge** - Tags e indicadores
- **Input/Textarea/Select** - Campos de formulário com validação
- **Skeleton** - Loading states
- **Toast** - Notificações
- **DataTable** - Tabelas com pesquisa e paginação
- **FilterBar** - Filtros dinâmicos

### Tema

O sistema suporta 3 modos:
- **Light** - Tema claro
- **Dark** - Tema escuro  
- **System** - Segue preferência do sistema

A preferência é salva em `localStorage` e persiste entre sessões.

## 🔌 Integração Revolut Business

### Autenticação

A autenticação com Revolut é gerenciada via OAuth2. Configure as variáveis de ambiente:

```env
NEXT_PUBLIC_REVOLUT_API_BASE=https://api.revolut.com/business
NEXT_PUBLIC_REVOLUT_API_TOKEN=your_token_here
NEXT_PUBLIC_REVOLUT_ENV=sandbox
```

### Hooks Disponíveis

#### Contas
```tsx
const { data, isLoading, refetch } = useRevolutAccounts();
```

#### Transações
```tsx
const { data, isLoading } = useRevolutTransactions({
  account_id: "acc_123",
  limit: 10
});
```

#### Pagamentos
```tsx
const createPayment = useCreateRevolutPayment();

await createPayment.mutateAsync({
  request_id: "unique_id",
  amount: 1000,
  currency: "EUR",
  receiver: {
    name: "Fornecedor",
    iban: "PT50..."
  }
});
```

#### Transferências
```tsx
const createTransfer = useCreateRevolutTransfer();

await createTransfer.mutateAsync({
  request_id: "unique_id",
  amount: 500,
  currency: "EUR",
  source_account_id: "acc_1",
  target_account_id: "acc_2"
});
```

#### Câmbio
```tsx
const { data: rate } = useRevolutRate("EUR-USD");
```

## 📊 Funcionalidades

### Dashboard
- **Saldos** - Visualização consolidada de contas
- **Transações Recentes** - Últimas transações com filtros
- **Ações Rápidas** - Acesso rápido a operações
- **Alertas** - Notificações importantes
- **Auto-refresh** - Atualização automática a cada 60s

### Pagamentos
- **Formulário Inteligente** - Validação de IBAN
- **Upload de Faturas** - Suporte a PDF/Imagem (OCR placeholder)
- **Aprovação em 2 Níveis** - Workflow de aprovação
- **Histórico** - Lista de pagamentos com estados

### Transferências
- **Transferências Internas** - Entre contas próprias
- **Validação IBAN** - Validação completa de IBAN
- **Estimativa de Taxa** - Cálculo em tempo real
- **Histórico** - Registro de transferências

### Câmbio
- **Cotações em Tempo Real** - Taxas atualizadas a cada 30s
- **Calculadora** - Estimativa de conversão
- **Múltiplos Pares** - EUR/USD, EUR/GBP, etc.
- **Histórico** - Registro de conversões

## 🛠️ Utilitários

### Export de Dados

```tsx
import { exportToCSV, exportToJSON, exportToPDF } from "@/lib/utils/export";

// CSV
exportToCSV(transactions, [
  { key: "id", label: "ID" },
  { key: "amount", label: "Valor" },
], { filename: "transactions.csv" });

// JSON
exportToJSON(data, { filename: "export.json" });

// PDF
exportToPDF(data, columns, { filename: "report.pdf" });
```

### Validação IBAN

```tsx
import { validateIBAN, formatIBAN, maskIBAN } from "@/lib/utils/iban";

validateIBAN("PT50000000000000000000000"); // true/false
formatIBAN("PT50000000000000000000000"); // "PT50 0000 0000 0000 0000 0000 0"
maskIBAN("PT50000000000000000000000"); // "PT50 **** **** **** **** **** 0000"
```

### DataTable

```tsx
<DataTable
  data={transactions}
  columns={[
    { key: "id", label: "ID" },
    { key: "amount", label: "Valor", render: (val) => formatCurrency(val) },
  ]}
  searchable
  searchKeys={["id", "description"]}
  paginated
  pageSize={20}
  exportable
  onExport={() => exportToCSV(transactions, columns)}
/>
```

## 🎯 Boas Práticas

### Performance
- Auto-refresh configurável com `useAutoRefresh`
- Skeleton loaders durante carregamento
- Paginação de grandes listas
- Memoização de cálculos pesados

### UX
- Feedback visual em todas as ações (toasts)
- Estados de loading claros
- Validação em tempo real
- Mensagens de erro amigáveis

### Segurança
- Validação no cliente E servidor
- Tokens nunca expostos no código
- CORS configurado corretamente
- Sanitização de inputs

## 🧪 Testes

### Executar Testes
```bash
npm run test          # Unit tests
npm run test:watch    # Watch mode
npm run test:e2e      # E2E tests
```

### Estrutura de Testes
```
tests/
├── e2e/
│   ├── exchange.spec.ts
│   └── revolut.spec.ts
└── unit/
    └── components/
```

## 🚀 Deploy

### Build de Produção
```bash
npm run build
npm run start
```

### Variáveis de Ambiente
Certifique-se de configurar todas as variáveis necessárias:
- `NEXT_PUBLIC_REVOLUT_API_BASE`
- `NEXT_PUBLIC_REVOLUT_API_TOKEN`
- `NEXT_PUBLIC_REVOLUT_ENV`

## 📝 Roadmap

- [ ] Dashboard customizável com drag & drop
- [ ] OCR real para parsing de faturas
- [ ] Integração ERP via webhooks
- [ ] Notificações push
- [ ] Relatórios avançados
- [ ] Multi-idioma (i18n)
- [ ] App mobile (React Native)

## 🤝 Contribuindo

1. Fork o projeto
2. Crie uma branch (`git checkout -b feature/nova-funcionalidade`)
3. Commit suas mudanças (`git commit -m 'Adiciona nova funcionalidade'`)
4. Push para a branch (`git push origin feature/nova-funcionalidade`)
5. Abra um Pull Request

## 📄 Licença

Projeto proprietário - Grupo AreLuna © 2025

---

**Desenvolvido com ❤️ por LunaBotBank Team**

