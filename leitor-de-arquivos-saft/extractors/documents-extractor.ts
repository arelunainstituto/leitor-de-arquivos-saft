/**
 * 📄 EXTRACTOR: DOCUMENTOS COMERCIAIS
 * 
 * Extrai todos os documentos do SAF-T PT:
 * - Faturas (SalesInvoices)
 * - Movimentos de Mercadorias (MovementOfGoods)
 * - Documentos de Trabalho (WorkingDocuments)
 * - Pagamentos (Payments)
 */

// ========== TIPOS DE DOCUMENTOS ==========

export type InvoiceType = 
  | 'FT' // Fatura
  | 'FS' // Fatura Simplificada
  | 'FR' // Fatura-Recibo
  | 'NC' // Nota de Crédito
  | 'ND'; // Nota de Débito

export type MovementType =
  | 'GT' // Guia de Transporte
  | 'GR' // Guia de Remessa
  | 'GD' // Guia de Devolução
  | 'GC'; // Guia de Consignação

export type WorkDocumentType =
  | 'OR' // Orçamento
  | 'EC' // Encomenda
  | 'CM' // Consulta de Mesa
  | 'FC' // Fatura de Consignação
  | 'FO' // Folha de Obra
  | 'NE' // Nota de Encomenda
  | 'OE' // Orçamento de Encomenda
  | 'PF'; // Pró-Forma

export type PaymentMechanism =
  | 'CC' // Cartão de Crédito
  | 'CD' // Cartão de Débito
  | 'CH' // Cheque
  | 'CI' // Crédito Interempresas
  | 'CO' // Controlo de Crédito
  | 'CS' // Compensação de Saldos
  | 'DE' // Dinheiro Eletrónico
  | 'LC' // Letra de Câmbio
  | 'MB' // Multibanco
  | 'NU' // Numerário
  | 'OU' // Outros
  | 'PR' // Permuta
  | 'TB' // Transferência Bancária
  | 'TR'; // Ticket Refeição

// ========== FATURAS ==========

export interface InvoiceLine {
  lineNumber: number;
  orderReferences?: Array<{
    originatingON?: string;
    orderDate?: string;
  }>;
  productCode?: string;
  productDescription: string;
  quantity: number;
  unitOfMeasure: string;
  unitPrice: number;
  taxPointDate: string;
  
  // Referências
  references?: Array<{
    reference?: string;
    reason?: string;
  }>;
  
  // Descontos e Encargos
  settlementAmount?: number;
  customsInformation?: {
    arcNo?: string;
    iecAmount?: number;
  };
  
  // Impostos
  tax: {
    taxType: string;
    taxCountryRegion: string;
    taxCode: string;
    taxPercentage?: number;
    taxAmount?: number;
  };
  taxExemptionReason?: string;
  taxExemptionCode?: string;
  
  // Valores
  debitAmount?: number;
  creditAmount?: number;
  
  // Outros
  description?: string;
}

export interface Invoice {
  invoiceNo: string;
  atcud?: string; // Código Único do Documento
  
  documentStatus: {
    invoiceStatus: string; // N - Normal | A - Anulado | F - Finalizado | S - Autofaturação
    invoiceStatusDate: string;
    reason?: string;
    sourceID: string;
    sourceBilling: string; // P - Produzido na aplicação | I - Integrado | M - Manual
  };
  
  hash: string;
  hashControl: string;
  period?: number;
  invoiceDate: string;
  invoiceType: InvoiceType;
  
  specialRegimes?: {
    selfBillingIndicator?: number;
    cashVATSchemeIndicator?: number;
    thirdPartiesBillingIndicator?: number;
  };
  
  sourceID: string;
  eacCode?: string;
  systemEntryDate: string;
  transactionID?: string;
  customerID: string;
  
  // Linhas
  lines: InvoiceLine[];
  
