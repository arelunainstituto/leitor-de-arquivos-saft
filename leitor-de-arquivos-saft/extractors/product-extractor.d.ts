import type { SAFTInvoice } from '../src/parsers/saft-parser.js';
export interface ProductSummary {
    productCode: string;
    productDescription: string;
    quantitySold: number;
    totalRevenue: number;
    totalVAT: number;
    totalGross: number;
    invoiceCount: number;
    lineCount: number;
    averagePrice: number;
    averageQuantityPerInvoice: number;
}
export interface ProductAnalysis {
    period: string;
    company: string;
    products: Map<string, ProductSummary>;
    topProductsByRevenue: ProductSummary[];
    topProductsByQuantity: ProductSummary[];
    stats: {
        totalProducts: number;
        totalQuantity: number;
        totalRevenue: number;
        totalVAT: number;
    };
}
export declare class ProductExtractor {
    /**
     * Extrai informações de produtos/serviços das faturas
     */
    extract(invoices: SAFTInvoice[], period: string, company: string): ProductAnalysis;
    /**
     * Converte análise para formato JSON serializável
     */
    toJSON(analysis: ProductAnalysis): any;
    /**
     * Gera relatório de produtos em formato CSV
     */
    toCSV(analysis: ProductAnalysis): string;
    /**
     * Analisa produtos por categoria de taxa de IVA
     */
    analyzeByVATRate(invoices: SAFTInvoice[]): Map<string, ProductSummary[]>;
}
//# sourceMappingURL=product-extractor.d.ts.map