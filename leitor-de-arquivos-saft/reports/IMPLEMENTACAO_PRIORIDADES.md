# 🚀 Guia de Implementação - Prioridades

Este documento fornece exemplos práticos de código para implementar as melhorias prioritárias identificadas na análise do projeto.

---

## 1. 🧪 Implementar Testes (ALTA PRIORIDADE)

### 1.1 Configurar Vitest

```typescript
// vitest.config.ts
import { defineConfig } from 'vitest/config';
import path from 'path';

export default defineConfig({
  test: {
    globals: true,
    environment: 'node',
    coverage: {
      provider: 'v8',
      reporter: ['text', 'json', 'html'],
      exclude: [
        'node_modules/',
        'dist/',
        '**/*.test.ts',
        '**/*.spec.ts',
        'tests/fixtures/'
      ],
      lines: 80,
      functions: 80,
      branches: 80,
      statements: 80
    },
    setupFiles: ['./tests/setup.ts']
  },
  resolve: {
    alias: {
      '@': path.resolve(__dirname, './src'),
      '@/parsers': path.resolve(__dirname, './parsers'),
      '@/validators': path.resolve(__dirname, './validators'),
      '@/extractors': path.resolve(__dirname, './extractors')
    }
  }
});
```

### 1.2 Setup de Testes

```typescript
// tests/setup.ts
import { beforeAll, afterAll, afterEach } from 'vitest';
import { config } from 'dotenv';

// Carregar variáveis de ambiente de teste
config({ path: '.env.test' });

// Mock do Supabase para testes
beforeAll(() => {
  process.env['SUPABASE_URL'] = 'http://localhost:54321';
  process.env['SUPABASE_SERVICE_ROLE_KEY'] = 'test-key';
});

afterAll(() => {
  // Cleanup global
});

afterEach(() => {
  // Limpar mocks após cada teste
  vi.clearAllMocks();
});
```

### 1.3 Exemplo de Teste Unitário Completo

