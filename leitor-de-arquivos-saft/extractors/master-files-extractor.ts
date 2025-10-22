/**
 * 📊 EXTRACTOR: TABELAS MESTRE (MASTER FILES)
 * 
 * Extrai todas as tabelas de referência do SAF-T PT:
 * - Produtos e Serviços
 * - Clientes
 * - Fornecedores
 * - Impostos (IVA, ISV, etc.)
 * - Contas Contabilísticas
 * - Moedas
 */

import { smartFixEncoding } from '../dist/utils/fix-encoding.js';

// ========== PRODUTOS E SERVIÇOS ==========

export interface Product {
  productType: string; // P - Produto | S - Serviço | O - Outro | I - Impostos e Encargos | E - Despesas
  productCode: string;
  productGroup?: string;
  productDescription: string;
  productNumberCode?: string; // Código de barras/EAN
  
  // Classificação
  customsDetails?: {
    cnCode?: string; // Código Nomenclatura Combinada
    uxCode?: string;
  };
  
  // Unidade
  unitOfMeasure?: string;
  unitPrice?: number;
  
  // Impostos
  productTaxes?: Array<{
    taxType: string; // IVA, IS, NS
    taxCountryRegion: string;
    taxCode: string;
    taxPercentage?: number;
    taxDescription?: string;
  }>;
}

// ========== CLIENTES ==========

export interface Customer {
  customerID: string;
  accountID: string;
  customerTaxID: string; // NIF
  companyName: string;
  contact?: string;
  
  billingAddress: {
    addressDetail: string;
    city: string;
    postalCode: string;
    region?: string;
    country: string;
  };
  
  shipToAddress?: Array<{
    addressDetail: string;
    city: string;
    postalCode: string;
    region?: string;
    country: string;
    deliveryID?: string;
    deliveryDate?: string;
  }>;
  
  telephone?: string;
  fax?: string;
  email?: string;
  website?: string;
  
  selfBillingIndicator: number; // 0 - Não | 1 - Sim
  
  // Financeiro
  openingDebitBalance?: number;
  openingCreditBalance?: number;
  closingDebitBalance?: number;
  closingCreditBalance?: number;
}

// ========== FORNECEDORES ==========

export interface Supplier {
  supplierID: string;
  accountID: string;
  supplierTaxID: string; // NIF
  companyName: string;
  contact?: string;
  
  billingAddress: {
    addressDetail: string;
    city: string;
    postalCode: string;
    region?: string;
    country: string;
  };
  
  shipFromAddress?: Array<{
    addressDetail: string;
    city: string;
    postalCode: string;
    region?: string;
    country: string;
    deliveryID?: string;
    deliveryDate?: string;
  }>;
  
  telephone?: string;
  fax?: string;
  email?: string;
  website?: string;
  
  selfBillingIndicator: number; // 0 - Não | 1 - Sim
  
  // Financeiro
  openingDebitBalance?: number;
  openingCreditBalance?: number;
  closingDebitBalance?: number;
  closingCreditBalance?: number;
}

// ========== IMPOSTOS ==========

export interface TaxTableEntry {
  taxType: string; // IVA, IS (Imposto de Selo), NS (Não Sujeito)
  taxCountryRegion: string; // PT, PT-AC (Açores), PT-MA (Madeira)
  taxCode: string; // NOR (Normal), RED (Reduzida), INT (Intermédia), ISE (Isenta), OUT (Outras)
  description: string;
  taxPercentage?: number;
  taxAmount?: number; // Para taxas fixas
  
  // Isenções
  taxExpirationDate?: string;
  taxExemptionReason?: string;
  taxExemptionCode?: string; // M01-M99 (Motivos de isenção)
}

// ========== CONTAS CONTABILÍSTICAS ==========

export interface GeneralLedgerAccount {
  accountID: string;
  accountDescription: string;
  openingDebitBalance?: number;
  openingCreditBalance?: number;
  closingDebitBalance?: number;
  closingCreditBalance?: number;
  
  // Classificação
  groupingCategory?: string;
  groupingCode?: string;
  taxonomyCode?: string; // Código SNC (Sistema de Normalização Contabilística)
}

// ========== MOEDAS ==========

export interface Currency {
  currencyCode: string; // EUR, USD, GBP, etc.
  currencyAmount: number;
  exchangeRate?: number;
  currencyDebitAmount?: number;
  currencyCreditAmount?: number;
}

// ========== ANÁLISE GERAL ==========

export interface MasterFilesAnalysis {
  products: {
    total: number;
    byType: Record<string, number>;
    withTax: number;
    withoutTax: number;
    topProducts: Array<{ code: string; description: string; count?: number }>;
  };
  
  customers: {
    total: number;
    national: number;
    international: number;
    withSelfBilling: number;
    topCustomers: Array<{ id: string; name: string; totalValue?: number }>;
  };
  
  suppliers: {
    total: number;
    national: number;
    international: number;
    withSelfBilling: number;
  };
  
  taxes: {
    total: number;
    byType: Record<string, number>;
    byRate: Record<string, number>;
    exemptions: number;
  };
  
