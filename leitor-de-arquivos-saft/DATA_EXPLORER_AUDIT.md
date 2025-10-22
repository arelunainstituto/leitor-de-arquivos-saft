# 📊 Data Explorer - Auditoria e Implementação

## 🔍 Estado Atual (ANTES)

### **Stack Técnico:**
- **Backend:** Express.js + TypeScript + Zod
- **Frontend:** Vanilla HTML/CSS/JavaScript + TailwindCSS
- **Database:** In-memory jobStore (desenvolvimento) / Prisma+Supabase (produção)
- **Parsing:** SAX parser para XML SAF-T

### **Dashboard Atual (Limitações):**
- ✅ Upload de arquivos SAF-T
- ✅ Extração automática de empresa e período
- ✅ KPIs básicos (totais agregados)
- ❌ **SEM tabelas interativas**
- ❌ **SEM paginação**
- ❌ **SEM filtros/sorting**
- ❌ **SEM drill-down**
- ❌ **SEM export CSV/Excel**
- ❌ **SEM navegação por teclado**
- ❌ **SEM debug de dados reais**

### **Dados Disponíveis mas NÃO Exibidos:**
- 589 Clientes (só mostra 10)
- 143 Produtos (só mostra 10)
- 588 Faturas (só mostra 20)
- 1,412 Linhas de Fatura (não mostra)
- 3 Impostos (mostra todos)

---

## 🎯 Objetivo (DEPOIS)

Transformar o dashboard em um **Data Explorer completo** com:

### **1. KPIs Clicáveis**
- Cards interativos que filtram a seção correspondente
- Tooltips com informações adicionais
- Visual feedback no hover/click
- Delta/percentual quando aplicável

### **2. Tabelas Interativas (Vanilla JS)**
- Paginação server-side (20 itens por página)
- Sorting por coluna (client-side ou server-side)
- Filtros por coluna (text, select, date range, number range)
- Busca global
- Column visibility toggle
- Sticky headers
- Zebra rows
- Loading skeletons
- Empty states com CTA
- Responsive (mobile-friendly)

### **3. Drill-Down**
- Click em row → Modal/Drawer com detalhes completos
- Tabs: Resumo, JSON, Relacionados
- Ações: Copiar ID, Download JSON, Ver relacionados
- Navegação: Anterior/Próximo
- Breadcrumbs

### **4. Export**
- CSV (PapaParse)
- Excel (SheetJS)
- Respeita filtros aplicados
- Respeita colunas visíveis
- Progresso de export
- Download automático

### **5. Debug Avançado**
- Amostras de dados reais (primeiros 5 de cada entidade)
- Contagens por status
- Tempos de parsing
- Warnings/erros com links para registros
- Performance metrics
- Network requests
- JSON viewer

### **6. Acessibilidade**
- Navegação por teclado (Tab, Enter, Esc)
- Atalhos (f=busca, e=export, ?=ajuda)
- ARIA labels
- Focus visible
- Screen reader friendly
- Contrast ratio WCAG AA

---

## 📦 Dependências Adicionadas

```bash
npm install papaparse xlsx --save
```

### **Frontend (CDN):**
- PapaParse: CSV export
- SheetJS: Excel export
- SortableJS (opcional): drag columns
- SimpleBar (opcional): custom scrollbar

---

## 🏗️ Arquitetura da Implementação

### **Backend (Express.js)**

```
src/
├── routes/
│   ├── saft.ts (existente, atualizar)
│   └── data-explorer.ts (NOVO)
├── controllers/
│   └── data-explorer.controller.ts (NOVO)
├── services/
│   ├── pagination.service.ts (NOVO)
│   └── export.service.ts (NOVO)
└── types/
    └── data-explorer.types.ts (NOVO)
```

### **API Endpoints (NOVOS):**