```typescript
// tests/unit/parsers/saft-parser.test.ts
import { describe, it, expect, beforeEach, vi } from 'vitest';
import { SAFTParser } from '../../../src/parsers/saft-parser';
import { promises as fs } from 'fs';
import path from 'path';
import { ValidationError, ParseError } from '../../../src/middleware/error-handler';

describe('SAFTParser', () => {
  const fixturesDir = path.join(__dirname, '../../fixtures');
  let parser: SAFTParser;
  
  beforeEach(() => {
    parser = new SAFTParser({
      companyCode: 'INST',
      periodLabel: '2024-01',
      validateStructure: true,
      extractCustomers: true,
      extractInvoices: true
    });
  });
  
  describe('parseFile', () => {
    it('deve parsear arquivo SAF-T válido', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      expect(result).toBeDefined();
      expect(result.header).toBeDefined();
      expect(result.header.CompanyID).toBe('INST');
      expect(result.header.AuditFileVersion).toMatch(/^1\.04_01/);
      expect(result.invoices).toBeInstanceOf(Array);
      expect(result.customers).toBeInstanceOf(Array);
      expect(result.stats).toBeDefined();
      expect(result.stats.fileHash).toMatch(/^[a-f0-9]{64}$/);
    });
    
    it('deve lançar ValidationError para versão inválida', async () => {
      const filePath = path.join(fixturesDir, 'invalid-version.xml');
      
      await expect(parser.parseFile(filePath))
        .rejects
        .toThrow(ValidationError);
      
      await expect(parser.parseFile(filePath))
        .rejects
        .toThrow(/Unsupported SAF-T version/);
    });
    
    it('deve extrair corretamente header com todos os campos', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      expect(result.header.CompanyName).toBe('Instituto AreLuna');
      expect(result.header.TaxRegistrationNumber).toBe('123456789');
      expect(result.header.FiscalYear).toBe('2024');
      expect(result.header.CurrencyCode).toBe('EUR');
    });
    
    it('deve processar arquivo ZIP contendo XML', async () => {
      const filePath = path.join(fixturesDir, 'saft.zip');
      const result = await parser.parseFile(filePath);
      
      expect(result.header).toBeDefined();
      expect(result.invoices.length).toBeGreaterThan(0);
    });
    
    it('deve rejeitar ZIP sem XML', async () => {
      const filePath = path.join(fixturesDir, 'empty.zip');
      
      await expect(parser.parseFile(filePath))
        .rejects
        .toThrow(/No XML file found/);
    });
    
    it('deve calcular estatísticas corretamente', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      expect(result.stats.totalInvoices).toBeGreaterThan(0);
      expect(result.stats.totalLines).toBeGreaterThanOrEqual(result.stats.totalInvoices);
      expect(result.stats.totalVATAmount).toBeGreaterThan(0);
      expect(result.stats.processingTime).toBeGreaterThan(0);
      expect(result.stats.fileSize).toBeGreaterThan(0);
    });
    
    it('deve detectar mismatch de NIF', async () => {
      const wrongParser = new SAFTParser({
        companyCode: 'PAPA', // Empresa diferente
        periodLabel: '2024-01'
      });
      
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      
      await expect(wrongParser.parseFile(filePath))
        .rejects
        .toThrow(/VAT number mismatch/);
    });
    
    it('deve detectar mismatch de período', async () => {
      const wrongParser = new SAFTParser({
        companyCode: 'INST',
        periodLabel: '2024-12' // Período diferente
      });
      
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      
      await expect(wrongParser.parseFile(filePath))
        .rejects
        .toThrow(/Period mismatch/);
    });
    
    it('deve coletar warnings para dados inconsistentes', async () => {
      const filePath = path.join(fixturesDir, 'saft-with-warnings.xml');
      const result = await parser.parseFile(filePath);
      
      expect(result.warnings.length).toBeGreaterThan(0);
      expect(result.warnings.some(w => w.includes('Invalid customer data'))).toBe(true);
    });
  });
  
  describe('extractSeriesAndNumber', () => {
    it('deve extrair série e número corretamente', () => {
      const tests = [
        { input: 'FT 2024/123', expected: { series: 'FT 2024', number: '123' } },
        { input: 'FR/456', expected: { series: 'FR', number: '456' } },
        { input: 'NC 789', expected: { series: 'NC', number: '789' } },
      ];
      
      tests.forEach(({ input, expected }) => {
        const result = SAFTParser.extractSeriesAndNumber(input);
        expect(result).toEqual(expected);
      });
    });
  });
  
  describe('mapVATRate', () => {
    it('deve mapear códigos de IVA corretamente', () => {
      expect(SAFTParser.mapVATRate('NOR')).toBe('PT23');
      expect(SAFTParser.mapVATRate('INT')).toBe('PT13');
      expect(SAFTParser.mapVATRate('RED')).toBe('PT6');
      expect(SAFTParser.mapVATRate('ISE')).toBe('ISENTO');
      expect(SAFTParser.mapVATRate('OUT')).toBe('PT0');
    });
    
    it('deve retornar UNKNOWN para códigos desconhecidos', () => {
      expect(SAFTParser.mapVATRate('XXX')).toBe('UNKNOWN');
    });
  });
  
  describe('isHealthService', () => {
    it('deve identificar serviços de saúde', () => {
      expect(SAFTParser.isHealthService('ISE', 'M01')).toBe(true);
      expect(SAFTParser.isHealthService('ISE', 'M10')).toBe(true);
      expect(SAFTParser.isHealthService('NOR', 'M01')).toBe(false);
      expect(SAFTParser.isHealthService('ISE', 'M99')).toBe(false);
    });
  });
});
```

### 1.4 Teste de Integração da API

