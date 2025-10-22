/**
 * 📋 EXTRACTOR: FOLHA DE ROSTO (HEADER)
 * 
 * Extrai informações completas da folha de rosto do SAF-T PT
 * Conforme Portaria n.º 321-A/2007
 */

import { smartFixEncoding } from '../dist/utils/fix-encoding.js';

export interface CompanyInfo {
  // Identificação Básica
  companyID: string;
  companyName: string;
  businessName?: string;
  taxRegistrationNumber: string; // NIF
  
  // Morada
  address: {
    addressDetail: string;
    buildingNumber?: string;
    streetName?: string;
    city: string;
    postalCode: string;
    region?: string;
    country: string;
  };
  
  // Contatos
  contacts?: {
    telephone?: string;
    fax?: string;
    email?: string;
    website?: string;
  };
  
  // Atividade Económica
  cae?: string; // Código de Atividade Económica
  registrationNumber?: string; // Registo Comercial
  establishmentNumber?: string;
  
  // Informações Fiscais
  taxEntity: string;
  taxAccountingBasis: string; // C - Contabilidade | E - Faturação | F - Faturação e Contabilidade | I - Faturação Integrada | P - Faturação Parcial | S - Autofaturação
}

export interface AuditFileInfo {
  auditFileVersion: string; // Ex: 1.04_01
  companyInfo: CompanyInfo;
  
  // Período
  fiscalYear: string;
  startDate: string;
  endDate: string;
  
  // Moeda
  currencyCode: string; // EUR
  
  // Criação do Ficheiro
  dateCreated: string;
  taxRegistrationNumber: string;
  productCompanyTaxID: string;
  softwareCertificateNumber: string;
  productID: string;
  productVersion: string;
  headerComment?: string;
  
  // Telefone e Email
  telephone?: string;
  fax?: string;
  email?: string;
  website?: string;
}

/**
 * Extrai informações completas da folha de rosto
 */
export function extractHeaderInfo(data: any): AuditFileInfo {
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
export function formatHeaderSummary(headerInfo: AuditFileInfo): string {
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

function getAccountingBasisDescription(code: string): string {
  const descriptions: Record<string, string> = {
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