```typescript
// Paginados com filtros e sorting
GET /api/explorer/customers?page=1&pageSize=20&sort=name:asc&q=search&country=PT
GET /api/explorer/products?page=1&pageSize=20&sort=code:asc&type=P
GET /api/explorer/services?page=1&pageSize=20&sort=code:asc
GET /api/explorer/taxes?page=1&pageSize=20&sort=rate:desc
GET /api/explorer/invoices?page=1&pageSize=20&sort=date:desc&customerId=X&dateFrom=Y&dateTo=Z
GET /api/explorer/invoice-lines?page=1&pageSize=50&invoiceId=X

// Detalhes específicos
GET /api/explorer/customer/:id
GET /api/explorer/invoice/:id/full
GET /api/explorer/tax/:id/affected-invoices

// Export (respeit filtros)
GET /api/explorer/customers/export?format=csv&...filters
GET /api/explorer/invoices/export?format=xlsx&...filters

// Debug
GET /api/explorer/debug
GET /api/explorer/samples?entity=customers&limit=5
```

### **Response Format:**

```typescript
{
  success: true,
  data: [...], // Array de registros
  pagination: {
    page: 1,
    pageSize: 20,
    total: 589,
    totalPages: 30,
    hasNext: true,
    hasPrev: false
  },
  filters: {
    // Echo dos filtros aplicados
  },
  sorting: {
    field: "name",
    order: "asc"
  },
  meta: {
    queryTime: "45ms",
    cached: false
  }
}
```

### **Frontend (Vanilla JS)**

```
public/
├── js/
│   ├── app.js (existente, refatorar)
│   ├── data-explorer.js (NOVO)
│   ├── components/
│   │   ├── DataTable.js (NOVO)
│   │   ├── KpiCard.js (NOVO)
│   │   ├── Modal.js (NOVO)
│   │   ├── Filters.js (NOVO)
│   │   ├── Pagination.js (NOVO)
│   │   └── Exporter.js (NOVO)
│   ├── utils/
│   │   ├── api.js (NOVO)
│   │   ├── format.js (NOVO)
│   │   └── keyboard.js (NOVO)
│   └── lib/
│       ├── papaparse.min.js (CDN)
│       └── xlsx.full.min.js (CDN)
└── index.html (atualizar)
```

---

## 📋 Tipos e Esquemas (TypeScript)

### **Customer:**
```typescript
interface Customer {
  id: string;
  CustomerID: string;
  CompanyName: string;
  CustomerTaxID: string;
  Country?: string;
  City?: string;
  Email?: string;
  Telephone?: string;
  totalInvoices?: number;
  totalAmount?: number;
  createdAt: string;
  updatedAt: string;
}
```

### **Product:**
```typescript
interface Product {
  id: string;
  ProductCode: string;
  ProductDescription: string;
  ProductType: string;
  UnitOfMeasure?: string;
  price?: number;
  totalLines?: number;
  totalAmount?: number;
  createdAt: string;
  updatedAt: string;
}
```

### **Service:**
```typescript
interface Service {
  id: string;
  ProductCode: string; // Services use same structure as Products
  ProductDescription: string;
  ProductType: 'S';
  UnitOfMeasure?: string;
  price?: number;
  totalLines?: number;
  totalAmount?: number;
  createdAt: string;
  updatedAt: string;
}
```

### **Tax:**
```typescript
interface Tax {
  id: string;
  TaxType: string;
  TaxCode: string;
  TaxPercentage: number;
  Description?: string;
  totalBase?: number;
  totalTax?: number;
  affectedInvoices?: number;
}
```

### **Invoice:**
```typescript
interface Invoice {
  id: string;
  InvoiceNo: string;
  InvoiceType: string;
  InvoiceDate: string;
  CustomerID: string;
  CustomerName?: string;
  CustomerTaxID?: string;
  Currency?: string;
  NetTotal: number;
  TaxPayable: number;
  GrossTotal: number;
  lineCount: number;
  Line?: InvoiceLine[];
  Hash: string;
  SystemEntryDate: string;
}
```

### **InvoiceLine:**
```typescript
interface InvoiceLine {
  id: string;
  invoiceId: string;
  InvoiceNo: string;
  LineNumber: number;
  ProductCode: string;
  ProductDescription: string;
  Quantity: number;
  UnitPrice: number;
  DebitAmount?: number;
  CreditAmount?: number;
  TaxType: string;
  TaxCode: string;
  TaxPercentage: number;
  lineNet: number;
  lineTax: number;
  lineGross: number;
}
```