  accounts: {
    total: number;
    debitTotal: number;
    creditTotal: number;
    byGroup: Record<string, number>;
  };
}

/**
 * Extrai produtos e serviços
 */
export function extractProducts(masterFiles: any): Product[] {
  const products = masterFiles?.Product || [];
  if (!Array.isArray(products)) return [];
  
  return products.map((p: any) => ({
    productType: p.ProductType || 'P',
    productCode: p.ProductCode || '',
    productGroup: smartFixEncoding(p.ProductGroup),
    productDescription: smartFixEncoding(p.ProductDescription) || '',
    productNumberCode: p.ProductNumberCode,
    customsDetails: p.CustomsDetails ? {
      cnCode: p.CustomsDetails.CNCode,
      uxCode: p.CustomsDetails.UXCode
    } : undefined,
    unitOfMeasure: smartFixEncoding(p.UnitOfMeasure),
    unitPrice: parseFloat(p.UnitPrice || '0'),
    productTaxes: Array.isArray(p.ProductTax) ? p.ProductTax.map((t: any) => ({
      taxType: t.TaxType,
      taxCountryRegion: t.TaxCountryRegion,
      taxCode: t.TaxCode,
      taxPercentage: parseFloat(t.TaxPercentage || '0'),
      taxDescription: smartFixEncoding(t.Description)
    })) : []
  }));
}

/**
 * Extrai clientes
 */
export function extractCustomers(masterFiles: any): Customer[] {
  const customers = masterFiles?.Customer || [];
  if (!Array.isArray(customers)) return [];
  
  return customers.map((c: any) => ({
    customerID: c.CustomerID || '',
    accountID: c.AccountID || '',
    customerTaxID: c.CustomerTaxID || '',
    companyName: smartFixEncoding(c.CompanyName) || '',
    contact: smartFixEncoding(c.Contact),
    billingAddress: {
      addressDetail: smartFixEncoding(c.BillingAddress?.AddressDetail) || '',
      city: smartFixEncoding(c.BillingAddress?.City) || '',
      postalCode: c.BillingAddress?.PostalCode || '',
      region: smartFixEncoding(c.BillingAddress?.Region),
      country: c.BillingAddress?.Country || 'PT'
    },
    shipToAddress: Array.isArray(c.ShipToAddress) ? c.ShipToAddress.map((a: any) => ({
      addressDetail: smartFixEncoding(a.AddressDetail),
      city: smartFixEncoding(a.City),
      postalCode: a.PostalCode,
      region: smartFixEncoding(a.Region),
      country: a.Country,
      deliveryID: a.DeliveryID,
      deliveryDate: a.DeliveryDate
    })) : undefined,
    telephone: c.Telephone,
    fax: c.Fax,
    email: c.Email,
    website: c.Website,
    selfBillingIndicator: parseInt(c.SelfBillingIndicator || '0'),
    openingDebitBalance: parseFloat(c.OpeningDebitBalance || '0'),
    openingCreditBalance: parseFloat(c.OpeningCreditBalance || '0'),
    closingDebitBalance: parseFloat(c.ClosingDebitBalance || '0'),
    closingCreditBalance: parseFloat(c.ClosingCreditBalance || '0')
  }));
}

/**
 * Extrai fornecedores
 */
export function extractSuppliers(masterFiles: any): Supplier[] {
  const suppliers = masterFiles?.Supplier || [];
  if (!Array.isArray(suppliers)) return [];
  
  return suppliers.map((s: any) => ({
    supplierID: s.SupplierID || '',
    accountID: s.AccountID || '',
    supplierTaxID: s.SupplierTaxID || '',
    companyName: s.CompanyName || '',
    contact: s.Contact,
    billingAddress: {
      addressDetail: s.BillingAddress?.AddressDetail || '',
      city: s.BillingAddress?.City || '',
      postalCode: s.BillingAddress?.PostalCode || '',
      region: s.BillingAddress?.Region,
      country: s.BillingAddress?.Country || 'PT'
    },
    shipFromAddress: Array.isArray(s.ShipFromAddress) ? s.ShipFromAddress.map((a: any) => ({
      addressDetail: a.AddressDetail,
      city: a.City,
      postalCode: a.PostalCode,
      region: a.Region,
      country: a.Country,
      deliveryID: a.DeliveryID,
      deliveryDate: a.DeliveryDate
    })) : undefined,
    telephone: s.Telephone,
    fax: s.Fax,
    email: s.Email,
    website: s.Website,
    selfBillingIndicator: parseInt(s.SelfBillingIndicator || '0'),
    openingDebitBalance: parseFloat(s.OpeningDebitBalance || '0'),
    openingCreditBalance: parseFloat(s.OpeningCreditBalance || '0'),
    closingDebitBalance: parseFloat(s.ClosingDebitBalance || '0'),
    closingCreditBalance: parseFloat(s.ClosingCreditBalance || '0')
  }));
}

/**
 * Extrai tabela de impostos
 */