  // Totais
  documentTotals: {
    taxPayable: number;
    netTotal: number;
    grossTotal: number;
    currency?: {
      currencyCode: string;
      currencyAmount: number;
      exchangeRate: number;
    };
    settlement?: {
      settlementDiscount?: string;
      settlementAmount?: number;
      settlementDate?: string;
      paymentTerms?: string;
    };
    payment?: {
      paymentMechanism?: PaymentMechanism;
      paymentAmount?: number;
      paymentDate?: string;
    };
  };
  
  // Retenção na Fonte
  withholdingTax?: Array<{
    withholdingTaxType?: string;
    withholdingTaxDescription?: string;
    withholdingTaxAmount?: number;
  }>;
}

// ========== MOVIMENTOS DE MERCADORIAS ==========

export interface MovementLine {
  lineNumber: number;
  orderReferences?: Array<{
    originatingON?: string;
    orderDate?: string;
  }>;
  productCode?: string;
  productDescription: string;
  quantity: number;
  unitOfMeasure: string;
  unitPrice: number;
  description?: string;
  
  // Valores
  debitAmount?: number;
  creditAmount?: number;
  
  // Impostos
  tax?: {
    taxType: string;
    taxCountryRegion: string;
    taxCode: string;
    taxPercentage?: number;
  };
  taxExemptionReason?: string;
  taxExemptionCode?: string;
  
  settlementAmount?: number;
  customsInformation?: {
    arcNo?: string;
    iecAmount?: number;
  };
}

export interface MovementOfGoods {
  documentNumber: string;
  atcud?: string;
  
  documentStatus: {
    movementStatus: string;
    movementStatusDate: string;
    reason?: string;
    sourceID: string;
    sourceBilling: string;
  };
  
  hash: string;
  hashControl?: string;
  period?: number;
  movementDate: string;
  movementType: MovementType;
  systemEntryDate: string;
  transactionID?: string;
  customerID?: string;
  supplierID?: string;
  sourceID: string;
  eacCode?: string;
  
  // Transporte
  movementStartTime: string;
  movementEndTime?: string;
  
  shipTo?: {
    deliveryID?: string;
    deliveryDate?: string;
    warehouseID?: string;
    locationID?: string;
    address: {
      buildingNumber?: string;
      streetName?: string;
      addressDetail: string;
      city: string;
      postalCode: string;
      region?: string;
      country: string;
    };
  };
  
  shipFrom?: {
    deliveryID?: string;
    deliveryDate?: string;
    warehouseID?: string;
    locationID?: string;
    address: {
      buildingNumber?: string;
      streetName?: string;
      addressDetail: string;
      city: string;
      postalCode: string;
      region?: string;
      country: string;
    };
  };
  
  // Linhas
  lines: MovementLine[];
  
  // Totais
  documentTotals: {
    taxPayable: number;
    netTotal: number;
    grossTotal: number;
    currency?: {
      currencyCode: string;
      currencyAmount: number;
      exchangeRate: number;
    };
  };
}

// ========== DOCUMENTOS DE TRABALHO ==========

export interface WorkDocument {
  documentNumber: string;
  atcud?: string;
  
  documentStatus: {
    workStatus: string;
    workStatusDate: string;
    reason?: string;
    sourceID: string;
    sourceBilling: string;
  };
  
  hash: string;
  hashControl?: string;
  period?: number;
  workDate: string;
  workType: WorkDocumentType;
  sourceID: string;
  eacCode?: string;
  systemEntryDate: string;
  transactionID?: string;
  customerID: string;
  
  // Linhas (similar às faturas)
  lines: InvoiceLine[];
  
  // Totais
  documentTotals: {
    taxPayable: number;
    netTotal: number;
    grossTotal: number;
    currency?: {
      currencyCode: string;
      currencyAmount: number;
      exchangeRate: number;
    };
  };
}

// ========== PAGAMENTOS ==========

export interface Payment {
  paymentRefNo: string;
  atcud?: string;
  period?: number;
  transactionID?: string;
  transactionDate: string;
  paymentType: string; // RG - Recibo Global | RC - Recibo | RA - Recibo Adiantamento
  