```typescript
// tests/integration/api/saft-routes.test.ts
import { describe, it, expect, beforeAll, afterAll } from 'vitest';
import request from 'supertest';
import { app, server } from '../../../src/index';
import path from 'path';

describe('SAF-T API Routes', () => {
  const fixturesDir = path.join(__dirname, '../../fixtures');
  
  afterAll(() => {
    server.close();
  });
  
  describe('POST /api/saft/import', () => {
    it('deve fazer upload e processar arquivo válido', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      
      const response = await request(app)
        .post('/api/saft/import')
        .field('companyCode', 'INST')
        .field('periodLabel', '2024-01')
        .attach('file', filePath)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.jobId).toBeDefined();
    });
    
    it('deve rejeitar upload sem arquivo', async () => {
      const response = await request(app)
        .post('/api/saft/import')
        .field('companyCode', 'INST')
        .field('periodLabel', '2024-01')
        .expect(400);
      
      expect(response.body.success).toBe(false);
      expect(response.body.error).toMatch(/No file uploaded/);
    });
    
    it('deve rejeitar arquivo com tipo inválido', async () => {
      const filePath = path.join(fixturesDir, 'invalid-type.txt');
      
      const response = await request(app)
        .post('/api/saft/import')
        .field('companyCode', 'INST')
        .field('periodLabel', '2024-01')
        .attach('file', filePath)
        .expect(400);
      
      expect(response.body.error).toMatch(/Only XML and ZIP files/);
    });
    
    it('deve rejeitar sem company code', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      
      const response = await request(app)
        .post('/api/saft/import')
        .field('periodLabel', '2024-01')
        .attach('file', filePath)
        .expect(400);
      
      expect(response.body.error).toMatch(/Company code.*required/);
    });
  });
  
  describe('GET /api/saft/import/:jobId', () => {
    it('deve retornar status de job válido', async () => {
      // Primeiro criar um job
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const uploadResponse = await request(app)
        .post('/api/saft/import')
        .field('companyCode', 'INST')
        .field('periodLabel', '2024-01')
        .attach('file', filePath);
      
      const jobId = uploadResponse.body.data.jobId;
      
      // Consultar status
      const response = await request(app)
        .get(`/api/saft/import/${jobId}`)
        .expect(200);
      
      expect(response.body.success).toBe(true);
      expect(response.body.data.status).toMatch(/pending|processing|completed/);
    });
    
    it('deve retornar 404 para job inexistente', async () => {
      const response = await request(app)
        .get('/api/saft/import/00000000-0000-0000-0000-000000000000')
        .expect(404);
      
      expect(response.body.error.code).toBe('JOB_NOT_FOUND');
    });
  });
  
  describe('GET /health', () => {
    it('deve retornar status de saúde', async () => {
      const response = await request(app)
        .get('/health')
        .expect(200);
      
      expect(response.body.status).toBe('ok');
      expect(response.body.timestamp).toBeDefined();
    });
  });
});
```

---

## 2. ✅ Implementar Validators (ALTA PRIORIDADE)

### 2.1 Validador Principal de SAF-T

```typescript
// validators/saft-validator.ts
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
    const validExemptionCodes = ['M01', 'M02', 'M03', 'M04', 'M05', 'M06', 'M07', 'M08', 'M09', 'M10',
                                   'M11', 'M12', 'M13', 'M14', 'M15', 'M16', 'M17', 'M18', 'M19', 'M20',
                                   'M30', 'M31', 'M32', 'M33', 'M40', 'M41', 'M42', 'M43', 'M99'];
    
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
      
      // Tolerância de 0.02€ para arredondamentos
      const tolerance = 0.02;
      
      if (Math.abs(calculatedNet - declaredNet) > tolerance) {
        this.addError(
          'NET_TOTAL_MISMATCH',
          `Total líquido não confere na fatura ${invoice.InvoiceNo}. ` +
          `Calculado: ${calculatedNet.toFixed(2)}€, Declarado: ${declaredNet.toFixed(2)}€`,
          'error',
          `invoices[${index}].DocumentTotals.NetTotal`,
          'Verifique os valores das linhas da fatura'
        );
      }
      
      if (Math.abs(calculatedVAT - declaredVAT) > tolerance) {
        this.addError(
          'VAT_TOTAL_MISMATCH',
          `Total de IVA não confere na fatura ${invoice.InvoiceNo}. ` +
          `Calculado: ${calculatedVAT.toFixed(2)}€, Declarado: ${declaredVAT.toFixed(2)}€`,
          'error',
          `invoices[${index}].DocumentTotals.TaxPayable`,
          'Verifique o cálculo do IVA'
        );
      }
      
      // Verificar total bruto
      const expectedGross = declaredNet + declaredVAT;
      if (Math.abs(expectedGross - declaredGross) > tolerance) {
        this.addError(
          'GROSS_TOTAL_MISMATCH',
          `Total bruto não confere na fatura ${invoice.InvoiceNo}. ` +
          `Esperado: ${expectedGross.toFixed(2)}€, Declarado: ${declaredGross.toFixed(2)}€`,
          'error',
          `invoices[${index}].DocumentTotals.GrossTotal`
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
```