export function extractTaxTable(masterFiles: any): TaxTableEntry[] {
  const taxTable = masterFiles?.TaxTable?.TaxTableEntry || [];
  if (!Array.isArray(taxTable)) return [];
  
  return taxTable.map((t: any) => ({
    taxType: t.TaxType || '',
    taxCountryRegion: t.TaxCountryRegion || 'PT',
    taxCode: t.TaxCode || '',
    description: t.Description || '',
    taxPercentage: t.TaxPercentage ? parseFloat(t.TaxPercentage) : undefined,
    taxAmount: t.TaxAmount ? parseFloat(t.TaxAmount) : undefined,
    taxExpirationDate: t.TaxExpirationDate,
    taxExemptionReason: t.TaxExemptionReason,
    taxExemptionCode: t.TaxExemptionCode
  }));
}

/**
 * Extrai plano de contas
 */
export function extractGeneralLedgerAccounts(masterFiles: any): GeneralLedgerAccount[] {
  const accounts = masterFiles?.GeneralLedgerAccounts?.Account || [];
  if (!Array.isArray(accounts)) return [];
  
  return accounts.map((a: any) => ({
    accountID: a.AccountID || '',
    accountDescription: a.AccountDescription || '',
    openingDebitBalance: parseFloat(a.OpeningDebitBalance || '0'),
    openingCreditBalance: parseFloat(a.OpeningCreditBalance || '0'),
    closingDebitBalance: parseFloat(a.ClosingDebitBalance || '0'),
    closingCreditBalance: parseFloat(a.ClosingCreditBalance || '0'),
    groupingCategory: a.GroupingCategory,
    groupingCode: a.GroupingCode,
    taxonomyCode: a.TaxonomyCode
  }));
}

/**
 * Análise completa das tabelas mestre
 */
export function analyzeMasterFiles(data: any): MasterFilesAnalysis {
  const masterFiles = data.MasterFiles || {};
  
  const products = extractProducts(masterFiles);
  const customers = extractCustomers(masterFiles);
  const suppliers = extractSuppliers(masterFiles);
  const taxes = extractTaxTable(masterFiles);
  const accounts = extractGeneralLedgerAccounts(masterFiles);
  
  // Análise de produtos
  const productsByType: Record<string, number> = {};
  products.forEach(p => {
    productsByType[p.productType] = (productsByType[p.productType] || 0) + 1;
  });
  
  // Análise de clientes
  const nationalCustomers = customers.filter(c => c.billingAddress.country === 'PT').length;
  const selfBillingCustomers = customers.filter(c => c.selfBillingIndicator === 1).length;
  
  // Análise de fornecedores
  const nationalSuppliers = suppliers.filter(s => s.billingAddress.country === 'PT').length;
  const selfBillingSuppliers = suppliers.filter(s => s.selfBillingIndicator === 1).length;
  
  // Análise de impostos
  const taxesByType: Record<string, number> = {};
  const taxesByRate: Record<string, number> = {};
  let exemptions = 0;
  
  taxes.forEach(t => {
    taxesByType[t.taxType] = (taxesByType[t.taxType] || 0) + 1;
    if (t.taxPercentage !== undefined) {
      const rate = `${t.taxPercentage}%`;
      taxesByRate[rate] = (taxesByRate[rate] || 0) + 1;
    }
    if (t.taxCode === 'ISE' || t.taxExemptionCode) {
      exemptions++;
    }
  });
  
  // Análise de contas
  const accountsByGroup: Record<string, number> = {};
  let debitTotal = 0;
  let creditTotal = 0;
  
  accounts.forEach(a => {
    if (a.groupingCode) {
      accountsByGroup[a.groupingCode] = (accountsByGroup[a.groupingCode] || 0) + 1;
    }
    debitTotal += a.closingDebitBalance || 0;
    creditTotal += a.closingCreditBalance || 0;
  });
  
  return {
    products: {
      total: products.length,
      byType: productsByType,
      withTax: products.filter(p => p.productTaxes && p.productTaxes.length > 0).length,
      withoutTax: products.filter(p => !p.productTaxes || p.productTaxes.length === 0).length,
      topProducts: products.slice(0, 10).map(p => ({
        code: p.productCode,
        description: p.productDescription
      }))
    },
    
    customers: {
      total: customers.length,
      national: nationalCustomers,
      international: customers.length - nationalCustomers,
      withSelfBilling: selfBillingCustomers,
      topCustomers: customers.slice(0, 10).map(c => ({
        id: c.customerID,
        name: c.companyName
      }))
    },
    
    suppliers: {
      total: suppliers.length,
      national: nationalSuppliers,
      international: suppliers.length - nationalSuppliers,
      withSelfBilling: selfBillingSuppliers
    },
    
    taxes: {
      total: taxes.length,
      byType: taxesByType,
      byRate: taxesByRate,
      exemptions
    },
    
    accounts: {
      total: accounts.length,
      debitTotal,
      creditTotal,
      byGroup: accountsByGroup
    }
  };
}

export default {
  extractProducts,
  extractCustomers,
  extractSuppliers,
  extractTaxTable,
  extractGeneralLedgerAccounts,
  analyzeMasterFiles
};


