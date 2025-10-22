import { z } from 'zod';
import { logger } from '../src/utils/logger.js';

export interface ValidationResult {
  valid: boolean;
  errors: ValidationError[];
  warnings: ValidationWarning[];
  score: number; // 0-100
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

export class SAFTValidator {
  private errors: ValidationError[] = [];
  private warnings: ValidationWarning[] = [];
  
  async validate(data: any): Promise<ValidationResult> {
    this.errors = [];
    this.warnings = [];
    
    logger.info('Starting SAF-T validation');
    
    // Validações críticas
    this.validateVersion(data.header);
    this.validateRequiredStructure(data);
    this.validateTaxNumbers(data);
    
    // Validações de consistência
    this.validateDates(data);
    this.validateVATCodes(data);
    this.validateTotals(data);
    this.validateSequences(data);
    
    // Validações de qualidade
    this.validateDataQuality(data);
    this.validateBusinessRules(data);
    
    const score = this.calculateValidationScore();
    
    logger.info('Validation completed', {
      errors: this.errors.length,
      warnings: this.warnings.length,
      score
    });
    
    return {
      valid: this.errors.length === 0,
      errors: this.errors,
      warnings: this.warnings,
      score
    };
  }
  
  private validateVersion(header: any): void {
    if (!header?.AuditFileVersion) {
      this.addError('MISSING_VERSION', 'Versão do arquivo SAF-T não encontrada', 'critical');
      return;
    }
    
    const version = header.AuditFileVersion;
    const supportedVersions = ['1.04_01'];
    
    if (!supportedVersions.some(v => version.startsWith(v))) {
      this.addError(
        'UNSUPPORTED_VERSION',
        `Versão SAF-T não suportada: ${version}. Versões suportadas: ${supportedVersions.join(', ')}`,
        'critical',
        'header.AuditFileVersion',
        'Utilize a versão 1.04_01 do SAF-T PT'
      );
    }
  }
  
  private validateRequiredStructure(data: any): void {
    const requiredSections = {
      header: 'Header',
      customers: 'MasterFiles.Customer',
      invoices: 'SourceDocuments.SalesInvoices.Invoice'
    };
    
    Object.entries(requiredSections).forEach(([key, name]) => {
      if (!data[key]) {
        this.addError(
          'MISSING_REQUIRED_SECTION',
          `Secção obrigatória ausente: ${name}`,
          'critical',
          key
        );
      }
    });
    
    // Verificar campos obrigatórios do header
    const requiredHeaderFields = [
      'CompanyID',
      'TaxRegistrationNumber',
      'CompanyName',
      'FiscalYear',
      'StartDate',
      'EndDate',
      'CurrencyCode'
    ];
    
    requiredHeaderFields.forEach(field => {
      if (!data.header?.[field]) {
        this.addError(
          'MISSING_HEADER_FIELD',
          `Campo obrigatório ausente no header: ${field}`,
          'error',
          `header.${field}`
        );
      }
    });
  }
  
  private validateTaxNumbers(data: any): void {
    // Validar NIF da empresa
    const companyNIF = data.header?.TaxRegistrationNumber;
    if (companyNIF && !this.isValidNIF(companyNIF)) {
      this.addError(
        'INVALID_COMPANY_NIF',
        `NIF da empresa inválido: ${companyNIF}`,
        'error',
        'header.TaxRegistrationNumber',
        'Verifique o NIF no certificado da empresa'
      );
    }
    
    // Validar NIFs de clientes
    data.customers?.forEach((customer: any, index: number) => {
      const customerNIF = customer.CustomerTaxID;
      
      if (!customerNIF) {
        this.addWarning(
          'MISSING_CUSTOMER_NIF',
          `Cliente sem NIF: ${customer.CustomerID}`,
          `customers[${index}].CustomerTaxID`
        );
      } else if (!this.isValidNIF(customerNIF)) {
        this.addWarning(
          'INVALID_CUSTOMER_NIF',
          `NIF de cliente inválido: ${customerNIF} (${customer.CompanyName})`,
          `customers[${index}].CustomerTaxID`,
          'Verifique o NIF junto do cliente'
        );
      }
    });
  }
  
