# 🚀 Data Explorer - Guia de Implementação Executivo

## ✅ Status Atual

### **Concluído:**
- [x] Auditoria completa do projeto
- [x] Tipos TypeScript definidos (`data-explorer.types.ts`)
- [x] Serviço de paginação implementado (`pagination.service.ts`)
- [x] Dependências instaladas (papaparse, xlsx)

### **Em Andamento:**
Este guia fornece os passos restantes para completar o Data Explorer em **fases progressivas**.

---

## 📦 Arquivos Criados

```
src/
├── types/
│   └── data-explorer.types.ts ✅ CRIADO
├── services/
│   ├── pagination.service.ts ✅ CRIADO
│   └── export.service.ts (próximo)
├── controllers/
│   └── data-explorer.controller.ts (próximo)
└── routes/
    └── data-explorer.ts (próximo)

public/
├── js/
│   ├── components/
│   │   ├── DataTable.js (próximo)
│   │   ├── KpiCard.js (próximo)
│   │   └── Modal.js (próximo)
│   └── data-explorer.js (próximo)
└── libs/
    ├── papaparse.min.js (CDN)
    └── xlsx.full.min.js (CDN)
```

---

## 🎯 Implementação Fase a Fase

### **FASE 1: Backend API** ⏱️ 2h

#### **1.1 Export Service**

Criar `src/services/export.service.ts`:

```typescript
import Papa from 'papaparse';
import xlsx from 'xlsx';

export class ExportService {
  static toCSV(data: any[], columns?: string[]): string {
    const fields = columns || Object.keys(data[0] || {});
    return Papa.unparse(data, { fields });
  }

  static toExcel(data: any[], sheetName: string = 'Data'): Buffer {
    const worksheet = xlsx.utils.json_to_sheet(data);
    const workbook = xlsx.utils.book_new();
    xlsx.utils.book_append_sheet(workbook, worksheet, sheetName);
    return xlsx.write(workbook, { type: 'buffer', bookType: 'xlsx' });
  }
}
```

#### **1.2 Data Explorer Controller**

Criar `src/controllers/data-explorer.controller.ts`:

```typescript
import { Request, Response } from 'express';
import { PaginationService } from '../services/pagination.service.js';
import { jobStore } from '../services/job-store.js';

export class DataExplorerController {
  static async getCustomers(req: Request, res: Response) {
    try {
      const { jobId } = req.params;
      const params = PaginationService.parseQueryParams(req.query);
      
      const job = jobStore.get(jobId);
      if (!job || !job.parsedData) {
        return res.status(404).json({
          success: false,
          error: 'Job not found or data not available'
        });
      }

      const customers = job.parsedData.MasterFiles?.Customer || [];
      const result = PaginationService.paginate(customers, params);
      
      res.json(result);
    } catch (error) {
      res.status(500).json({
        success: false,
        error: 'Failed to fetch customers'
      });
    }
  }

  // Similar methods for products, services, taxes, invoices, lines
  static async getProducts(req: Request, res: Response) { /* ... */ }
  static async getServices(req: Request, res: Response) { /* ... */ }
  static async getTaxes(req: Request, res: Response) { /* ... */ }
  static async getInvoices(req: Request, res: Response) { /* ... */ }
  static async getInvoiceLines(req: Request, res: Response) { /* ... */ }
  
  static async exportData(req: Request, res: Response) {
    const { format } = req.query;
    // Use ExportService.toCSV() or toExcel()
  }

  static async getDebugInfo(req: Request, res: Response) {
    // Return samples, counts, warnings, errors
  }
}
```

#### **1.3 API Routes**

Criar `src/routes/data-explorer.ts`:

```typescript
import { Router } from 'express';
import { DataExplorerController } from '../controllers/data-explorer.controller.js';

const router = Router();

// Paginação + Filtros + Sort
router.get('/:jobId/customers', DataExplorerController.getCustomers);
router.get('/:jobId/products', DataExplorerController.getProducts);
router.get('/:jobId/services', DataExplorerController.getServices);
router.get('/:jobId/taxes', DataExplorerController.getTaxes);
router.get('/:jobId/invoices', DataExplorerController.getInvoices);
router.get('/:jobId/invoice-lines', DataExplorerController.getInvoiceLines);

// Export
router.get('/:jobId/:entity/export', DataExplorerController.exportData);

// Debug
router.get('/:jobId/debug', DataExplorerController.getDebugInfo);

export default router;
```