  documentStatus: {
    paymentStatus: string;
    paymentStatusDate: string;
    reason?: string;
    sourceID: string;
    sourceBilling: string;
  };
  
  sourceID: string;
  eacCode?: string;
  systemEntryDate: string;
  customerID?: string;
  
  // Linhas de Pagamento
  lines: Array<{
    lineNumber: number;
    sourceDocumentID?: Array<{
      originatingON?: string;
      invoiceDate?: string;
      description?: string;
    }>;
    settlementAmount?: number;
    debitAmount?: number;
    creditAmount?: number;
    tax?: {
      taxType: string;
      taxCountryRegion: string;
      taxCode: string;
      taxPercentage?: number;
      taxAmount?: number;
    };
    taxExemptionReason?: string;
    taxExemptionCode?: string;
  }>;
  
  // Totais
  documentTotals: {
    taxPayable: number;
    netTotal: number;
    grossTotal: number;
    settlement?: {
      settlementAmount?: number;
    };
    currency?: {
      currencyCode: string;
      currencyAmount: number;
      exchangeRate: number;
    };
  };
  
  // Meio de Pagamento
  paymentMethod: Array<{
    paymentMechanism: PaymentMechanism;
    paymentAmount: number;
    paymentDate: string;
  }>;
  
  // Retenção
  withholdingTax?: Array<{
    withholdingTaxType?: string;
    withholdingTaxDescription?: string;
    withholdingTaxAmount?: number;
  }>;
}

// ========== ANÁLISE DE DOCUMENTOS ==========

export interface DocumentsAnalysis {
  invoices: {
    total: number;
    byType: Record<string, number>;
    byStatus: Record<string, number>;
    totalValue: number;
    totalTax: number;
    averageValue: number;
    dateRange: { start: string; end: string };
  };
  
  movements: {
    total: number;
    byType: Record<string, number>;
    byStatus: Record<string, number>;
    totalValue: number;
  };
  
  workDocuments: {
    total: number;
    byType: Record<string, number>;
    byStatus: Record<string, number>;
    totalValue: number;
  };
  
  payments: {
    total: number;
    byType: Record<string, number>;
    byMechanism: Record<string, number>;
    totalValue: number;
    averageValue: number;
  };
}

/**
 * Extrai todas as faturas
 */
