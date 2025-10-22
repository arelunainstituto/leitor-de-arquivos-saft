import { z } from 'zod';
export interface ValidationResult {
    valid: boolean;
    errors: ValidationError[];
    warnings: ValidationWarning[];
    score: number;
}
export interface ValidationError {
    code: string;
    message: string;
    path?: string;
    severity: 'critical' | 'error';
    suggestion?: string;
}
export interface ValidationWarning {
    code: string;
    message: string;
    path?: string;
    suggestion?: string;
}
export declare class SAFTValidator {
    private errors;
    private warnings;
    validate(data: any): Promise<ValidationResult>;
    private validateVersion;
    private validateRequiredStructure;
    private validateTaxNumbers;
    private isValidNIF;
    private validateDates;
    private validateVATCodes;
    private validateTotals;
    private validateSequences;
    private validateDataQuality;
    private validateBusinessRules;
    private calculateValidationScore;
    private addError;
    private addWarning;
}
/**
 * Helper: Validador de payload de requisição
 */
export declare const ImportRequestSchema: z.ZodObject<{
    companyCode: z.ZodString;
    periodLabel: z.ZodString;
    force: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    companyCode: string;
    periodLabel: string;
    force?: boolean | undefined;
}, {
    companyCode: string;
    periodLabel: string;
    force?: boolean | undefined;
}>;
export type ImportRequest = z.infer<typeof ImportRequestSchema>;
//# sourceMappingURL=saft-validator.d.ts.map