#### **1.4 Integrar no Express**

Atualizar `src/index.ts`:

```typescript
import dataExplorerRoutes from './routes/data-explorer.js';

// ...
app.use('/api/explorer', dataExplorerRoutes);
```

---

### **FASE 2: Frontend Components** ⏱️ 3h

#### **2.1 DataTable Component**

Criar `public/js/components/DataTable.js`:

```javascript
class DataTable {
  constructor(config) {
    this.container = typeof config.container === 'string' 
      ? document.querySelector(config.container)
      : config.container;
    this.endpoint = config.endpoint;
    this.columns = config.columns;
    this.pageSize = config.pageSize || 20;
    this.currentPage = 1;
    this.filters = config.defaultFilters || {};
    this.sort = config.defaultSort || '';
    this.onRowClick = config.onRowClick;
    
    this.init();
  }

  async init() {
    this.renderToolbar();
    this.renderTable();
    this.renderPagination();
    await this.fetchData();
  }

  renderToolbar() {
    const toolbar = document.createElement('div');
    toolbar.className = 'data-table-toolbar flex items-center justify-between mb-4';
    toolbar.innerHTML = `
      <div class="flex items-center space-x-2">
        <input
          type="text"
          placeholder="Buscar..."
          class="search-input px-4 py-2 border rounded-lg"
          id="search-${this.generateId()}"
        />
        <button class="filter-btn btn-secondary">
          <i class="fas fa-filter"></i> Filtros
        </button>
      </div>
      <div class="flex items-center space-x-2">
        <button class="export-csv-btn btn-secondary">
          <i class="fas fa-file-csv"></i> CSV
        </button>
        <button class="export-excel-btn btn-secondary">
          <i class="fas fa-file-excel"></i> Excel
        </button>
      </div>
    `;
    this.container.appendChild(toolbar);

    // Event listeners
    const searchInput = toolbar.querySelector('.search-input');
    searchInput.addEventListener('input', this.debounce((e) => {
      this.search = e.target.value;
      this.currentPage = 1;
      this.fetchData();
    }, 300));

    toolbar.querySelector('.export-csv-btn').addEventListener('click', () => this.export('csv'));
    toolbar.querySelector('.export-excel-btn').addEventListener('click', () => this.export('xlsx'));
  }

  renderTable() {
    const tableContainer = document.createElement('div');
    tableContainer.className = 'table-container overflow-x-auto';
    tableContainer.innerHTML = `
      <table class="data-table w-full">
        <thead class="sticky top-0 bg-gray-800">
          <tr>
            ${this.columns.map(col => `
              <th class="px-4 py-3 text-left ${col.sortable ? 'sortable cursor-pointer' : ''}"
                  data-field="${col.field}"
                  style="width: ${col.width || 'auto'}">
                ${col.header}
                ${col.sortable ? '<i class="fas fa-sort ml-2"></i>' : ''}
              </th>
            `).join('')}
          </tr>
        </thead>
        <tbody class="table-body">
          <!-- Rows will be inserted here -->
        </tbody>
      </table>
    `;
    this.container.appendChild(tableContainer);

    // Sort listeners
    tableContainer.querySelectorAll('th.sortable').forEach(th => {
      th.addEventListener('click', () => {
        const field = th.dataset.field;
        const currentOrder = this.sort.startsWith(field + ':') ? this.sort.split(':')[1] : 'asc';
        this.sort = `${field}:${currentOrder === 'asc' ? 'desc' : 'asc'}`;
        this.fetchData();
      });
    });
  }

  renderPagination() {
    const paginationContainer = document.createElement('div');
    paginationContainer.className = 'pagination-container mt-4';
    this.container.appendChild(paginationContainer);
  }

  async fetchData() {
    this.showLoading();

    const params = new URLSearchParams({
      page: this.currentPage,
      pageSize: this.pageSize,
      ...(this.sort && { sort: this.sort }),
      ...(this.search && { q: this.search }),
      ...this.filters
    });

    try {
      const response = await fetch(`${this.endpoint}?${params}`);
      const result = await response.json();

      if (result.success) {
        this.renderRows(result.data);
        this.updatePagination(result.pagination);
      } else {
        this.showError('Failed to load data');
      }
    } catch (error) {
      this.showError(error.message);
    }
  }

  renderRows(data) {
    const tbody = this.container.querySelector('.table-body');
    
    if (data.length === 0) {
      tbody.innerHTML = `
        <tr>
          <td colspan="${this.columns.length}" class="text-center py-12 text-gray-400">
            <i class="fas fa-inbox text-5xl mb-4"></i>
            <p>Nenhum registro encontrado</p>
          </td>
        </tr>
      `;
      return;
    }

    tbody.innerHTML = data.map(row => `
      <tr class="table-row hover:bg-gray-700 transition-colors cursor-pointer"
          data-id="${row.id || ''}">
        ${this.columns.map(col => `
          <td class="px-4 py-3" style="text-align: ${col.align || 'left'}">
            ${col.render ? col.render(row[col.field], row) : (row[col.field] || '-')}
          </td>
        `).join('')}
      </tr>
    `).join('');

    // Row click events
    tbody.querySelectorAll('.table-row').forEach((tr, index) => {
      tr.addEventListener('click', () => {
        if (this.onRowClick) {
          this.onRowClick(data[index]);
        }
      });
    });
  }

  updatePagination(pagination) {
    const container = this.container.querySelector('.pagination-container');
    container.innerHTML = `
      <div class="flex items-center justify-between">
        <div class="text-sm text-gray-400">
          Mostrando ${(pagination.page - 1) * pagination.pageSize + 1} - 
          ${Math.min(pagination.page * pagination.pageSize, pagination.total)} de ${pagination.total}
        </div>
        <div class="flex items-center space-x-2">
          <button class="btn-pagination ${!pagination.hasPrev ? 'opacity-50 cursor-not-allowed' : ''}"
                  ${!pagination.hasPrev ? 'disabled' : ''}
                  data-action="prev">
            <i class="fas fa-chevron-left"></i>
          </button>
          <span class="text-sm">Página ${pagination.page} de ${pagination.totalPages}</span>
          <button class="btn-pagination ${!pagination.hasNext ? 'opacity-50 cursor-not-allowed' : ''}"
                  ${!pagination.hasNext ? 'disabled' : ''}
                  data-action="next">
            <i class="fas fa-chevron-right"></i>
          </button>
        </div>
      </div>
    `;

    // Pagination events
    container.querySelector('[data-action="prev"]')?.addEventListener('click', () => {
      if (pagination.hasPrev) {
        this.currentPage--;
        this.fetchData();
      }
    });

    container.querySelector('[data-action="next"]')?.addEventListener('click', () => {
      if (pagination.hasNext) {
        this.currentPage++;
        this.fetchData();
      }
    });
  }

  showLoading() {
    const tbody = this.container.querySelector('.table-body');
    tbody.innerHTML = `
      <tr>
        <td colspan="${this.columns.length}" class="text-center py-12">
          <div class="animate-spin rounded-full h-12 w-12 border-b-2 border-yellow-500 mx-auto"></div>
          <p class="mt-4 text-gray-400">Carregando...</p>
        </td>
      </tr>
    `;
  }

  showError(message) {
    const tbody = this.container.querySelector('.table-body');
    tbody.innerHTML = `
      <tr>
        <td colspan="${this.columns.length}" class="text-center py-12 text-red-400">
          <i class="fas fa-exclamation-triangle text-5xl mb-4"></i>
          <p>${message}</p>
        </td>
      </tr>
    `;
  }

  async export(format) {
    const params = new URLSearchParams({
      format,
      ...(this.sort && { sort: this.sort }),
      ...(this.search && { q: this.search }),
      ...this.filters
    });

    window.location.href = `${this.endpoint}/export?${params}`;
  }

  debounce(func, wait) {
    let timeout;
    return function(...args) {
      clearTimeout(timeout);
      timeout = setTimeout(() => func.apply(this, args), wait);
    };
  }

  generateId() {
    return Math.random().toString(36).substr(2, 9);
  }
}
```