### 2.2 Integrar Validator no Parser

```typescript
// Adicionar em src/parsers/saft-parser.ts após parsing

import { SAFTValidator } from '../../validators/saft-validator.js';

async parseFile(filePath: string): Promise<SAFTParseResult> {
  const startTime = Date.now();
  
  try {
    // ... código de parsing existente ...
    
    // Validar resultado do parsing
    if (this.options.validateStructure) {
      const validator = new SAFTValidator();
      const validationResult = await validator.validate({
        header: this.result.header,
        customers: this.result.customers,
        invoices: this.result.invoices
      });
      
      // Adicionar erros e warnings de validação
      validationResult.errors.forEach(error => {
        if (error.severity === 'critical') {
          throw new ValidationError(error.message, [error]);
        }
        this.result.errors!.push(`[${error.code}] ${error.message}`);
      });
      
      validationResult.warnings.forEach(warning => {
        this.result.warnings!.push(`[${warning.code}] ${warning.message}`);
      });
      
      // Adicionar score de validação às stats
      (this.stats as any).validationScore = validationResult.score;
    }
    
    // ... resto do código ...
  } catch (error) {
    // ... tratamento de erro ...
  }
}
```

---

## 3. 🔒 Implementar Segurança (ALTA PRIORIDADE)

### 3.1 Autenticação JWT

```typescript
// src/middleware/auth.ts
import jwt from 'jsonwebtoken';
import type { Request, Response, NextFunction } from 'express';
import { config } from '../config/environment.js';

export interface JWTPayload {
  userId: string;
  email: string;
  role: 'admin' | 'user' | 'readonly';
  companies: string[];
}

declare global {
  namespace Express {
    interface Request {
      user?: JWTPayload;
    }
  }
}

export const authMiddleware = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const authHeader = req.headers.authorization;
  
  if (!authHeader || !authHeader.startsWith('Bearer ')) {
    res.status(401).json({
      success: false,
      error: {
        code: 'NO_TOKEN',
        message: 'Token de autenticação não fornecido'
      }
    });
    return;
  }
  
  const token = authHeader.split(' ')[1];
  
  try {
    const decoded = jwt.verify(
      token!,
      config.JWT_SECRET
    ) as JWTPayload;
    
    req.user = decoded;
    next();
  } catch (error) {
    if (error instanceof jwt.TokenExpiredError) {
      res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Token expirado'
        }
      });
      return;
    }
    
    res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: 'Token inválido'
      }
    });
  }
};

// Middleware para verificar permissões
export const requireRole = (...roles: JWTPayload['role'][]) => {
  return (req: Request, res: Response, next: NextFunction): void => {
    if (!req.user) {
      res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: 'Autenticação necessária'
        }
      });
      return;
    }
    
    if (!roles.includes(req.user.role)) {
      res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: 'Permissões insuficientes'
        }
      });
      return;
    }
    
    next();
  };
};

// Middleware para verificar acesso à empresa
export const requireCompanyAccess = (
  req: Request,
  res: Response,
  next: NextFunction
): void => {
  const { companyCode } = req.body || req.query;
  
  if (!req.user) {
    res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: 'Autenticação necessária'
      }
    });
    return;
  }
  
  if (!companyCode) {
    res.status(400).json({
      success: false,
      error: {
        code: 'MISSING_COMPANY',
        message: 'Código da empresa não fornecido'
      }
    });
    return;
  }
  
  if (!req.user.companies.includes(companyCode) && req.user.role !== 'admin') {
    res.status(403).json({
      success: false,
      error: {
        code: 'COMPANY_ACCESS_DENIED',
        message: `Sem acesso à empresa: ${companyCode}`
      }
    });
    return;
  }
  
  next();
};
```

### 3.2 Rate Limiting