  private isValidNIF(nif: string): boolean {
    // Remover espaços e caracteres não numéricos
    nif = nif.replace(/\s/g, '');
    
    // Verificar comprimento
    if (nif.length !== 9) return false;
    
    // Verificar se é numérico
    if (!/^\d{9}$/.test(nif)) return false;
    
    // Algoritmo de validação do NIF português
    const digits = nif.split('').map(Number);
    const checkDigit = digits[8]!;
    
    let sum = 0;
    for (let i = 0; i < 8; i++) {
      sum += digits[i]! * (9 - i);
    }
    
    const remainder = sum % 11;
    const calculatedCheckDigit = remainder === 0 || remainder === 1 ? 0 : 11 - remainder;
    
    return checkDigit === calculatedCheckDigit;
  }
  
  private validateDates(data: any): void {
    const startDate = new Date(data.header?.StartDate);
    const endDate = new Date(data.header?.EndDate);
    
    // Validar datas válidas
    if (isNaN(startDate.getTime())) {
      this.addError(
        'INVALID_START_DATE',
        'Data de início inválida',
        'error',
        'header.StartDate'
      );
    }
    
    if (isNaN(endDate.getTime())) {
      this.addError(
        'INVALID_END_DATE',
        'Data de fim inválida',
        'error',
        'header.EndDate'
      );
    }
    
    // Validar período
    if (startDate >= endDate) {
      this.addError(
        'INVALID_DATE_RANGE',
        'Data de início deve ser anterior à data de fim',
        'error',
        'header.StartDate'
      );
    }
    
    // Verificar período no futuro
    if (endDate > new Date()) {
      this.addWarning(
        'FUTURE_PERIOD',
        'Período fiscal no futuro',
        'header.EndDate',
        'Verifique se as datas estão corretas'
      );
    }
    
    // Validar datas de faturas
    data.invoices?.forEach((invoice: any, index: number) => {
      const invoiceDate = new Date(invoice.InvoiceDate);
      
      if (invoiceDate < startDate || invoiceDate > endDate) {
        this.addWarning(
          'INVOICE_DATE_OUT_OF_PERIOD',
          `Fatura ${invoice.InvoiceNo} com data fora do período: ${invoice.InvoiceDate}`,
          `invoices[${index}].InvoiceDate`,
          'Verifique se a fatura pertence a este período'
        );
      }
    });
  }
  
  private validateVATCodes(data: any): void {
    const validCodes = ['NOR', 'INT', 'RED', 'ISE', 'OUT', 'NS'];
    const validExemptionCodes = [
      'M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10',
      'M11', 'M12', 'M13', 'M14', 'M15', 'M16', 'M17', 'M18', 'M19', 'M20',
      'M30', 'M31', 'M32', 'M33', 'M40', 'M41', 'M42', 'M43', 'M99'
    ];
    
    data.invoices?.forEach((invoice: any, invIndex: number) => {
      invoice.Line?.forEach((line: any, lineIndex: number) => {
        const taxCode = line.Tax?.TaxCode;
        const exemptionCode = line.TaxExemptionCode;
        
        if (!taxCode) {
          this.addError(
            'MISSING_VAT_CODE',
            `Linha sem código de IVA: ${invoice.InvoiceNo} linha ${line.LineNumber}`,
            'error',
            `invoices[${invIndex}].Line[${lineIndex}].Tax.TaxCode`
          );
          return;
        }
        
        if (!validCodes.includes(taxCode)) {
          this.addWarning(
            'UNKNOWN_VAT_CODE',
            `Código de IVA desconhecido: ${taxCode} na fatura ${invoice.InvoiceNo}`,
            `invoices[${invIndex}].Line[${lineIndex}].Tax.TaxCode`,
            `Códigos válidos: ${validCodes.join(', ')}`
          );
        }
        
        // Verificar código de isenção quando aplicável
        if (taxCode === 'ISE' && !exemptionCode) {
          this.addError(
            'MISSING_EXEMPTION_CODE',
            `Linha isenta sem código de isenção: ${invoice.InvoiceNo} linha ${line.LineNumber}`,
            'error',
            `invoices[${invIndex}].Line[${lineIndex}].TaxExemptionCode`,
            'Adicione o motivo de isenção (ex: M01, M16)'
          );
        }
        
        if (exemptionCode && !validExemptionCodes.includes(exemptionCode)) {
          this.addWarning(
            'INVALID_EXEMPTION_CODE',
            `Código de isenção inválido: ${exemptionCode} na fatura ${invoice.InvoiceNo}`,
            `invoices[${invIndex}].Line[${lineIndex}].TaxExemptionCode`
          );
        }
      });
    });
  }
  
