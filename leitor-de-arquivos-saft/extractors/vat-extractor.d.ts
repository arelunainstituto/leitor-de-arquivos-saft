import type { SAFTInvoice } from '../src/parsers/saft-parser.js';
export interface VATSummary {
    period: string;
    company: string;
    byRate: Map<string, VATRateData>;
    total: VATTotalData;
    exemptReasons: Map<string, ExemptReasonData>;
}
export interface VATRateData {
    rate: string;
    percentage: number;
    taxableAmount: number;
    vatAmount: number;
    invoiceCount: number;
    lineCount: number;
}
export interface VATTotalData {
    totalTaxable: number;
    totalVAT: number;
    totalGross: number;
    totalInvoices: number;
    totalLines: number;
}
export interface ExemptReasonData {
    code: string;
    description: string;
    amount: number;
    count: number;
}
export declare class VATExtractor {
    /**
     * Extrai resumo de IVA de um conjunto de faturas
     */
    extract(invoices: SAFTInvoice[], period: string, company: string): VATSummary;
    /**
     * Converte o resumo de IVA para formato JSON serializável
     */
    toJSON(summary: VATSummary): any;
    /**
     * Gera relatório de IVA em formato CSV
     */
    toCSV(summary: VATSummary): string;
    /**
     * Agrupa resumos de IVA por período
     */
    aggregateByPeriod(summaries: VATSummary[]): Map<string, VATSummary>;
    /**
     * Merge dois resumos de IVA
     */
    private mergeSummaries;
}
//# sourceMappingURL=vat-extractor.d.ts.map