export function extractInvoices(sourceDocuments: any): Invoice[] {
  const invoices = sourceDocuments?.SalesInvoices?.Invoice || [];
  if (!Array.isArray(invoices)) return [];
  
  return invoices.map((inv: any) => ({
    invoiceNo: inv.InvoiceNo || '',
    atcud: inv.ATCUD,
    documentStatus: {
      invoiceStatus: inv.DocumentStatus?.InvoiceStatus || 'N',
      invoiceStatusDate: inv.DocumentStatus?.InvoiceStatusDate || '',
      reason: inv.DocumentStatus?.Reason,
      sourceID: inv.DocumentStatus?.SourceID || '',
      sourceBilling: inv.DocumentStatus?.SourceBilling || 'P'
    },
    hash: inv.Hash || '',
    hashControl: inv.HashControl || '',
    period: inv.Period ? parseInt(inv.Period) : undefined,
    invoiceDate: inv.InvoiceDate || '',
    invoiceType: inv.InvoiceType || 'FT',
    specialRegimes: inv.SpecialRegimes ? {
      selfBillingIndicator: parseInt(inv.SpecialRegimes.SelfBillingIndicator || '0'),
      cashVATSchemeIndicator: parseInt(inv.SpecialRegimes.CashVATSchemeIndicator || '0'),
      thirdPartiesBillingIndicator: parseInt(inv.SpecialRegimes.ThirdPartiesBillingIndicator || '0')
    } : undefined,
    sourceID: inv.SourceID || '',
    eacCode: inv.EACCode,
    systemEntryDate: inv.SystemEntryDate || '',
    transactionID: inv.TransactionID,
    customerID: inv.CustomerID || '',
    lines: extractInvoiceLines(inv.Line),
    documentTotals: {
      taxPayable: parseFloat(inv.DocumentTotals?.TaxPayable || '0'),
      netTotal: parseFloat(inv.DocumentTotals?.NetTotal || '0'),
      grossTotal: parseFloat(inv.DocumentTotals?.GrossTotal || '0'),
      currency: inv.DocumentTotals?.Currency ? {
        currencyCode: inv.DocumentTotals.Currency.CurrencyCode,
        currencyAmount: parseFloat(inv.DocumentTotals.Currency.CurrencyAmount || '0'),
        exchangeRate: parseFloat(inv.DocumentTotals.Currency.ExchangeRate || '1')
      } : undefined,
      settlement: inv.DocumentTotals?.Settlement ? {
        settlementDiscount: inv.DocumentTotals.Settlement.SettlementDiscount,
        settlementAmount: parseFloat(inv.DocumentTotals.Settlement.SettlementAmount || '0'),
        settlementDate: inv.DocumentTotals.Settlement.SettlementDate,
        paymentTerms: inv.DocumentTotals.Settlement.PaymentTerms
      } : undefined,
      payment: inv.DocumentTotals?.Payment ? {
        paymentMechanism: inv.DocumentTotals.Payment.PaymentMechanism,
        paymentAmount: parseFloat(inv.DocumentTotals.Payment.PaymentAmount || '0'),
        paymentDate: inv.DocumentTotals.Payment.PaymentDate
      } : undefined
    },
    withholdingTax: inv.WithholdingTax ? (Array.isArray(inv.WithholdingTax) ? inv.WithholdingTax : [inv.WithholdingTax]).map((wt: any) => ({
      withholdingTaxType: wt.WithholdingTaxType,
      withholdingTaxDescription: wt.WithholdingTaxDescription,
      withholdingTaxAmount: parseFloat(wt.WithholdingTaxAmount || '0')
    })) : undefined
  }));
}

function extractInvoiceLines(lines: any): InvoiceLine[] {
  if (!Array.isArray(lines)) return [];
  
  return lines.map((line: any) => ({
    lineNumber: parseInt(line.LineNumber || '0'),
    orderReferences: line.OrderReferences ? (Array.isArray(line.OrderReferences) ? line.OrderReferences : [line.OrderReferences]).map((or: any) => ({
      originatingON: or.OriginatingON,
      orderDate: or.OrderDate
    })) : undefined,
    productCode: line.ProductCode,
    productDescription: line.ProductDescription || '',
    quantity: parseFloat(line.Quantity || '0'),
    unitOfMeasure: line.UnitOfMeasure || '',
    unitPrice: parseFloat(line.UnitPrice || '0'),
    taxPointDate: line.TaxPointDate || '',
    references: line.References ? (Array.isArray(line.References) ? line.References : [line.References]).map((ref: any) => ({
      reference: ref.Reference,
      reason: ref.Reason
    })) : undefined,
    settlementAmount: line.SettlementAmount ? parseFloat(line.SettlementAmount) : undefined,
    customsInformation: line.CustomsInformation ? {
      arcNo: line.CustomsInformation.ARCNo,
      iecAmount: parseFloat(line.CustomsInformation.IECAmount || '0')
    } : undefined,
    tax: {
      taxType: line.Tax?.TaxType || '',
      taxCountryRegion: line.Tax?.TaxCountryRegion || 'PT',
      taxCode: line.Tax?.TaxCode || '',
      taxPercentage: line.Tax?.TaxPercentage ? parseFloat(line.Tax.TaxPercentage) : undefined,
      taxAmount: line.Tax?.TaxAmount ? parseFloat(line.Tax.TaxAmount) : undefined
    },
    taxExemptionReason: line.TaxExemptionReason,
    taxExemptionCode: line.TaxExemptionCode,
    debitAmount: line.DebitAmount ? parseFloat(line.DebitAmount) : undefined,
    creditAmount: line.CreditAmount ? parseFloat(line.CreditAmount) : undefined,
    description: line.Description
  }));
}

