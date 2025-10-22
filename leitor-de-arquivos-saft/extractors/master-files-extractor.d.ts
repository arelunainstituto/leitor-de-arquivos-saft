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
export interface Product {
    productType: string;
    productCode: string;
    productGroup?: string;
    productDescription: string;
    productNumberCode?: string;
    customsDetails?: {
        cnCode?: string;
        uxCode?: string;
    };
    unitOfMeasure?: string;
    unitPrice?: number;
    productTaxes?: Array<{
        taxType: string;
        taxCountryRegion: string;
        taxCode: string;
        taxPercentage?: number;
        taxDescription?: string;
    }>;
}
export interface Customer {
    customerID: string;
    accountID: string;
    customerTaxID: string;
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
    selfBillingIndicator: number;
    openingDebitBalance?: number;
    openingCreditBalance?: number;
    closingDebitBalance?: number;
    closingCreditBalance?: number;
}
export interface Supplier {
    supplierID: string;
    accountID: string;
    supplierTaxID: string;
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
    selfBillingIndicator: number;
    openingDebitBalance?: number;
    openingCreditBalance?: number;
    closingDebitBalance?: number;
    closingCreditBalance?: number;
}
export interface TaxTableEntry {
    taxType: string;
    taxCountryRegion: string;
    taxCode: string;
    description: string;
    taxPercentage?: number;
    taxAmount?: number;
    taxExpirationDate?: string;
    taxExemptionReason?: string;
    taxExemptionCode?: string;
}
export interface GeneralLedgerAccount {
    accountID: string;
    accountDescription: string;
    openingDebitBalance?: number;
    openingCreditBalance?: number;
    closingDebitBalance?: number;
    closingCreditBalance?: number;
    groupingCategory?: string;
    groupingCode?: string;
    taxonomyCode?: string;
}
export interface Currency {
    currencyCode: string;
    currencyAmount: number;
    exchangeRate?: number;
    currencyDebitAmount?: number;
    currencyCreditAmount?: number;
}
export interface MasterFilesAnalysis {
    products: {
        total: number;
        byType: Record<string, number>;
        withTax: number;
        withoutTax: number;
        topProducts: Array<{
            code: string;
            description: string;
            count?: number;
        }>;
    };
    customers: {
        total: number;
        national: number;
        international: number;
        withSelfBilling: number;
        topCustomers: Array<{
            id: string;
            name: string;
            totalValue?: number;
        }>;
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
export declare function extractProducts(masterFiles: any): Product[];
/**
 * Extrai clientes
 */
export declare function extractCustomers(masterFiles: any): Customer[];
/**
 * Extrai fornecedores
 */
export declare function extractSuppliers(masterFiles: any): Supplier[];
/**
 * Extrai tabela de impostos
 */
export declare function extractTaxTable(masterFiles: any): TaxTableEntry[];
/**
 * Extrai plano de contas
 */
export declare function extractGeneralLedgerAccounts(masterFiles: any): GeneralLedgerAccount[];
/**
 * Análise completa das tabelas mestre
 */
export declare function analyzeMasterFiles(data: any): MasterFilesAnalysis;
declare const _default: {
    extractProducts: typeof extractProducts;
    extractCustomers: typeof extractCustomers;
    extractSuppliers: typeof extractSuppliers;
    extractTaxTable: typeof extractTaxTable;
    extractGeneralLedgerAccounts: typeof extractGeneralLedgerAccounts;
    analyzeMasterFiles: typeof analyzeMasterFiles;
};
export default _default;
//# sourceMappingURL=master-files-extractor.d.ts.map