---

## 🔧 Componentes a Implementar

### **1. DataTable.js**
```javascript
class DataTable {
  constructor(config) {
    this.container = config.container;
    this.columns = config.columns;
    this.endpoint = config.endpoint;
    this.pageSize = config.pageSize || 20;
    this.sortable = config.sortable !== false;
    this.filterable = config.filterable !== false;
    this.exportable = config.exportable !== false;
    this.onRowClick = config.onRowClick;
    // ...
  }

  async fetchData(page, filters, sort) {}
  render() {}
  renderToolbar() {}
  renderTable() {}
  renderPagination() {}
  handleSort(field) {}
  handleFilter(field, value) {}
  handleExport(format) {}
}
```

### **2. KpiCard.js**
```javascript
class KpiCard {
  constructor(config) {
    this.container = config.container;
    this.title = config.title;
    this.value = config.value;
    this.icon = config.icon;
    this.color = config.color;
    this.onClick = config.onClick;
    this.tooltip = config.tooltip;
  }

  render() {}
  animateValue(from, to, duration) {}
}
```

### **3. Modal.js**
```javascript
class Modal {
  constructor(config) {
    this.title = config.title;
    this.content = config.content;
    this.size = config.size || 'lg';
    this.onClose = config.onClose;
    this.tabs = config.tabs;
  }

  open() {}
  close() {}
  renderTabs() {}
  renderContent() {}
  handleKeyboard(e) {}
}
```

---

## 📊 Colunas por Entidade

### **Customers Table:**
| Column | Type | Width | Sortable | Filterable |
|--------|------|-------|----------|------------|
| Code | Text | 100px | ✅ | ✅ (text) |
| Name | Text | 250px | ✅ | ✅ (text) |
| VAT | Text | 120px | ✅ | ✅ (text) |
| Country | Text | 80px | ✅ | ✅ (select) |
| City | Text | 150px | ✅ | ✅ (text) |
| Total Invoices | Number | 100px | ✅ | ✅ (range) |
| Total Amount | Currency | 120px | ✅ | ✅ (range) |
| Actions | Actions | 80px | ❌ | ❌ |

### **Products Table:**
| Column | Type | Width | Sortable | Filterable |
|--------|------|-------|----------|------------|
| Code | Text | 120px | ✅ | ✅ (text) |
| Description | Text | 300px | ✅ | ✅ (text) |
| Type | Badge | 80px | ✅ | ✅ (select) |
| Unit | Text | 80px | ✅ | ✅ (select) |
| Total Lines | Number | 100px | ✅ | ❌ |
| Total Amount | Currency | 120px | ✅ | ✅ (range) |
| Actions | Actions | 80px | ❌ | ❌ |

### **Invoices Table:**
| Column | Type | Width | Sortable | Filterable |
|--------|------|-------|----------|------------|
| Invoice No | Text | 150px | ✅ | ✅ (text) |
| Type | Badge | 100px | ✅ | ✅ (select) |
| Date | Date | 120px | ✅ | ✅ (range) |
| Customer | Text | 200px | ✅ | ✅ (text) |
| VAT | Text | 120px | ✅ | ✅ (text) |
| Net | Currency | 120px | ✅ | ✅ (range) |
| Tax | Currency | 100px | ✅ | ❌ |
| Gross | Currency | 120px | ✅ | ✅ (range) |
| Lines | Number | 80px | ✅ | ❌ |
| Actions | Actions | 80px | ❌ | ❌ |

---

## 🎨 UX/UI Guidelines