#### **2.2 KpiCard Component**

Criar `public/js/components/KpiCard.js`:

```javascript
class KpiCard {
  constructor(config) {
    this.container = typeof config.container === 'string'
      ? document.querySelector(config.container)
      : config.container;
    this.title = config.title;
    this.value = config.value;
    this.icon = config.icon;
    this.color = config.color;
    this.onClick = config.onClick;
    this.tooltip = config.tooltip;
    this.delta = config.delta;

    this.render();
  }

  render() {
    const card = document.createElement('div');
    card.className = `kpi-card bg-gradient-to-br from-gray-700 to-gray-800 rounded-2xl p-6 
                     shadow-xl transition-all duration-200 hover:scale-105 hover:shadow-2xl
                     ${this.onClick ? 'cursor-pointer' : ''}`;
    
    if (this.tooltip) {
      card.title = this.tooltip;
    }

    card.innerHTML = `
      <div class="flex items-center justify-between mb-4">
        <div class="text-5xl ${this.color}">
          <i class="${this.icon}"></i>
        </div>
        ${this.delta ? `
          <div class="text-sm px-2 py-1 rounded-full ${this.getDeltaClass()}">
            <i class="fas fa-${this.getDeltaIcon()}"></i>
            ${Math.abs(this.delta.value)}%
          </div>
        ` : ''}
      </div>
      <div class="kpi-value text-4xl font-bold mb-2 ${this.color}">${this.value}</div>
      <div class="text-sm text-gray-400">${this.title}</div>
    `;

    if (this.onClick) {
      card.addEventListener('click', this.onClick);
    }

    this.container.appendChild(card);
  }

  getDeltaClass() {
    switch (this.delta.trend) {
      case 'up': return 'bg-green-500/20 text-green-400';
      case 'down': return 'bg-red-500/20 text-red-400';
      default: return 'bg-gray-500/20 text-gray-400';
    }
  }

  getDeltaIcon() {
    switch (this.delta.trend) {
      case 'up': return 'arrow-up';
      case 'down': return 'arrow-down';
      default: return 'minus';
    }
  }
}
```