```typescript
// src/middleware/rate-limit.ts
import rateLimit from 'express-rate-limit';
import RedisStore from 'rate-limit-redis';
import { Redis } from 'ioredis';
import { config } from '../config/environment.js';

// Configurar Redis (opcional, se disponível)
const redis = config.REDIS_URL ? new Redis(config.REDIS_URL) : null;

// Rate limiter geral para a API
export const apiLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 100, // 100 requests por janela
  message: 'Muitas requisições deste IP, por favor tente novamente mais tarde.',
  standardHeaders: true,
  legacyHeaders: false,
  ...(redis && {
    store: new RedisStore({
      client: redis,
      prefix: 'rl:api:'
    })
  })
});

// Rate limiter específico para upload
export const uploadLimiter = rateLimit({
  windowMs: 60 * 60 * 1000, // 1 hora
  max: 10, // 10 uploads por hora
  message: 'Limite de uploads excedido. Por favor aguarde 1 hora.',
  standardHeaders: true,
  legacyHeaders: false,
  ...(redis && {
    store: new RedisStore({
      client: redis,
      prefix: 'rl:upload:'
    })
  })
});

// Rate limiter agressivo para autenticação
export const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutos
  max: 5, // 5 tentativas
  message: 'Muitas tentativas de autenticação. Conta temporariamente bloqueada.',
  skipSuccessfulRequests: true,
  standardHeaders: true,
  legacyHeaders: false,
  ...(redis && {
    store: new RedisStore({
      client: redis,
      prefix: 'rl:auth:'
    })
  })
});
```

### 3.3 Aplicar no index.ts

```typescript
// Adicionar em src/index.ts

import { authMiddleware, requireRole, requireCompanyAccess } from './middleware/auth.js';
import { apiLimiter, uploadLimiter } from './middleware/rate-limit.js';

// ... depois do CORS e antes das rotas ...

// Rate limiting
app.use('/api/', apiLimiter);

// Rotas públicas
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Rotas protegidas
app.use('/api/saft', authMiddleware, saftRoutes);
app.use('/api/vat', authMiddleware, vatRoutes);

// Rota de upload com rate limiting adicional
app.post('/api/saft/import', 
  authMiddleware,
  requireCompanyAccess,
  uploadLimiter,
  upload.single('file'),
  // ... resto do handler
);
```

---

## 4. 📝 Documentação da API (MÉDIA PRIORIDADE)

### 4.1 Configurar Swagger

```bash
npm install --save swagger-jsdoc swagger-ui-express
npm install --save-dev @types/swagger-jsdoc @types/swagger-ui-express
```

```typescript
// src/config/swagger.ts
import swaggerJsdoc from 'swagger-jsdoc';
import swaggerUi from 'swagger-ui-express';
import type { Express } from 'express';

const options: swaggerJsdoc.Options = {
  definition: {
    openapi: '3.0.0',
    info: {
      title: 'SAF-T Import API',
      version: '1.0.0',
      description: 'API para importação e processamento de arquivos SAF-T portugueses',
      contact: {
        name: 'Grupo AreLuna',
        email: 'suporte@areluna.pt'
      },
      license: {
        name: 'MIT',
        url: 'https://opensource.org/licenses/MIT'
      }
    },
    servers: [
      {
        url: 'http://localhost:3004',
        description: 'Servidor de desenvolvimento'
      },
      {
        url: 'https://api.areluna.pt',
        description: 'Servidor de produção'
      }
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT'
        }
      },
      schemas: {
        Error: {
          type: 'object',
          properties: {
            success: { type: 'boolean', example: false },
            error: {
              type: 'object',
              properties: {
                code: { type: 'string' },
                message: { type: 'string' },
                statusCode: { type: 'number' }
              }
            }
          }
        },
        Job: {
          type: 'object',
          properties: {
            id: { type: 'string', format: 'uuid' },
            company_code: { type: 'string' },
            period_label: { type: 'string', pattern: '^\\d{4}-\\d{2}$' },
            filename: { type: 'string' },
            file_hash: { type: 'string' },
            status: { 
              type: 'string', 
              enum: ['pending', 'processing', 'completed', 'failed'] 
            },
            stats: { type: 'object' },
            error_message: { type: 'string' },
            created_at: { type: 'string', format: 'date-time' },
            completed_at: { type: 'string', format: 'date-time' }
          }
        }
      }
    },
    security: [{
      bearerAuth: []
    }]
  },
  apis: ['./src/routes/*.ts']
};

export const swaggerSpec = swaggerJsdoc(options);

export function setupSwagger(app: Express): void {
  app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(swaggerSpec, {
    customCss: '.swagger-ui .topbar { display: none }',
    customSiteTitle: 'SAF-T Import API Documentation'
  }));
  
  // Endpoint para spec em JSON
  app.get('/api-docs.json', (req, res) => {
    res.setHeader('Content-Type', 'application/json');
    res.send(swaggerSpec);
  });
}
```

