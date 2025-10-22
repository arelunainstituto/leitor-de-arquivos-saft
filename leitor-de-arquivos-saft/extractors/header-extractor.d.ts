/**
 * 📋 EXTRACTOR: FOLHA DE ROSTO (HEADER)
 *
 * Extrai informações completas da folha de rosto do SAF-T PT
 * Conforme Portaria n.º 321-A/2007
 */
export interface CompanyInfo {
    companyID: string;
    companyName: string;
    businessName?: string;
    taxRegistrationNumber: string;
    address: {
        addressDetail: string;
        buildingNumber?: string;
        streetName?: string;
        city: string;
        postalCode: string;
        region?: string;
        country: string;
    };
    contacts?: {
        telephone?: string;
        fax?: string;
        email?: string;
        website?: string;
    };
    cae?: string;
    registrationNumber?: string;
    establishmentNumber?: string;
    taxEntity: string;
    taxAccountingBasis: string;
}
export interface AuditFileInfo {
    auditFileVersion: string;
    companyInfo: CompanyInfo;
    fiscalYear: string;
    startDate: string;
    endDate: string;
    currencyCode: string;
    dateCreated: string;
    taxRegistrationNumber: string;
    productCompanyTaxID: string;
    softwareCertificateNumber: string;
    productID: string;
    productVersion: string;
    headerComment?: string;
    telephone?: string;
    fax?: string;
    email?: string;
    website?: string;
}
/**
 * Extrai informações completas da folha de rosto
 */
export declare function extractHeaderInfo(data: any): AuditFileInfo;
/**
 * Formata informações da folha de rosto para apresentação
 */
export declare function formatHeaderSummary(headerInfo: AuditFileInfo): string;
declare const _default: {
    extractHeaderInfo: typeof extractHeaderInfo;
    formatHeaderSummary: typeof formatHeaderSummary;
};
export default _default;
//# sourceMappingURL=header-extractor.d.ts.map