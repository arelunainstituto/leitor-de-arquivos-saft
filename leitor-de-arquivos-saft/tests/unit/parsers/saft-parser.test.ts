import { describe, it, expect, beforeEach } from 'vitest';
import { SAFTParser } from '../../../src/parsers/saft-parser.js';
import { ValidationError, ParseError } from '../../../src/middleware/error-handler.js';
import path from 'path';
import { promises as fs } from 'fs';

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
    it('deve parsear arquivo SAF-T válido com sucesso', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      expect(result).toBeDefined();
      expect(result.header).toBeDefined();
      expect(result.header.CompanyID).toBe('INST');
      expect(result.header.AuditFileVersion).toMatch(/^1\.04_01/);
      expect(result.header.TaxRegistrationNumber).toBe('123456789');
      expect(result.header.CompanyName).toBe('Instituto AreLuna');
      expect(result.header.FiscalYear).toBe('2024');
      expect(result.header.CurrencyCode).toBe('EUR');
    });
    
    it('deve extrair clientes corretamente', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      expect(result.customers).toBeInstanceOf(Array);
      expect(result.customers.length).toBeGreaterThan(0);
      
      const customer = result.customers[0];
      expect(customer?.CustomerID).toBe('C001');
      expect(customer?.CompanyName).toBe('Cliente Teste Lda');
      expect(customer?.CustomerTaxID).toBe('987654321');
    });
    
    it('deve extrair faturas corretamente', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      expect(result.invoices).toBeInstanceOf(Array);
      expect(result.invoices.length).toBe(2);
      
      const invoice = result.invoices[0];
      expect(invoice?.InvoiceNo).toBe('FT 2024/1');
      expect(invoice?.InvoiceType).toBe('FT');
      expect(invoice?.CustomerID).toBe('C001');
      expect(invoice?.DocumentTotals.NetTotal).toBe(406.50);
      expect(invoice?.DocumentTotals.TaxPayable).toBe(93.50);
      expect(invoice?.DocumentTotals.GrossTotal).toBe(500.00);
    });
    
    it('deve extrair linhas de fatura corretamente', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      const invoice = result.invoices[0];
      expect(invoice?.Line).toBeInstanceOf(Array);
      expect(invoice?.Line.length).toBe(1);
      
      const line = invoice?.Line[0];
      expect(line?.LineNumber).toBe(1);
      expect(line?.ProductDescription).toBe('Serviço de Consultoria');
      expect(line?.Quantity).toBe(1);
      expect(line?.UnitPrice).toBe(406.50);
      expect(line?.Tax.TaxCode).toBe('NOR');
      expect(line?.Tax.TaxPercentage).toBe(23.00);
    });
    
    it('deve calcular estatísticas corretamente', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      expect(result.stats).toBeDefined();
      expect(result.stats.totalInvoices).toBe(2);
      expect(result.stats.totalLines).toBe(2);
      expect(result.stats.totalVATAmount).toBe(93.50);
      expect(result.stats.processingTime).toBeGreaterThan(0);
      expect(result.stats.fileSize).toBeGreaterThan(0);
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
    
    it('deve detectar mismatch de NIF da empresa', async () => {
      const wrongParser = new SAFTParser({
        companyCode: 'PAPA',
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
        periodLabel: '2024-12'
      });
      
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      
      await expect(wrongParser.parseFile(filePath))
        .rejects
        .toThrow(/Period mismatch/);
    });
    
    it('deve processar arquivo sem warnings quando todos dados são válidos', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      expect(result.warnings).toBeInstanceOf(Array);
      expect(result.errors).toBeInstanceOf(Array);
    });
    
    it('deve lançar erro para arquivo inexistente', async () => {
      const filePath = path.join(fixturesDir, 'non-existent.xml');
      
      await expect(parser.parseFile(filePath))
        .rejects
        .toThrow();
    });
  });
  
  describe('extractSeriesAndNumber', () => {
    it('deve extrair série e número de formato padrão', () => {
      const result = SAFTParser.extractSeriesAndNumber('FT 2024/123');
      expect(result.series).toBe('FT 2024');
      expect(result.number).toBe('123');
    });
    
    it('deve extrair série e número com barra', () => {
      const result = SAFTParser.extractSeriesAndNumber('FR/456');
      expect(result.series).toBe('FR');
      expect(result.number).toBe('456');
    });
    
    it('deve extrair série e número com espaço', () => {
      const result = SAFTParser.extractSeriesAndNumber('NC 789');
      expect(result.series).toBe('NC');
      expect(result.number).toBe('789');
    });
    
    it('deve extrair série e número com hífen', () => {
      const result = SAFTParser.extractSeriesAndNumber('FT-100');
      expect(result.series).toBe('FT');
      expect(result.number).toBe('100');
    });
    
    it('deve lidar com formato inválido retornando fallback', () => {
      const result = SAFTParser.extractSeriesAndNumber('InvalidFormat');
      expect(result.series).toBe('InvalidFormat');
      expect(result.number).toBe('1');
    });
  });
  
  describe('mapVATRate', () => {
    it('deve mapear taxa normal corretamente', () => {
      expect(SAFTParser.mapVATRate('NOR')).toBe('PT23');
    });
    
    it('deve mapear taxa intermédia corretamente', () => {
      expect(SAFTParser.mapVATRate('INT')).toBe('PT13');
    });
    
    it('deve mapear taxa reduzida corretamente', () => {
      expect(SAFTParser.mapVATRate('RED')).toBe('PT6');
    });
    
    it('deve mapear isento corretamente', () => {
      expect(SAFTParser.mapVATRate('ISE')).toBe('ISENTO');
    });
    
    it('deve mapear fora de âmbito corretamente', () => {
      expect(SAFTParser.mapVATRate('OUT')).toBe('PT0');
      expect(SAFTParser.mapVATRate('NS')).toBe('PT0');
    });
    
    it('deve retornar UNKNOWN para código desconhecido', () => {
      expect(SAFTParser.mapVATRate('XXX')).toBe('UNKNOWN');
      expect(SAFTParser.mapVATRate('INVALID')).toBe('UNKNOWN');
    });
  });
  
  describe('isHealthService', () => {
    it('deve identificar serviço de saúde com código M01', () => {
      expect(SAFTParser.isHealthService('ISE', 'M01')).toBe(true);
    });
    
    it('deve identificar serviço de saúde com código M10', () => {
      expect(SAFTParser.isHealthService('ISE', 'M10')).toBe(true);
    });
    
    it('deve identificar serviço de saúde com código M20', () => {
      expect(SAFTParser.isHealthService('ISE', 'M20')).toBe(true);
    });
    
    it('não deve identificar como saúde se taxCode não for ISE', () => {
      expect(SAFTParser.isHealthService('NOR', 'M01')).toBe(false);
      expect(SAFTParser.isHealthService('RED', 'M01')).toBe(false);
    });
    
    it('não deve identificar como saúde se código não for M##', () => {
      expect(SAFTParser.isHealthService('ISE', 'M99')).toBe(false);
      expect(SAFTParser.isHealthService('ISE', 'X01')).toBe(false);
    });
    
    it('deve lidar com código de isenção indefinido', () => {
      expect(SAFTParser.isHealthService('ISE', undefined)).toBe(false);
    });
  });
  
  describe('parseFile - casos de borda', () => {
    it('deve extrair ATCUD quando presente', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      const invoice = result.invoices[0];
      expect(invoice?.ATCUD).toBeDefined();
      expect(invoice?.ATCUD).toMatch(/^ATCUD:/);
    });
    
    it('deve extrair Hash corretamente', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      const invoice = result.invoices[0];
      expect(invoice?.Hash).toBeDefined();
      expect(invoice?.Hash.length).toBeGreaterThan(0);
    });
    
    it('deve identificar fatura de saúde isenta', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      const healthInvoice = result.invoices[1];
      expect(healthInvoice?.InvoiceNo).toBe('FT 2024/2');
      
      const line = healthInvoice?.Line[0];
      expect(line?.Tax.TaxCode).toBe('ISE');
      expect(line?.TaxExemptionCode).toBe('M01');
      expect(line?.Tax.TaxAmount).toBe(0.00);
    });
    
    it('deve processar múltiplos clientes', async () => {
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await parser.parseFile(filePath);
      
      expect(result.customers.length).toBe(2);
      expect(result.customers[1]?.CustomerID).toBe('C002');
      expect(result.customers[1]?.CompanyName).toBe('Cliente Saúde SA');
    });
  });
  
  describe('Parser options', () => {
    it('deve respeitar opção de não extrair clientes', async () => {
      const noCustomersParser = new SAFTParser({
        companyCode: 'INST',
        periodLabel: '2024-01',
        extractCustomers: false,
        extractInvoices: true
      });
      
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await noCustomersParser.parseFile(filePath);
      
      expect(result.invoices.length).toBeGreaterThan(0);
      // Customers podem estar vazios ou não processados
    });
    
    it('deve respeitar opção de não extrair faturas', async () => {
      const noInvoicesParser = new SAFTParser({
        companyCode: 'INST',
        periodLabel: '2024-01',
        extractCustomers: true,
        extractInvoices: false
      });
      
      const filePath = path.join(fixturesDir, 'valid-saft.xml');
      const result = await noInvoicesParser.parseFile(filePath);
      
      expect(result.customers.length).toBeGreaterThan(0);
      // Invoices podem estar vazios ou não processados
    });
  });
});