/**
 * Extrai movimentos de mercadorias
 */
export function extractMovements(sourceDocuments: any): MovementOfGoods[] {
  const movements = sourceDocuments?.MovementOfGoods?.StockMovement || [];
  if (!Array.isArray(movements)) return [];
  
  return movements.map((mov: any) => ({
    documentNumber: mov.DocumentNumber || '',
    atcud: mov.ATCUD,
    documentStatus: {
      movementStatus: mov.DocumentStatus?.MovementStatus || 'N',
      movementStatusDate: mov.DocumentStatus?.MovementStatusDate || '',
      reason: mov.DocumentStatus?.Reason,
      sourceID: mov.DocumentStatus?.SourceID || '',
      sourceBilling: mov.DocumentStatus?.SourceBilling || 'P'
    },
    hash: mov.Hash || '',
    hashControl: mov.HashControl,
    period: mov.Period ? parseInt(mov.Period) : undefined,
    movementDate: mov.MovementDate || '',
    movementType: mov.MovementType || 'GT',
    systemEntryDate: mov.SystemEntryDate || '',
    transactionID: mov.TransactionID,
    customerID: mov.CustomerID,
    supplierID: mov.SupplierID,
    sourceID: mov.SourceID || '',
    eacCode: mov.EACCode,
    movementStartTime: mov.MovementStartTime || '',
    movementEndTime: mov.MovementEndTime,
    shipTo: mov.ShipTo ? {
      deliveryID: mov.ShipTo.DeliveryID,
      deliveryDate: mov.ShipTo.DeliveryDate,
      warehouseID: mov.ShipTo.WarehouseID,
      locationID: mov.ShipTo.LocationID,
      address: {
        buildingNumber: mov.ShipTo.Address?.BuildingNumber,
        streetName: mov.ShipTo.Address?.StreetName,
        addressDetail: mov.ShipTo.Address?.AddressDetail || '',
        city: mov.ShipTo.Address?.City || '',
        postalCode: mov.ShipTo.Address?.PostalCode || '',
        region: mov.ShipTo.Address?.Region,
        country: mov.ShipTo.Address?.Country || 'PT'
      }
    } : undefined,
    shipFrom: mov.ShipFrom ? {
      deliveryID: mov.ShipFrom.DeliveryID,
      deliveryDate: mov.ShipFrom.DeliveryDate,
      warehouseID: mov.ShipFrom.WarehouseID,
      locationID: mov.ShipFrom.LocationID,
      address: {
        buildingNumber: mov.ShipFrom.Address?.BuildingNumber,
        streetName: mov.ShipFrom.Address?.StreetName,
        addressDetail: mov.ShipFrom.Address?.AddressDetail || '',
        city: mov.ShipFrom.Address?.City || '',
        postalCode: mov.ShipFrom.Address?.PostalCode || '',
        region: mov.ShipFrom.Address?.Region,
        country: mov.ShipFrom.Address?.Country || 'PT'
      }
    } : undefined,
    lines: extractMovementLines(mov.Line),
    documentTotals: {
      taxPayable: parseFloat(mov.DocumentTotals?.TaxPayable || '0'),
      netTotal: parseFloat(mov.DocumentTotals?.NetTotal || '0'),
      grossTotal: parseFloat(mov.DocumentTotals?.GrossTotal || '0'),
      currency: mov.DocumentTotals?.Currency ? {
        currencyCode: mov.DocumentTotals.Currency.CurrencyCode,
        currencyAmount: parseFloat(mov.DocumentTotals.Currency.CurrencyAmount || '0'),
        exchangeRate: parseFloat(mov.DocumentTotals.Currency.ExchangeRate || '1')
      } : undefined
    }
  }));
}

