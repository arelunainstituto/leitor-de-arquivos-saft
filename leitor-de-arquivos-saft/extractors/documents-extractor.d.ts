/**
 * 📄 EXTRACTOR: DOCUMENTOS COMERCIAIS
 *
 * Extrai todos os documentos do SAF-T PT:
 * - Faturas (SalesInvoices)
 * - Movimentos de Mercadorias (MovementOfGoods)
 * - Documentos de Trabalho (WorkingDocuments)
 * - Pagamentos (Payments)
 */
export type InvoiceType = 'FT' | 'FS' | 'FR' | 'NC' | 'ND';
export type MovementType = 'GT' | 'GR' | 'GD' | 'GC';
export type WorkDocumentType = 'OR' | 'EC' | 'CM' | 'FC' | 'FO' | 'NE' | 'OE' | 'PF';
export type PaymentMechanism = 'CC' | 'CD' | 'CH' | 'CI' | 'CO' | 'CS' | 'DE' | 'LC' | 'MB' | 'NU' | 'OU' | 'PR' | 'TB' | 'TR';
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
    references?: Array<{
        reference?: string;
        reason?: string;
    }>;
    settlementAmount?: number;
    customsInformation?: {
        arcNo?: string;
        iecAmount?: number;
    };
    tax: {
        taxType: string;
        taxCountryRegion: string;
        taxCode: string;
        taxPercentage?: number;
        taxAmount?: number;
    };
    taxExemptionReason?: string;
    taxExemptionCode?: string;
    debitAmount?: number;
    creditAmount?: number;
    description?: string;
}
export interface Invoice {
    invoiceNo: string;
    atcud?: string;
    documentStatus: {
        invoiceStatus: string;
        invoiceStatusDate: string;
        reason?: string;
        sourceID: string;
        sourceBilling: string;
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
    lines: InvoiceLine[];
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
    withholdingTax?: Array<{
        withholdingTaxType?: string;
        withholdingTaxDescription?: string;
        withholdingTaxAmount?: number;
    }>;
}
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
    debitAmount?: number;
    creditAmount?: number;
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
    lines: MovementLine[];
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
    lines: InvoiceLine[];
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
export interface Payment {
    paymentRefNo: string;
    atcud?: string;
    period?: number;
    transactionID?: string;
    transactionDate: string;
    paymentType: string;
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
    paymentMethod: Array<{
        paymentMechanism: PaymentMechanism;
        paymentAmount: number;
        paymentDate: string;
    }>;
    withholdingTax?: Array<{
        withholdingTaxType?: string;
        withholdingTaxDescription?: string;
        withholdingTaxAmount?: number;
    }>;
}
export interface DocumentsAnalysis {
    invoices: {
        total: number;
        byType: Record<string, number>;
        byStatus: Record<string, number>;
        totalValue: number;
        totalTax: number;
        averageValue: number;
        dateRange: {
            start: string;
            end: string;
        };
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
export declare function extractInvoices(sourceDocuments: any): Invoice[];
/**
 * Extrai movimentos de mercadorias
 */
export declare function extractMovements(sourceDocuments: any): MovementOfGoods[];
/**
 * Extrai documentos de trabalho
 */
export declare function extractWorkDocuments(sourceDocuments: any): WorkDocument[];
/**
 * Extrai pagamentos
 */
export declare function extractPayments(sourceDocuments: any): Payment[];
/**
 * Análise completa de documentos
 */
export declare function analyzeDocuments(data: any): DocumentsAnalysis;
declare const _default: {
    extractInvoices: typeof extractInvoices;
    extractMovements: typeof extractMovements;
    extractWorkDocuments: typeof extractWorkDocuments;
    extractPayments: typeof extractPayments;
    analyzeDocuments: typeof analyzeDocuments;
};
export default _default;
//# sourceMappingURL=documents-extractor.d.ts.map