/**
 * 🎯 FULL SAF-T EXTRACTOR
 *
 * Extrator completo que agrega todos os módulos especializados
 * para fornecer uma análise completa e detalhada do ficheiro SAF-T PT
 */
import { type AuditFileInfo } from './header-extractor.js';
import masterFilesExtractor, { type MasterFilesAnalysis } from './master-files-extractor.js';
import documentsExtractor, { type DocumentsAnalysis } from './documents-extractor.js';
import ledgerExtractor, { type LedgerAnalysis } from './ledger-extractor.js';
import inventoryExtractor, { type InventoryAnalysis } from './inventory-extractor.js';
import auditExtractor, { type AuditAnalysis } from './audit-extractor.js';
/**
 * Estrutura completa de dados extraídos do SAF-T
 */
export interface CompleteSAFTData {
    header: AuditFileInfo;
    masterFiles: MasterFilesAnalysis & {
        raw: {
            products: ReturnType<typeof masterFilesExtractor.extractProducts>;
            customers: ReturnType<typeof masterFilesExtractor.extractCustomers>;
            suppliers: ReturnType<typeof masterFilesExtractor.extractSuppliers>;
            taxes: ReturnType<typeof masterFilesExtractor.extractTaxTable>;
            accounts: ReturnType<typeof masterFilesExtractor.extractGeneralLedgerAccounts>;
        };
    };
    documents: DocumentsAnalysis & {
        raw: {
            invoices: ReturnType<typeof documentsExtractor.extractInvoices>;
            movements: ReturnType<typeof documentsExtractor.extractMovements>;
            workDocuments: ReturnType<typeof documentsExtractor.extractWorkDocuments>;
            payments: ReturnType<typeof documentsExtractor.extractPayments>;
        };
    };
    ledger: LedgerAnalysis & {
        raw: {
            journals: ReturnType<typeof ledgerExtractor.extractGeneralLedger>;
        };
    };
    inventory: InventoryAnalysis & {
        raw: {
            physicalStock: ReturnType<typeof inventoryExtractor.extractPhysicalStock>;
            movements: ReturnType<typeof inventoryExtractor.extractStockMovements>;
        };
    };
    audit: AuditAnalysis & {
        raw: {
            users: ReturnType<typeof auditExtractor.extractUsers>;
            sources: ReturnType<typeof auditExtractor.extractSources>;
            taxCodes: ReturnType<typeof auditExtractor.extractTaxCodes>;
        };
    };
    extraction: {
        timestamp: string;
        version: string;
        complete: boolean;
        sections: string[];
    };
}
/**
 * Resumo executivo consolidado
 */
export interface ExecutiveSummary {
    empresa: {
        nome: string;
        nif: string;
        morada: string;
    };
    periodo: {
        inicio: string;
        fim: string;
        exercicio: string;
    };
    faturacao: {
        totalFaturas: number;
        valorTotal: number;
        ivaTotal: number;
        valorMedio: number;
    };
    clientes: {
        total: number;
        nacionais: number;
        internacionais: number;
        top5: Array<{
            nome: string;
            valor?: number;
        }>;
    };
    produtos: {
        total: number;
        porTipo: Record<string, number>;
    };
    contabilidade: {
        totalLancamentos: number;
        balancado: boolean;
        diferenca: number;
    };
    inventario: {
        totalProdutos: number;
        valorTotal: number;
        semStock: number;
    };
    auditoria: {
        scoreIntegridade: number;
        problemas: number;
        usuarios: number;
    };
}
/**
 * Extrai TODOS os dados do SAF-T
 */
export declare function extractCompleteSAFT(parsedData: any): CompleteSAFTData;
/**
 * Gera resumo executivo consolidado
 */
export declare function generateExecutiveSummary(data: CompleteSAFTData): ExecutiveSummary;
/**
 * Formata resumo executivo para apresentação
 */
export declare function formatExecutiveSummary(summary: ExecutiveSummary): string;
/**
 * Gera relatório completo em formato textual
 */
export declare function generateFullReport(data: CompleteSAFTData): string;
/**
 * Exporta dados para JSON estruturado
 */
export declare function exportToJSON(data: CompleteSAFTData, pretty?: boolean): string;
/**
 * Exporta resumo para CSV
 */
export declare function exportSummaryToCSV(data: CompleteSAFTData): string;
declare const _default: {
    extractCompleteSAFT: typeof extractCompleteSAFT;
    generateExecutiveSummary: typeof generateExecutiveSummary;
    formatExecutiveSummary: typeof formatExecutiveSummary;
    generateFullReport: typeof generateFullReport;
    exportToJSON: typeof exportToJSON;
    exportSummaryToCSV: typeof exportSummaryToCSV;
};
export default _default;
//# sourceMappingURL=full-saft-extractor.d.ts.map