import { describe, it, expect, beforeEach } from 'vitest';
import { SAFTValidator } from '../../../validators/saft-validator.js';
import path from 'path';
import { SAFTParser } from '../../../src/parsers/saft-parser.js';

describe('SAFTValidator', () => {
  let validator: SAFTValidator;
  const fixturesDir = path.join(__dirname, '../../fixtures');
  
  beforeEach(() => {
    validator = new SAFTValidator();
  });
  
  describe('validate', () => {
    it('deve validar arquivo SAF-T correto sem erros', async () => {
      const parser = new SAFTParser({
        companyCode: 'INST',
        periodLabel: '2024-01'
      });
      
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const parseResult = await parser.parseFile(filePath);
      
      const validationResult = await validator.validate({
        header: parseResult.header,
        customers: parseResult.customers,
        invoices: parseResult.invoices
      });
      
      expect(validationResult.valid).toBe(true);
      expect(validationResult.errors).toHaveLength(0);
      expect(validationResult.score).toBeGreaterThan(90);
    });
    
    it('deve detectar versão inválida', async () => {
      const data = {
        header: {
          AuditFileVersion: '1.03_01', // Versão antiga
          CompanyID: 'INST'
        },
        customers: [],
        invoices: []
      };
      
      const result = await validator.validate(data);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.code === 'UNSUPPORTED_VERSION')).toBe(true);
    });
    
    it('deve detectar falta de secções obrigatórias', async () => {
      const data = {
        header: {
          AuditFileVersion: '1.04_01'
        }
        // Faltam customers e invoices
      };
      
      const result = await validator.validate(data);
      
      expect(result.valid).toBe(false);
      expect(result.errors.some(e => e.code === 'MISSING_REQUIRED_SECTION')).toBe(true);
    });
    
    it('deve detectar NIF inválido', async () => {
      const data = {
        header: {
          AuditFileVersion: '1.04_01',
          TaxRegistrationNumber: '123456780', // NIF inválido (dígito verificador errado)
          CompanyID: 'INST',
          CompanyName: 'Test',
          FiscalYear: '2024',
          StartDate: '2024-01-01',
          EndDate: '2024-01-31',
          CurrencyCode: 'EUR'
        },
        customers: [],
        invoices: []
      };
      
      const result = await validator.validate(data);
      
      expect(result.errors.some(e => e.code === 'INVALID_COMPANY_NIF')).toBe(true);
    });
    
    it('deve detectar datas inválidas', async () => {
      const data = {
        header: {
          AuditFileVersion: '1.04_01',
          TaxRegistrationNumber: '123456789',
          CompanyID: 'INST',
          CompanyName: 'Test',
          FiscalYear: '2024',
          StartDate: '2024-01-31',
          EndDate: '2024-01-01', // End date antes de start date
          CurrencyCode: 'EUR'
        },
        customers: [],
        invoices: []
      };
      
      const result = await validator.validate(data);
      
      expect(result.errors.some(e => e.code === 'INVALID_DATE_RANGE')).toBe(true);
    });
    
    it('deve detectar linha sem código de IVA', async () => {
      const data = {
        header: {
          AuditFileVersion: '1.04_01',
          TaxRegistrationNumber: '123456789',
          CompanyID: 'INST',
          CompanyName: 'Test',
          FiscalYear: '2024',
          StartDate: '2024-01-01',
          EndDate: '2024-01-31',
          CurrencyCode: 'EUR'
        },
        customers: [],
        invoices: [{
          InvoiceNo: 'FT 2024/1',
          Line: [{
            LineNumber: 1,
            Tax: {
              // TaxCode faltando
            }
          }]
        }]
      };
      
      const result = await validator.validate(data);
      
      expect(result.errors.some(e => e.code === 'MISSING_VAT_CODE')).toBe(true);
    });
    
    it('deve detectar linha isenta sem código de isenção', async () => {
      const data = {
        header: {
          AuditFileVersion: '1.04_01',
          TaxRegistrationNumber: '123456789',
          CompanyID: 'INST',
          CompanyName: 'Test',
          FiscalYear: '2024',
          StartDate: '2024-01-01',
          EndDate: '2024-01-31',
          CurrencyCode: 'EUR'
        },
        customers: [],
        invoices: [{
          InvoiceNo: 'FT 2024/1',
          Line: [{
            LineNumber: 1,
            Tax: {
              TaxCode: 'ISE'
            }
            // TaxExemptionCode faltando
          }]
        }]
      };
      
      const result = await validator.validate(data);
      
      expect(result.errors.some(e => e.code === 'MISSING_EXEMPTION_CODE')).toBe(true);
    });
    
    it('deve detectar totais que não conferem', async () => {
      const data = {
        header: {
          AuditFileVersion: '1.04_01',
          TaxRegistrationNumber: '123456789',
          CompanyID: 'INST',
          CompanyName: 'Test',
          FiscalYear: '2024',
          StartDate: '2024-01-01',
          EndDate: '2024-01-31',
          CurrencyCode: 'EUR'
        },
        customers: [],
        invoices: [{
          InvoiceNo: 'FT 2024/1',
          Line: [{
            LineNumber: 1,
            DebitAmount: 100.00,
            Tax: {
              TaxCode: 'NOR',
              TaxAmount: 23.00
            }
          }],
          DocumentTotals: {
            NetTotal: 100.00,
            TaxPayable: 20.00, // Deveria ser 23.00
            GrossTotal: 120.00
          }
        }]
      };
      
      const result = await validator.validate(data);
      
      expect(result.errors.some(e => e.code === 'VAT_TOTAL_MISMATCH')).toBe(true);
    });
    
    it('deve gerar warnings para dados de baixa qualidade', async () => {
      const data = {
        header: {
          AuditFileVersion: '1.04_01',
          TaxRegistrationNumber: '123456789',
          CompanyID: 'INST',
          CompanyName: 'Test',
          FiscalYear: '2024',
          StartDate: '2024-01-01',
          EndDate: '2024-01-31',
          CurrencyCode: 'EUR'
        },
        customers: [{
          CustomerID: 'C001',
          CustomerTaxID: '987654321',
          CompanyName: '' // Nome vazio
        }],
        invoices: [{
          InvoiceNo: 'FT 2024/1',
          // Hash faltando
          Line: [{
            LineNumber: 1,
            DebitAmount: 100.00,
            Tax: {
              TaxCode: 'NOR',
              TaxAmount: 23.00
            }
          }],
          DocumentTotals: {
            NetTotal: 100.00,
            TaxPayable: 23.00,
            GrossTotal: 123.00
          }
        }]
      };
      
      const result = await validator.validate(data);
      
      expect(result.warnings.some(w => w.code === 'MISSING_CUSTOMER_NAME')).toBe(true);
      expect(result.errors.some(e => e.code === 'MISSING_HASH')).toBe(true);
    });
    
    it('deve calcular score baseado em erros e warnings', async () => {
      const data = {
        header: {
          AuditFileVersion: '1.04_01',
          TaxRegistrationNumber: '123456789',
          CompanyID: 'INST',
          CompanyName: 'Test',
          FiscalYear: '2024',
          StartDate: '2024-01-01',
          EndDate: '2024-01-31',
          CurrencyCode: 'EUR'
        },
        customers: [],
        invoices: []
      };
      
      const result = await validator.validate(data);
      
      expect(result.score).toBeGreaterThanOrEqual(0);
      expect(result.score).toBeLessThanOrEqual(100);
    });
  });
  
  describe('NIF validation', () => {
    it('deve validar NIFs portugueses corretos', () => {
      const validator = new SAFTValidator();
      
      // Usar reflexão para acessar método privado no teste
      const isValid = (validator as any).isValidNIF.bind(validator);
      
      expect(isValid('123456789')).toBe(true);
      expect(isValid('987654321')).toBe(true);
      expect(isValid('111222333')).toBe(true);
    });
    
    it('deve rejeitar NIFs inválidos', () => {
      const validator = new SAFTValidator();
      const isValid = (validator as any).isValidNIF.bind(validator);
      
      expect(isValid('123456780')).toBe(false); // Dígito verificador errado
      expect(isValid('12345678')).toBe(false);  // Muito curto
      expect(isValid('1234567890')).toBe(false); // Muito longo
      expect(isValid('abcdefghi')).toBe(false);  // Não numérico
    });
  });
});

