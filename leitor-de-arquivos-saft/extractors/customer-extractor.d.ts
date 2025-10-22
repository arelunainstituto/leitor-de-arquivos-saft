import type { SAFTCustomer, SAFTInvoice } from '../src/parsers/saft-parser.js';
export interface CustomerSummary {
    customer: SAFTCustomer;
    invoiceCount: number;
    totalSales: number;
    totalVAT: number;
    totalGross: number;
    firstInvoiceDate: string;
    lastInvoiceDate: string;
    averageInvoiceValue: number;
}
export interface CustomerAnalysis {
    period: string;
    company: string;
    customers: Map<string, CustomerSummary>;
    topCustomers: CustomerSummary[];
    stats: {
        totalCustomers: number;
        totalSales: number;
        totalVAT: number;
        averageSalesPerCustomer: number;
    };
}
export declare class CustomerExtractor {
    /**
     * Extrai informações de clientes e seu relacionamento com vendas
     */
    extract(customers: SAFTCustomer[], invoices: SAFTInvoice[], period: string, company: string): CustomerAnalysis;
    /**
     * Converte análise para formato JSON serializável
     */
    toJSON(analysis: CustomerAnalysis): any;
    /**
     * Gera relatório de clientes em formato CSV
     */
    toCSV(analysis: CustomerAnalysis): string;
    /**
     * Identifica clientes inativos (sem faturas no período)
     */
    getInactiveCustomers(analysis: CustomerAnalysis): CustomerSummary[];
    /**
     * Analisa distribuição de clientes por faixas de valor
     */
    analyzeValueDistribution(analysis: CustomerAnalysis): Map<string, number>;
}
//# sourceMappingURL=customer-extractor.d.ts.map