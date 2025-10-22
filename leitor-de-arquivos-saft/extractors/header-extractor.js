/**
 * 📋 EXTRACTOR: FOLHA DE ROSTO (HEADER)
 *
 * Extrai informações completas da folha de rosto do SAF-T PT
 * Conforme Portaria n.º 321-A/2007
 */
import { smartFixEncoding } from '../src/utils/fix-encoding.js';
/**
 * Extrai informações completas da folha de rosto
 */
export function extractHeaderInfo(data) {
    const header = data.Header || {};
    return {
        auditFileVersion: header.AuditFileVersion || 'N/A',
        companyInfo: {
            companyID: smartFixEncoding(header.CompanyID) || '',
            companyName: smartFixEncoding(header.CompanyName) || '',
            businessName: smartFixEncoding(header.BusinessName),
            taxRegistrationNumber: header.TaxRegistrationNumber || '',
            address: {
                addressDetail: smartFixEncoding(header.CompanyAddress?.AddressDetail) || '',
                buildingNumber: smartFixEncoding(header.CompanyAddress?.BuildingNumber),
                streetName: smartFixEncoding(header.CompanyAddress?.StreetName),
                city: smartFixEncoding(header.CompanyAddress?.City) || '',
                postalCode: header.CompanyAddress?.PostalCode || '',
                region: smartFixEncoding(header.CompanyAddress?.Region),
                country: header.CompanyAddress?.Country || 'PT'
            },
            contacts: {
                telephone: header.Telephone,
                fax: header.Fax,
                email: header.Email,
                website: header.Website
            },
            cae: header.CompanyAddress?.CAE,
            registrationNumber: header.CompanyAddress?.RegistrationNumber,
            establishmentNumber: header.CompanyAddress?.EstablishmentNumber,
            taxEntity: header.TaxEntity || '',
            taxAccountingBasis: header.TaxAccountingBasis || 'F'
        },
        fiscalYear: header.FiscalYear || new Date().getFullYear().toString(),
        startDate: header.StartDate || '',
        endDate: header.EndDate || '',
        currencyCode: header.CurrencyCode || 'EUR',
        dateCreated: header.DateCreated || new Date().toISOString(),
        taxRegistrationNumber: header.TaxRegistrationNumber || '',
        productCompanyTaxID: header.ProductCompanyTaxID || '',
        softwareCertificateNumber: header.SoftwareCertificateNumber || '',
        productID: smartFixEncoding(header.ProductID) || '',
        productVersion: header.ProductVersion || '',
        headerComment: smartFixEncoding(header.HeaderComment),
        telephone: header.Telephone,
        fax: header.Fax,
        email: header.Email,
        website: header.Website
    };
}
/**
 * Formata informações da folha de rosto para apresentação
 */
export function formatHeaderSummary(headerInfo) {
    const { companyInfo } = headerInfo;
    return `
📋 FOLHA DE ROSTO SAF-T PT

🏢 EMPRESA
   Nome: ${companyInfo.companyName}
   ${companyInfo.businessName ? `Designação Comercial: ${companyInfo.businessName}\n   ` : ''}NIF: ${companyInfo.taxRegistrationNumber}
   ${companyInfo.cae ? `CAE: ${companyInfo.cae}\n   ` : ''}${companyInfo.registrationNumber ? `Reg. Comercial: ${companyInfo.registrationNumber}\n   ` : ''}
📍 MORADA
   ${companyInfo.address.addressDetail}
   ${companyInfo.address.postalCode} ${companyInfo.address.city}
   ${companyInfo.address.country}

📞 CONTACTOS
   ${companyInfo.contacts?.telephone ? `Tel: ${companyInfo.contacts.telephone}\n   ` : ''}${companyInfo.contacts?.fax ? `Fax: ${companyInfo.contacts.fax}\n   ` : ''}${companyInfo.contacts?.email ? `Email: ${companyInfo.contacts.email}\n   ` : ''}${companyInfo.contacts?.website ? `Website: ${companyInfo.contacts.website}\n   ` : ''}
📅 PERÍODO
   Exercício: ${headerInfo.fiscalYear}
   Início: ${headerInfo.startDate}
   Fim: ${headerInfo.endDate}

💻 SOFTWARE
   Produto: ${headerInfo.productID} v${headerInfo.productVersion}
   Certificado: ${headerInfo.softwareCertificateNumber}
   NIF Produtora: ${headerInfo.productCompanyTaxID}

📄 FICHEIRO
   Versão: ${headerInfo.auditFileVersion}
   Criado em: ${headerInfo.dateCreated}
   Moeda: ${headerInfo.currencyCode}
   Base Contabilística: ${getAccountingBasisDescription(companyInfo.taxAccountingBasis)}
`.trim();
}
function getAccountingBasisDescription(code) {
    const descriptions = {
        'C': 'Contabilidade',
        'E': 'Faturação',
        'F': 'Faturação e Contabilidade',
        'I': 'Faturação Integrada',
        'P': 'Faturação Parcial',
        'S': 'Autofaturação'
    };
    return descriptions[code] || code;
}
export default {
    extractHeaderInfo,
    formatHeaderSummary
};
//# sourceMappingURL=header-extractor.js.map