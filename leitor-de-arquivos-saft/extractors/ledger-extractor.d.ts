/**
 * 📚 EXTRACTOR: MOVIMENTOS CONTABILÍSTICOS (GENERAL LEDGER)
 *
 * Extrai lançamentos contabilísticos do SAF-T PT
 */
export interface JournalEntry {
    journalID: string;
    description: string;
    transaction: {
        transactionID: string;
        period: number;
        transactionDate: string;
        sourceID: string;
        description: string;
        docArchivalNumber?: string;
        transactionType: string;
        glPostingDate: string;
        customerID?: string;
        supplierID?: string;
        lines: Array<{
            recordID: string;
            accountID: string;
            analysisID?: string;
            sourceDocumentID?: string;
            systemEntryDate: string;
            description: string;
            debitAmount?: number;
            creditAmount?: number;
            taxInformation?: Array<{
                taxType: string;
                taxCountryRegion: string;
                taxCode: string;
                taxPercentage?: number;
                taxAmount?: number;
                taxExemptionReason?: string;
                taxExemptionCode?: string;
            }>;
            references?: Array<{
                reference?: string;
                reason?: string;
            }>;
        }>;
    };
}
export interface Journal {
    journalID: string;
    description: string;
    type?: string;
    transactions: JournalEntry['transaction'][];
    totalDebit: number;
    totalCredit: number;
    numberOfTransactions: number;
}
export interface LedgerAnalysis {
    journals: {
        total: number;
        list: Array<{
            journalID: string;
            description: string;
            transactions: number;
            debit: number;
            credit: number;
            balance: number;
        }>;
    };
    transactions: {
        total: number;
        byType: Record<string, number>;
        byPeriod: Record<number, number>;
        dateRange: {
            start: string;
            end: string;
        };
    };
    accounts: {
        mostUsed: Array<{
            accountID: string;
            transactions: number;
            debit: number;
            credit: number;
            balance: number;
        }>;
    };
    totals: {
        totalDebit: number;
        totalCredit: number;
        difference: number;
        balanced: boolean;
    };
}
/**
 * Extrai todos os movimentos contabilísticos
 */
export declare function extractGeneralLedger(data: any): Journal[];
/**
 * Análise dos movimentos contabilísticos
 */
export declare function analyzeLedger(data: any): LedgerAnalysis;
/**
 * Formata análise para apresentação
 */
export declare function formatLedgerSummary(analysis: LedgerAnalysis): string;
declare const _default: {
    extractGeneralLedger: typeof extractGeneralLedger;
    analyzeLedger: typeof analyzeLedger;
    formatLedgerSummary: typeof formatLedgerSummary;
};
export default _default;
//# sourceMappingURL=ledger-extractor.d.ts.map