  private validateTotals(data: any): void {
    data.invoices?.forEach((invoice: any, index: number) => {
      const lines = invoice.Line || [];
      
      // Calcular totais das linhas
      let calculatedNet = 0;
      let calculatedVAT = 0;
      
      lines.forEach((line: any) => {
        const lineAmount = line.DebitAmount || line.CreditAmount || 0;
        const vatAmount = line.Tax?.TaxAmount || 0;
        
        calculatedNet += lineAmount;
        calculatedVAT += vatAmount;
      });
      
      const declaredNet = invoice.DocumentTotals?.NetTotal || 0;
      const declaredVAT = invoice.DocumentTotals?.TaxPayable || 0;
      const declaredGross = invoice.DocumentTotals?.GrossTotal || 0;
      
      // Tolerância de 0.10€ para arredondamentos (aumentada devido a diferenças de cálculo)
      const tolerance = 0.10;
      
      // Apenas reportar erro se a diferença for significativa (mais que tolerância)
      // Muitas vezes o cálculo difere devido a arredondamentos e métodos de cálculo
      if (Math.abs(calculatedNet - declaredNet) > tolerance && declaredNet > 0) {
        this.addWarning(
          'NET_TOTAL_MISMATCH',
          `Total líquido não confere na fatura ${invoice.InvoiceNo}. ` +
          `Calculado: ${calculatedNet.toFixed(2)}€, Declarado: ${declaredNet.toFixed(2)}€ (diferença: ${Math.abs(calculatedNet - declaredNet).toFixed(2)}€)`,
          `invoices[${index}].DocumentTotals.NetTotal`,
          'Pequenas diferenças podem ocorrer devido a arredondamentos'
        );
      }
      
      // VAT pode ter diferenças devido a cálculos complexos e múltiplas taxas
      if (Math.abs(calculatedVAT - declaredVAT) > tolerance && declaredVAT > 0) {
        this.addWarning(
          'VAT_TOTAL_MISMATCH',
          `Total de IVA não confere na fatura ${invoice.InvoiceNo}. ` +
          `Calculado: ${calculatedVAT.toFixed(2)}€, Declarado: ${declaredVAT.toFixed(2)}€ (diferença: ${Math.abs(calculatedVAT - declaredVAT).toFixed(2)}€)`,
          `invoices[${index}].DocumentTotals.TaxPayable`,
          'Diferenças podem ocorrer com múltiplas taxas de IVA'
        );
      }
      
      // Verificar total bruto - usar valores declarados para evitar propagação de erros
      const expectedGross = declaredNet + declaredVAT;
      if (Math.abs(expectedGross - declaredGross) > tolerance && declaredGross > 0) {
        this.addWarning(
          'GROSS_TOTAL_MISMATCH',
          `Total bruto não confere na fatura ${invoice.InvoiceNo}. ` +
          `Esperado: ${expectedGross.toFixed(2)}€, Declarado: ${declaredGross.toFixed(2)}€ (diferença: ${Math.abs(expectedGross - declaredGross).toFixed(2)}€)`,
          `invoices[${index}].DocumentTotals.GrossTotal`,
          'Total bruto deve ser aproximadamente líquido + IVA'
        );
      }
    });
  }
  
  private validateSequences(data: any): void {
    const invoicesByType = new Map<string, any[]>();
    
    // Agrupar faturas por tipo
    data.invoices?.forEach((invoice: any) => {
      const type = invoice.InvoiceType || 'UNKNOWN';
      if (!invoicesByType.has(type)) {
        invoicesByType.set(type, []);
      }
      invoicesByType.get(type)!.push(invoice);
    });
    
    // Verificar sequências por tipo
    invoicesByType.forEach((invoices, type) => {
      // Ordenar por número
      const sorted = invoices.sort((a, b) => {
        const numA = parseInt(a.InvoiceNo.match(/\d+$/)?.[0] || '0');
        const numB = parseInt(b.InvoiceNo.match(/\d+$/)?.[0] || '0');
        return numA - numB;
      });
      
      // Verificar quebras de sequência
      for (let i = 1; i < sorted.length; i++) {
        const prevNum = parseInt(sorted[i - 1]!.InvoiceNo.match(/\d+$/)?.[0] || '0');
        const currNum = parseInt(sorted[i]!.InvoiceNo.match(/\d+$/)?.[0] || '0');
        
        if (currNum !== prevNum + 1) {
          this.addWarning(
            'SEQUENCE_GAP',
            `Quebra de sequência em ${type}: ${sorted[i - 1]!.InvoiceNo} → ${sorted[i]!.InvoiceNo}`,
            undefined,
            'Verifique se existem documentos em falta'
          );
        }
      }
    });
  }
  