function extractMovementLines(lines: any): MovementLine[] {
  if (!Array.isArray(lines)) return [];
  
  return lines.map((line: any) => ({
    lineNumber: parseInt(line.LineNumber || '0'),
    orderReferences: line.OrderReferences ? (Array.isArray(line.OrderReferences) ? line.OrderReferences : [line.OrderReferences]).map((or: any) => ({
      originatingON: or.OriginatingON,
      orderDate: or.OrderDate
    })) : undefined,
    productCode: line.ProductCode,
    productDescription: line.ProductDescription || '',
    quantity: parseFloat(line.Quantity || '0'),
    unitOfMeasure: line.UnitOfMeasure || '',
    unitPrice: parseFloat(line.UnitPrice || '0'),
    description: line.Description,
    debitAmount: line.DebitAmount ? parseFloat(line.DebitAmount) : undefined,
    creditAmount: line.CreditAmount ? parseFloat(line.CreditAmount) : undefined,
    tax: line.Tax ? {
      taxType: line.Tax.TaxType || '',
      taxCountryRegion: line.Tax.TaxCountryRegion || 'PT',
      taxCode: line.Tax.TaxCode || '',
      taxPercentage: line.Tax.TaxPercentage ? parseFloat(line.Tax.TaxPercentage) : undefined
    } : undefined,
    taxExemptionReason: line.TaxExemptionReason,
    taxExemptionCode: line.TaxExemptionCode,
    settlementAmount: line.SettlementAmount ? parseFloat(line.SettlementAmount) : undefined,
    customsInformation: line.CustomsInformation ? {
      arcNo: line.CustomsInformation.ARCNo,
      iecAmount: parseFloat(line.CustomsInformation.IECAmount || '0')
    } : undefined
  }));
}

/**
 * Extrai documentos de trabalho
 */
export function extractWorkDocuments(sourceDocuments: any): WorkDocument[] {
  const workDocs = sourceDocuments?.WorkingDocuments?.WorkDocument || [];
  if (!Array.isArray(workDocs)) return [];
  
  return workDocs.map((doc: any) => ({
    documentNumber: doc.DocumentNumber || '',
    atcud: doc.ATCUD,
    documentStatus: {
      workStatus: doc.DocumentStatus?.WorkStatus || 'N',
      workStatusDate: doc.DocumentStatus?.WorkStatusDate || '',
      reason: doc.DocumentStatus?.Reason,
      sourceID: doc.DocumentStatus?.SourceID || '',
      sourceBilling: doc.DocumentStatus?.SourceBilling || 'P'
    },
    hash: doc.Hash || '',
    hashControl: doc.HashControl,
    period: doc.Period ? parseInt(doc.Period) : undefined,
    workDate: doc.WorkDate || '',
    workType: doc.WorkType || 'OR',
    sourceID: doc.SourceID || '',
    eacCode: doc.EACCode,
    systemEntryDate: doc.SystemEntryDate || '',
    transactionID: doc.TransactionID,
    customerID: doc.CustomerID || '',
    lines: extractInvoiceLines(doc.Line),
    documentTotals: {
      taxPayable: parseFloat(doc.DocumentTotals?.TaxPayable || '0'),
      netTotal: parseFloat(doc.DocumentTotals?.NetTotal || '0'),
      grossTotal: parseFloat(doc.DocumentTotals?.GrossTotal || '0'),
      currency: doc.DocumentTotals?.Currency ? {
        currencyCode: doc.DocumentTotals.Currency.CurrencyCode,
        currencyAmount: parseFloat(doc.DocumentTotals.Currency.CurrencyAmount || '0'),
        exchangeRate: parseFloat(doc.DocumentTotals.Currency.ExchangeRate || '1')
      } : undefined
    }
  }));
}

/**
 * Extrai pagamentos
 */