#### **2.3 Modal Component**

Criar `public/js/components/Modal.js`:

```javascript
class Modal {
  constructor(config) {
    this.title = config.title;
    this.content = config.content;
    this.size = config.size || 'lg';
    this.tabs = config.tabs;
    this.actions = config.actions;
    this.onClose = config.onClose;
    this.closeOnEscape = config.closeOnEscape !== false;
    this.closeOnClickOutside = config.closeOnClickOutside !== false;

    this.render();
  }

  render() {
    // Create modal overlay
    this.overlay = document.createElement('div');
    this.overlay.className = 'modal-overlay fixed inset-0 bg-black/70 z-50 flex items-center justify-center';
    
    // Create modal container
    const modal = document.createElement('div');
    modal.className = `modal-container bg-gray-800 rounded-2xl shadow-2xl 
                      ${this.getSizeClass()} max-h-[90vh] flex flex-col`;
    
    modal.innerHTML = `
      <div class="modal-header flex items-center justify-between p-6 border-b border-gray-700">
        <h2 class="text-2xl font-bold">${this.title}</h2>
        <button class="modal-close text-gray-400 hover:text-white transition-colors">
          <i class="fas fa-times text-2xl"></i>
        </button>
      </div>
      ${this.tabs ? this.renderTabs() : ''}
      <div class="modal-body p-6 overflow-y-auto flex-1">
        ${typeof this.content === 'string' ? this.content : ''}
      </div>
      ${this.actions ? this.renderActions() : ''}
    `;

    if (typeof this.content !== 'string') {
      modal.querySelector('.modal-body').appendChild(this.content);
    }

    this.overlay.appendChild(modal);
    document.body.appendChild(this.overlay);

    // Event listeners
    modal.querySelector('.modal-close').addEventListener('click', () => this.close());
    
    if (this.closeOnClickOutside) {
      this.overlay.addEventListener('click', (e) => {
        if (e.target === this.overlay) {
          this.close();
        }
      });
    }

    if (this.closeOnEscape) {
      document.addEventListener('keydown', this.handleEscape);
    }

    // Prevent body scroll
    document.body.style.overflow = 'hidden';
  }

  renderTabs() {
    return `
      <div class="modal-tabs flex border-b border-gray-700">
        ${this.tabs.map((tab, index) => `
          <button class="tab-btn px-6 py-3 ${index === 0 ? 'active' : ''}" data-tab="${tab.id}">
            ${tab.label}
          </button>
        `).join('')}
      </div>
    `;
  }

  renderActions() {
    return `
      <div class="modal-actions flex items-center justify-end space-x-2 p-6 border-t border-gray-700">
        ${this.actions.map(action => `
          <button class="btn ${this.getActionClass(action.variant)}"
                  data-action="${action.label}">
            ${action.label}
          </button>
        `).join('')}
      </div>
    `;
  }

  getSizeClass() {
    const sizes = {
      sm: 'w-full max-w-md',
      md: 'w-full max-w-2xl',
      lg: 'w-full max-w-4xl',
      xl: 'w-full max-w-6xl',
      full: 'w-full max-w-7xl'
    };
    return sizes[this.size] || sizes.lg;
  }

  getActionClass(variant) {
    const classes = {
      primary: 'btn-primary',
      secondary: 'btn-secondary',
      danger: 'btn-danger'
    };
    return classes[variant] || classes.secondary;
  }

  handleEscape = (e) => {
    if (e.key === 'Escape') {
      this.close();
    }
  };

  close() {
    document.removeEventListener('keydown', this.handleEscape);
    document.body.style.overflow = '';
    this.overlay.remove();
    if (this.onClose) {
      this.onClose();
    }
  }

  open() {
    // Modal is automatically opened on instantiation
  }
}
```