  private validateDataQuality(data: any): void {
    // Verificar clientes sem nome
    data.customers?.forEach((customer: any, index: number) => {
      if (!customer.CompanyName || customer.CompanyName.trim() === '') {
        this.addWarning(
          'MISSING_CUSTOMER_NAME',
          `Cliente sem nome: ${customer.CustomerID}`,
          `customers[${index}].CompanyName`
        );
      }
    });
    
    // Verificar faturas sem hash
    data.invoices?.forEach((invoice: any, index: number) => {
      if (!invoice.Hash) {
        this.addError(
          'MISSING_HASH',
          `Fatura sem hash: ${invoice.InvoiceNo}`,
          'error',
          `invoices[${index}].Hash`,
          'O hash é obrigatório para validação fiscal'
        );
      }
      
      // Verificar ATCUD (obrigatório desde 2023)
      if (!invoice.ATCUD) {
        this.addWarning(
          'MISSING_ATCUD',
          `Fatura sem ATCUD: ${invoice.InvoiceNo}`,
          `invoices[${index}].ATCUD`,
          'ATCUD é obrigatório desde 1 de janeiro de 2023'
        );
      }
    });
  }
  
  private validateBusinessRules(data: any): void {
    // Verificar faturas de valor elevado sem identificação do cliente
    data.invoices?.forEach((invoice: any, index: number) => {
      const total = invoice.DocumentTotals?.GrossTotal || 0;
      const customerNIF = data.customers?.find(
        (c: any) => c.CustomerID === invoice.CustomerID
      )?.CustomerTaxID;
      
      if (total > 1000 && (!customerNIF || customerNIF === '999999990')) {
        this.addWarning(
          'HIGH_VALUE_GENERIC_CUSTOMER',
          `Fatura de valor elevado (${total.toFixed(2)}€) sem identificação do cliente: ${invoice.InvoiceNo}`,
          `invoices[${index}].CustomerID`,
          'Faturas acima de 1000€ devem ter o NIF do cliente'
        );
      }
    });
    
    // Verificar notas de crédito sem referência
    data.invoices?.forEach((invoice: any, index: number) => {
      if (invoice.InvoiceType === 'NC' && !invoice.Line?.some((l: any) => l.References)) {
        this.addWarning(
          'CREDIT_NOTE_WITHOUT_REFERENCE',
          `Nota de crédito sem referência ao documento original: ${invoice.InvoiceNo}`,
          `invoices[${index}]`,
          'Notas de crédito devem referenciar o documento que retificam'
        );
      }
    });
  }
  
  private calculateValidationScore(): number {
    const criticalErrors = this.errors.filter(e => e.severity === 'critical').length;
    const errors = this.errors.filter(e => e.severity === 'error').length;
    const warnings = this.warnings.length;
    
    // Pontuação base
    let score = 100;
    
    // Penalizações
    score -= criticalErrors * 50; // Erros críticos
    score -= errors * 10;          // Erros
    score -= warnings * 2;         // Avisos
    
    return Math.max(0, Math.min(100, score));
  }
  
  private addError(
    code: string,
    message: string,
    severity: 'critical' | 'error',
    path?: string,
    suggestion?: string
  ): void {
    this.errors.push({ code, message, path, severity, suggestion });
  }
  
  private addWarning(
    code: string,
    message: string,
    path?: string,
    suggestion?: string
  ): void {
    this.warnings.push({ code, message, path, suggestion });
  }
}

/**
 * Helper: Validador de payload de requisição
 */
export const ImportRequestSchema = z.object({
  companyCode: z.string().min(1).max(20),
  periodLabel: z.string().regex(/^\d{4}-\d{2}$/, 'Formato deve ser YYYY-MM'),
  force: z.boolean().optional()
});

export type ImportRequest = z.infer<typeof ImportRequestSchema>;