export function extractPayments(sourceDocuments: any): Payment[] {
  const payments = sourceDocuments?.Payments?.Payment || [];
  if (!Array.isArray(payments)) return [];
  
  return payments.map((pay: any) => ({
    paymentRefNo: pay.PaymentRefNo || '',
    atcud: pay.ATCUD,
    period: pay.Period ? parseInt(pay.Period) : undefined,
    transactionID: pay.TransactionID,
    transactionDate: pay.TransactionDate || '',
    paymentType: pay.PaymentType || 'RG',
    documentStatus: {
      paymentStatus: pay.DocumentStatus?.PaymentStatus || 'N',
      paymentStatusDate: pay.DocumentStatus?.PaymentStatusDate || '',
      reason: pay.DocumentStatus?.Reason,
      sourceID: pay.DocumentStatus?.SourceID || '',
      sourceBilling: pay.DocumentStatus?.SourceBilling || 'P'
    },
    sourceID: pay.SourceID || '',
    eacCode: pay.EACCode,
    systemEntryDate: pay.SystemEntryDate || '',
    customerID: pay.CustomerID,
    lines: extractPaymentLines(pay.Line),
    documentTotals: {
      taxPayable: parseFloat(pay.DocumentTotals?.TaxPayable || '0'),
      netTotal: parseFloat(pay.DocumentTotals?.NetTotal || '0'),
      grossTotal: parseFloat(pay.DocumentTotals?.GrossTotal || '0'),
      settlement: pay.DocumentTotals?.Settlement ? {
        settlementAmount: parseFloat(pay.DocumentTotals.Settlement.SettlementAmount || '0')
      } : undefined,
      currency: pay.DocumentTotals?.Currency ? {
        currencyCode: pay.DocumentTotals.Currency.CurrencyCode,
        currencyAmount: parseFloat(pay.DocumentTotals.Currency.CurrencyAmount || '0'),
        exchangeRate: parseFloat(pay.DocumentTotals.Currency.ExchangeRate || '1')
      } : undefined
    },
    paymentMethod: Array.isArray(pay.PaymentMethod) ? pay.PaymentMethod.map((pm: any) => ({
      paymentMechanism: pm.PaymentMechanism || 'OU',
      paymentAmount: parseFloat(pm.PaymentAmount || '0'),
      paymentDate: pm.PaymentDate || ''
    })) : [],
    withholdingTax: pay.WithholdingTax ? (Array.isArray(pay.WithholdingTax) ? pay.WithholdingTax : [pay.WithholdingTax]).map((wt: any) => ({
      withholdingTaxType: wt.WithholdingTaxType,
      withholdingTaxDescription: wt.WithholdingTaxDescription,
      withholdingTaxAmount: parseFloat(wt.WithholdingTaxAmount || '0')
    })) : undefined
  }));
}

function extractPaymentLines(lines: any): Payment['lines'] {
  if (!Array.isArray(lines)) return [];
  
  return lines.map((line: any) => ({
    lineNumber: parseInt(line.LineNumber || '0'),
    sourceDocumentID: line.SourceDocumentID ? (Array.isArray(line.SourceDocumentID) ? line.SourceDocumentID : [line.SourceDocumentID]).map((sd: any) => ({
      originatingON: sd.OriginatingON,
      invoiceDate: sd.InvoiceDate,
      description: sd.Description
    })) : undefined,
    settlementAmount: line.SettlementAmount ? parseFloat(line.SettlementAmount) : undefined,
    debitAmount: line.DebitAmount ? parseFloat(line.DebitAmount) : undefined,
    creditAmount: line.CreditAmount ? parseFloat(line.CreditAmount) : undefined,
    tax: line.Tax ? {
      taxType: line.Tax.TaxType || '',
      taxCountryRegion: line.Tax.TaxCountryRegion || 'PT',
      taxCode: line.Tax.TaxCode || '',
      taxPercentage: line.Tax.TaxPercentage ? parseFloat(line.Tax.TaxPercentage) : undefined,
      taxAmount: line.Tax.TaxAmount ? parseFloat(line.Tax.TaxAmount) : undefined
    } : undefined,
    taxExemptionReason: line.TaxExemptionReason,
    taxExemptionCode: line.TaxExemptionCode
  }));
}

/**
 * Análise completa de documentos
 */
