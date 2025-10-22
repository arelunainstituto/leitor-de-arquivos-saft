/**
 * Data Explorer Types
 * Tipos para o sistema de exploração de dados SAF-T
 */

export interface PaginationParams {
  page: number;
  pageSize: number;
  sort?: string; // formato: "field:order" ex: "name:asc"
  q?: string; // busca global
  filters?: Record<string, any>;
}

export interface PaginationResult<T> {
  success: boolean;
  data: T[];
  pagination: {
    page: number;
    pageSize: number;
    total: number;
    totalPages: number;
    hasNext: boolean;
    hasPrev: boolean;
  };
  filters?: Record<string, any>;
  sorting?: {
    field: string;
    order: 'asc' | 'desc';
  };
  meta?: {
    queryTime: string;
    cached: boolean;
  };
}

export interface Customer {
  id: string;
  CustomerID: string;
  CompanyName: string;
  CustomerTaxID: string;
  Country?: string;
  City?: string;
  Email?: string;
  Telephone?: string;
  BillingAddress?: string;
  ShipToAddress?: string;
  Website?: string;
  SelfBillingIndicator?: number;
  totalInvoices?: number;
  totalAmount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Product {
  id: string;
  ProductCode: string;
  ProductDescription: string;
  ProductType: string;
  ProductGroup?: string;
  ProductNumberCode?: string;
  UnitOfMeasure?: string;
  price?: number;
  totalLines?: number;
  totalAmount?: number;
  createdAt?: string;
  updatedAt?: string;
}

export interface Service extends Product {
  ProductType: 'S';
}

export interface Tax {
  id: string;
  TaxType: string;
  TaxCode: string;
  TaxCountryRegion?: string;
  TaxPercentage: number;
  Description?: string;
  totalBase?: number;
  totalTax?: number;
  affectedInvoices?: number;
  effectiveFrom?: string;
  effectiveTo?: string;
}

export interface Invoice {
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
  HashControl: string;
  SystemEntryDate: string;
  SourceID?: string;
  Status?: string;
  Period?: string;
}

export interface InvoiceLine {
  id: string;
  invoiceId: string;
  InvoiceNo: string;
  LineNumber: number;
  ProductCode: string;
  ProductDescription: string;
  ProductType?: string;
  Quantity: number;
  UnitPrice: number;
  UnitOfMeasure?: string;
  DebitAmount?: number;
  CreditAmount?: number;
  TaxPointDate?: string;
  TaxType: string;
  TaxCode: string;
  TaxPercentage: number;
  TaxCountryRegion?: string;
  TaxExemptionReason?: string;
  TaxExemptionCode?: string;
  SettlementAmount?: number;
  lineNet: number;
  lineTax: number;
  lineGross: number;
}

export interface CompanyInfo {
  id: string;
  CompanyName: string;
  TaxRegistrationNumber: string;
  StreetName?: string;
  BuildingNumber?: string;
  City?: string;
  PostalCode?: string;
  Region?: string;
  Country?: string;
  Email?: string;
  Telephone?: string;
  Fax?: string;
  Website?: string;
  CAE?: string;
  CommercialRegistration?: string;
  CapitalSocial?: string;
  ConservatoriaNome?: string;
  ConservatoriaNumero?: string;
}

export interface FilterConfig {
  field: string;
  type: 'text' | 'select' | 'number' | 'date' | 'range' | 'boolean';
  label: string;
  options?: Array<{ value: string; label: string }>;
  placeholder?: string;
}

export interface ColumnConfig {
  field: string;
  header: string;
  width?: string;
  sortable?: boolean;
  filterable?: boolean;
  filterType?: FilterConfig['type'];
  filterOptions?: FilterConfig['options'];
  render?: (value: any, row: any) => string;
  align?: 'left' | 'center' | 'right';
  hidden?: boolean;
  pinned?: boolean;
}

export interface ExportConfig {
  format: 'csv' | 'xlsx' | 'json';
  filename?: string;
  columns?: string[]; // campos a exportar
  includeHeaders?: boolean;
}

export interface DebugInfo {
  parsing: {
    startTime: string;
    endTime: string;
    duration: number;
    fileSize: number;
    fileName: string;
  };
  counts: {
    customers: number;
    products: number;
    services: number;
    taxes: number;
    invoices: number;
    invoiceLines: number;
  };
  samples: {
    customers: Customer[];
    products: Product[];
    services: Service[];
    taxes: Tax[];
    invoices: Invoice[];
  };
  warnings: Array<{
    type: string;
    message: string;
    count: number;
    affectedRecords?: string[];
  }>;
  errors: Array<{
    type: string;
    message: string;
    count: number;
    affectedRecords?: string[];
  }>;
  performance: {
    apiResponseTime: Record<string, number>;
    renderTime: Record<string, number>;
  };
}

export interface DataTableConfig<T = any> {
  container: string | HTMLElement;
  endpoint: string;
  columns: ColumnConfig[];
  pageSize?: number;
  defaultSort?: string;
  defaultFilters?: Record<string, any>;
  sortable?: boolean;
  filterable?: boolean;
  exportable?: boolean;
  searchable?: boolean;
  onRowClick?: (row: T) => void;
  onExport?: (format: string) => void;
  keyboardNav?: boolean;
  virtualScroll?: boolean;
}

export interface KpiCardConfig {
  container: string | HTMLElement;
  title: string;
  value: number | string;
  icon: string;
  color: string;
  tooltip?: string;
  delta?: {
    value: number;
    trend: 'up' | 'down' | 'neutral';
  };
  onClick?: () => void;
  loading?: boolean;
}

export interface ModalConfig {
  title: string;
  content: string | HTMLElement;
  size?: 'sm' | 'md' | 'lg' | 'xl' | 'full';
  tabs?: Array<{
    id: string;
    label: string;
    content: string | HTMLElement;
  }>;
  actions?: Array<{
    label: string;
    onClick: () => void;
    variant?: 'primary' | 'secondary' | 'danger';
  }>;
  onClose?: () => void;
  closeOnEscape?: boolean;
  closeOnClickOutside?: boolean;
}