### **Layout:**
```
┌─────────────────────────────────────────────────────────┐
│ Header: Logo + Breadcrumbs + User                      │
├─────────────────────────────────────────────────────────┤
│ ┌─────────────────────────────────────────────────────┐ │
│ │ KPIs (Clicáveis)                                    │ │
│ │ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐ ┌──────┐       │ │
│ │ │Clientes│Products│Services│Impostos│Faturas│       │ │
│ │ │  589  │  143  │   23  │   3   │  588  │       │ │
│ │ └──────┘ └──────┘ └──────┘ └──────┘ └──────┘       │ │
│ └─────────────────────────────────────────────────────┘ │
├─────────────────────────────────────────────────────────┤
│ ┌─Sidebar (Tabs)────┐ ┌─Main Content──────────────────┐│
│ │                   │ │ ┌─Toolbar────────────────────┐││
│ │ ◉ Clientes       │ │ │ 🔍 Busca  [Filtros] [Export]│││
│ │ ○ Produtos       │ │ └────────────────────────────┘││
│ │ ○ Serviços       │ │ ┌─Table─────────────────────┐ ││
│ │ ○ Impostos       │ │ │  Sticky Header            │ ││
│ │ ○ Faturas        │ │ │  ───────────────────────  │ ││
│ │ ○ Linhas         │ │ │  Row 1                    │ ││
│ │ ○ Debug          │ │ │  Row 2 (hover)            │ ││
│ │                   │ │ │  Row 3                    │ ││
│ │                   │ │ │  ...                      │ ││
│ │                   │ │ └───────────────────────────┘ ││
│ │                   │ │ ┌─Pagination────────────────┐ ││
│ │                   │ │ │ ← 1 2 3 ... 30 →          │ ││
│ │                   │ │ └───────────────────────────┘ ││
│ └───────────────────┘ └───────────────────────────────┘│
└─────────────────────────────────────────────────────────┘
```

### **Estados:**
- **Loading:** Skeleton loader com pulse animation
- **Empty:** Ilustração + mensagem + CTA "Limpar filtros"
- **Error:** Mensagem + botão "Retry"
- **Success:** Dados + feedback visual

### **Interactions:**
- **Hover:** Background highlight + cursor pointer
- **Click:** Ripple effect + modal open
- **Sort:** Arrow icon + visual feedback
- **Filter:** Badge count + clear button
- **Export:** Progress bar + toast notification

---

## ⌨️ Keyboard Navigation

| Key | Action |
|-----|--------|
| `f` | Focus search input |
| `e` | Export current view |
| `Esc` | Close modal/clear search |
| `?` | Show keyboard shortcuts |
| `Tab` | Navigate between elements |
| `Enter` | Open selected row |
| `←` `→` | Navigate pagination |
| `Ctrl+C` | Copy selected row ID |

---

## 📈 Performance Targets

- **Initial Load:** < 2s
- **API Response:** < 300ms
- **Table Render:** < 500ms (20 rows)
- **Filter Apply:** < 200ms
- **Export 1000 rows:** < 3s
- **Modal Open:** < 100ms
- **Lighthouse Score:** > 90

---

## ✅ Definition of Done (DoD)

- [ ] **KPIs** clicáveis filtram seção correta
- [ ] **Tabelas** com paginação, sort, filtros, busca
- [ ] **Export** CSV e XLSX respeita filtros
- [ ] **Drill-down** com modal/drawer completo
- [ ] **Debug** mostra amostras reais de dados
- [ ] **A11y** básica (keyboard, ARIA, tooltips)
- [ ] **States** (loading, empty, error) implementados
- [ ] **Responsive** (mobile-friendly)
- [ ] **Tests** (manuais) passando
- [ ] **Docs** atualizadas

---

## 🚀 Plano de Implementação

### **Fase 1: Backend API** (2h)
1. Criar tipos TypeScript
2. Implementar pagination service
3. Criar API endpoints paginados
4. Adicionar filtros e sorting
5. Implementar export endpoints
6. Adicionar debug endpoint

### **Fase 2: Frontend Components** (3h)
1. Criar DataTable component
2. Criar KpiCard component
3. Criar Modal component
4. Criar Filters component
5. Criar Pagination component
6. Criar Exporter component

### **Fase 3: Integration** (2h)
1. Conectar KPIs com tabelas
2. Implementar drill-down
3. Conectar export
4. Implementar debug panel
5. Adicionar keyboard navigation

### **Fase 4: Polish & QA** (1h)
1. Loading states
2. Empty states
3. Error handling
4. Responsive design
5. A11y improvements
6. Performance optimization

---

**Total Estimado: 8 horas de desenvolvimento**

Este documento serve como guia para a implementação completa do Data Explorer.