export function analyzeDocuments(data: any): DocumentsAnalysis {
  const sourceDocuments = data.SourceDocuments || {};
  
  const invoices = extractInvoices(sourceDocuments);
  const movements = extractMovements(sourceDocuments);
  const workDocs = extractWorkDocuments(sourceDocuments);
  const payments = extractPayments(sourceDocuments);
  
  // Análise de Faturas
  const invoicesByType: Record<string, number> = {};
  const invoicesByStatus: Record<string, number> = {};
  let invoiceTotalValue = 0;
  let invoiceTotalTax = 0;
  let minDate = '';
  let maxDate = '';
  
  invoices.forEach(inv => {
    invoicesByType[inv.invoiceType] = (invoicesByType[inv.invoiceType] || 0) + 1;
    invoicesByStatus[inv.documentStatus.invoiceStatus] = (invoicesByStatus[inv.documentStatus.invoiceStatus] || 0) + 1;
    invoiceTotalValue += inv.documentTotals.grossTotal;
    invoiceTotalTax += inv.documentTotals.taxPayable;
    
    if (!minDate || inv.invoiceDate < minDate) minDate = inv.invoiceDate;
    if (!maxDate || inv.invoiceDate > maxDate) maxDate = inv.invoiceDate;
  });
  
  // Análise de Movimentos
  const movementsByType: Record<string, number> = {};
  const movementsByStatus: Record<string, number> = {};
  let movementTotalValue = 0;
  
  movements.forEach(mov => {
    movementsByType[mov.movementType] = (movementsByType[mov.movementType] || 0) + 1;
    movementsByStatus[mov.documentStatus.movementStatus] = (movementsByStatus[mov.documentStatus.movementStatus] || 0) + 1;
    movementTotalValue += mov.documentTotals.grossTotal;
  });
  
  // Análise de Documentos de Trabalho
  const workDocsByType: Record<string, number> = {};
  const workDocsByStatus: Record<string, number> = {};
  let workDocsTotalValue = 0;
  
  workDocs.forEach(doc => {
    workDocsByType[doc.workType] = (workDocsByType[doc.workType] || 0) + 1;
    workDocsByStatus[doc.documentStatus.workStatus] = (workDocsByStatus[doc.documentStatus.workStatus] || 0) + 1;
    workDocsTotalValue += doc.documentTotals.grossTotal;
  });
  
  // Análise de Pagamentos
  const paymentsByType: Record<string, number> = {};
  const paymentsByMechanism: Record<string, number> = {};
  let paymentTotalValue = 0;
  
  payments.forEach(pay => {
    paymentsByType[pay.paymentType] = (paymentsByType[pay.paymentType] || 0) + 1;
    pay.paymentMethod.forEach(pm => {
      paymentsByMechanism[pm.paymentMechanism] = (paymentsByMechanism[pm.paymentMechanism] || 0) + 1;
      paymentTotalValue += pm.paymentAmount;
    });
  });
  
  return {
    invoices: {
      total: invoices.length,
      byType: invoicesByType,
      byStatus: invoicesByStatus,
      totalValue: invoiceTotalValue,
      totalTax: invoiceTotalTax,
      averageValue: invoices.length > 0 ? invoiceTotalValue / invoices.length : 0,
      dateRange: { start: minDate, end: maxDate }
    },
    
    movements: {
      total: movements.length,
      byType: movementsByType,
      byStatus: movementsByStatus,
      totalValue: movementTotalValue
    },
    
    workDocuments: {
      total: workDocs.length,
      byType: workDocsByType,
      byStatus: workDocsByStatus,
      totalValue: workDocsTotalValue
    },
    
    payments: {
      total: payments.length,
      byType: paymentsByType,
      byMechanism: paymentsByMechanism,
      totalValue: paymentTotalValue,
      averageValue: payments.length > 0 ? paymentTotalValue / payments.length : 0
    }
  };
}

export default {
  extractInvoices,
  extractMovements,
  extractWorkDocuments,
  extractPayments,
  analyzeDocuments
};