### 4.2 Documentar Rotas com JSDoc

```typescript
// src/routes/saft.ts - Adicionar comentários JSDoc

/**
 * @openapi
 * /api/saft/import:
 *   post:
 *     summary: Importar arquivo SAF-T
 *     description: Faz upload e processa um arquivo SAF-T (XML ou ZIP)
 *     tags: [SAF-T]
 *     security:
 *       - bearerAuth: []
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             required:
 *               - file
 *               - companyCode
 *               - periodLabel
 *             properties:
 *               file:
 *                 type: string
 *                 format: binary
 *                 description: Arquivo SAF-T (XML ou ZIP, máx 50MB)
 *               companyCode:
 *                 type: string
 *                 description: Código da empresa
 *                 example: INST
 *               periodLabel:
 *                 type: string
 *                 pattern: ^\d{4}-\d{2}$
 *                 description: Período fiscal (YYYY-MM)
 *                 example: "2024-01"
 *               force:
 *                 type: boolean
 *                 description: Forçar reprocessamento se já existir
 *                 default: false
 *     responses:
 *       200:
 *         description: Import iniciado com sucesso
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                   example: true
 *                 message:
 *                   type: string
 *                   example: Import job created successfully
 *                 data:
 *                   type: object
 *                   properties:
 *                     jobId:
 *                       type: string
 *                       format: uuid
 *       400:
 *         description: Dados inválidos
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 *       401:
 *         description: Não autenticado
 *       403:
 *         description: Sem permissão para esta empresa
 *       413:
 *         description: Arquivo muito grande
 *       429:
 *         description: Limite de uploads excedido
 */
router.post('/import', 
  authMiddleware,
  requireCompanyAccess,
  uploadLimiter,
  upload.single('file'),
  asyncHandler(async (req, res) => {
    // ... código existente
  })
);

/**
 * @openapi
 * /api/saft/import/{jobId}:
 *   get:
 *     summary: Consultar status de import
 *     description: Retorna o status e resultados de um job de importação
 *     tags: [SAF-T]
 *     security:
 *       - bearerAuth: []
 *     parameters:
 *       - in: path
 *         name: jobId
 *         required: true
 *         schema:
 *           type: string
 *           format: uuid
 *         description: ID do job de importação
 *     responses:
 *       200:
 *         description: Status do job
 *         content:
 *           application/json:
 *             schema:
 *               type: object
 *               properties:
 *                 success:
 *                   type: boolean
 *                 data:
 *                   $ref: '#/components/schemas/Job'
 *       404:
 *         description: Job não encontrado
 *         content:
 *           application/json:
 *             schema:
 *               $ref: '#/components/schemas/Error'
 */
router.get('/import/:jobId', 
  authMiddleware,
  asyncHandler(async (req, res) => {
    // ... código existente
  })
);
```

---

## Próximos Passos

1. **Implementar testes** seguindo os exemplos acima
2. **Criar validators** com as regras de negócio
3. **Adicionar autenticação** JWT
4. **Configurar rate limiting**
5. **Documentar API** com Swagger
6. **Testar em ambiente de desenvolvimento**
7. **Deploy gradual em produção**

## Scripts para package.json

```json
{
  "scripts": {
    "test": "vitest",
    "test:ui": "vitest --ui",
    "test:coverage": "vitest --coverage",
    "test:unit": "vitest run tests/unit",
    "test:integration": "vitest run tests/integration",
    "test:e2e": "vitest run tests/e2e",
    "validate": "npm run lint && npm run type-check && npm run test",
    "docs": "open http://localhost:3004/api-docs"
  }
}
```