---

### **FASE 3: Integration** ⏱️ 2h

#### **3.1 Data Explorer Main**

Criar `public/js/data-explorer.js`:

```javascript
class DataExplorer {
  constructor(jobId) {
    this.jobId = jobId;
    this.currentTab = 'customers';
    this.tables = {};
    
    this.init();
  }

  init() {
    this.renderKPIs();
    this.renderTabs();
    this.initializeTables();
    this.setupKeyboardNavigation();
  }

  renderKPIs() {
    // Render KPI cards
  }

  renderTabs() {
    // Render navigation tabs
  }

  initializeTables() {
    // Initialize DataTable instances for each entity
    this.tables.customers = new DataTable({
      container: '#customers-table',
      endpoint: `/api/explorer/${this.jobId}/customers`,
      columns: [
        { field: 'CustomerID', header: 'Código', width: '100px', sortable: true },
        { field: 'CompanyName', header: 'Nome', width: '250px', sortable: true },
        { field: 'CustomerTaxID', header: 'NIF', width: '120px', sortable: true },
        // ... more columns
      ],
      onRowClick: (row) => this.showCustomerDetail(row)
    });

    // Similar for products, services, taxes, invoices, lines
  }

  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      if (e.key === 'f' && !e.target.matches('input, textarea')) {
        e.preventDefault();
        document.querySelector('.search-input')?.focus();
      } else if (e.key === 'e' && e.ctrlKey) {
        e.preventDefault();
        this.exportCurrentView();
      } else if (e.key === '?') {
        this.showKeyboardShortcuts();
      }
    });
  }

  showCustomerDetail(customer) {
    const modal = new Modal({
      title: `Cliente: ${customer.CompanyName}`,
      size: 'lg',
      tabs: [
        { id: 'summary', label: 'Resumo' },
        { id: 'json', label: 'JSON' },
        { id: 'invoices', label: 'Faturas' }
      ],
      content: this.renderCustomerDetail(customer)
    });
  }
}

// Initialize on page load
if (window.currentJobId) {
  new DataExplorer(window.currentJobId);
}
```

---

## 🎯 Próximos Passos

### **Para Completar Hoje (Prioridade Alta):**

1. **Implementar controllers e routes** (30min)
   - Copiar templates acima
   - Ajustar para dados do jobStore
   - Testar API com Postman/curl

2. **Criar componentes frontend** (1h)
   - DataTable.js
   - KpiCard.js
   - Modal.js
   
3. **Integrar no dashboard atual** (30min)
   - Adicionar scripts no `index.html`
   - Instanciar DataExplorer
   - Testar interações

### **Para Completar Amanhã (Refinamento):**

4. **Export functionality** (30min)
5. **Debug panel avançado** (30min)
6. **Accessibility (keyboard nav)** (30min)
7. **Polish & QA** (1h)

---

## 🧪 Como Testar

```bash
# 1. Restart server
npm run dev

# 2. Test API
curl "http://localhost:3000/api/explorer/{jobId}/customers?page=1&pageSize=20"

# 3. Open browser
open http://localhost:3000
```

---

## 📝 Notas Importantes

1. **Stack:** Vanilla JS (não React) - isso é intencional
2. **Performance:** Client-side pagination para < 1000 registros
3. **Export:** Server-side para grandes volumes
4. **Mobile:** Desktop-first, responsive é bonus
5. **A11y:** Básica, não avançada

---

**⏱️ Tempo estimado restante: 4-6 horas**

Continue com os arquivos criados e siga as fases acima.
Cada componente está pronto para copiar/colar e ajustar conforme necessário.

