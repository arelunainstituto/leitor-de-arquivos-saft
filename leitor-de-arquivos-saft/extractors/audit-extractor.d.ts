/**
 * 🔍 EXTRACTOR: AUDITORIA E LOGS
 *
 * Extrai informações de auditoria, alterações e logs do SAF-T PT
 */
export interface SourceDocument {
    sourceID: string;
    description: string;
    entries: number;
    firstDate?: string;
    lastDate?: string;
    transactions?: number;
    documents?: number;
}
export interface User {
    userID: string;
    userName?: string;
    email?: string;
    documentsCreated?: number;
    lastActivity?: string;
}
export interface MovementTaxCode {
    taxCode: string;
    description: string;
    taxPercentage?: number;
    used: number;
    totalAmount: number;
}
export interface AccountingChange {
    date: string;
    transactionID: string;
    accountID: string;
    oldValue?: number;
    newValue?: number;
    reason?: string;
    sourceID: string;
}
export interface AuditTrail {
    users: User[];
    sources: SourceDocument[];
    taxCodes: MovementTaxCode[];
    changes: AccountingChange[];
    integrity: {
        hashVerification: boolean;
        sequenceVerification: boolean;
        dateConsistency: boolean;
        issues: string[];
    };
}
export interface AuditAnalysis {
    users: {
        total: number;
        mostActive: Array<{
            userID: string;
            userName?: string;
            documents: number;
        }>;
    };
    sources: {
        total: number;
        list: Array<{
            sourceID: string;
            description: string;
            entries: number;
            period: string;
        }>;
    };
    taxCodes: {
        total: number;
        mostUsed: Array<{
            code: string;
            description: string;
            used: number;
            amount: number;
        }>;
    };
    integrity: {
        passed: boolean;
        issues: string[];
        score: number;
    };
    activity: {
        totalDocuments: number;
        totalTransactions: number;
        dateRange: {
            start: string;
            end: string;
        };
    };
}
/**
 * Extrai utilizadores do sistema
 */
export declare function extractUsers(data: any): User[];
/**
 * Extrai fontes de documentos
 */
export declare function extractSources(data: any): SourceDocument[];
/**
 * Extrai códigos de IVA utilizados
 */
export declare function extractTaxCodes(data: any): MovementTaxCode[];
/**
 * Verifica integridade do ficheiro
 */
export declare function verifyIntegrity(data: any): AuditTrail['integrity'];
/**
 * Análise completa de auditoria
 */
export declare function analyzeAudit(data: any): AuditAnalysis;
/**
 * Formata análise para apresentação
 */
export declare function formatAuditSummary(analysis: AuditAnalysis): string;
declare const _default: {
    extractUsers: typeof extractUsers;
    extractSources: typeof extractSources;
    extractTaxCodes: typeof extractTaxCodes;
    verifyIntegrity: typeof verifyIntegrity;
    analyzeAudit: typeof analyzeAudit;
    formatAuditSummary: typeof formatAuditSummary;
};
export default _default;
//# sourceMappingURL=audit-extractor.d.ts.map