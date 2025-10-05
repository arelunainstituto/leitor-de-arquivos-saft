import { createReadStream } from 'fs';
import { createHash } from 'crypto';
import * as sax from 'sax';
import JSZip from 'jszip';
import { z } from 'zod';
import { logger, logSAFTImport } from '../utils/logger.js';
import { COMPANY_MAPPINGS, VAT_RATE_MAPPINGS, HEALTH_EXEMPTION_CODES } from '../config/environment.js';
import { ParseError, ValidationError, FileError } from '../middleware/error-handler.js';

// SAF-T Schema Definitions
export const SAFTHeaderSchema = z.object({
  AuditFileVersion: z.string(),
  CompanyID: z.string(),
  TaxRegistrationNumber: z.string(),
  TaxAccountingBasis: z.string(),
  CompanyName: z.string(),
  BusinessName: z.string().optional(),
  CompanyAddress: z.object({
    AddressDetail: z.string(),
    City: z.string(),
    PostalCode: z.string(),
    Country: z.string()
  }),
  FiscalYear: z.string(),
  StartDate: z.string(),
  EndDate: z.string(),
  CurrencyCode: z.string(),
  DateCreated: z.string(),
  TaxEntity: z.string(),
  ProductCompanyTaxID: z.string(),
  SoftwareCertificateNumber: z.string(),
  ProductID: z.string(),
  ProductVersion: z.string()
});

export const SAFTCustomerSchema = z.object({
  CustomerID: z.string(),
  AccountID: z.string(),
  CustomerTaxID: z.string(),
  CompanyName: z.string(),
  Contact: z.string().optional(),
  BillingAddress: z.object({
    AddressDetail: z.string(),
    City: z.string(),
    PostalCode: z.string(),
    Country: z.string()
  }),
  SelfBillingIndicator: z.number()
});

export const SAFTInvoiceLineSchema = z.object({
  LineNumber: z.number(),
  ProductCode: z.string().optional(),
  ProductDescription: z.string(),
  Quantity: z.number(),
  UnitOfMeasure: z.string(),
  UnitPrice: z.number(),
  TaxPointDate: z.string(),
  Description: z.string(),
  DebitAmount: z.number().optional(),
  CreditAmount: z.number().optional(),
  Tax: z.object({
    TaxType: z.string(),
    TaxCountryRegion: z.string(),
    TaxCode: z.string(),
    TaxPercentage: z.number().optional(),
    TaxAmount: z.number().optional()
  }),
  TaxExemptionReason: z.string().optional(),
  TaxExemptionCode: z.string().optional(),
  SettlementAmount: z.number().optional()
});

export const SAFTInvoiceSchema = z.object({
  InvoiceNo: z.string(),
  ATCUD: z.string().optional(),
  DocumentStatus: z.object({
    InvoiceStatus: z.string(),
    InvoiceStatusDate: z.string(),
    SourceID: z.string(),
    SourceBilling: z.string()
  }),
  Hash: z.string(),
  HashControl: z.string(),
  Period: z.number().optional(),
  InvoiceDate: z.string(),
  InvoiceType: z.string(),
  SpecialRegimes: z.object({
    SelfBillingIndicator: z.number().optional(),
    CashVATSchemeIndicator: z.number().optional(),
    ThirdPartiesBillingIndicator: z.number().optional()
  }).optional(),
  SourceID: z.string(),
  SystemEntryDate: z.string(),
  TransactionID: z.string().optional(),
  CustomerID: z.string(),
  Line: z.array(SAFTInvoiceLineSchema),
  DocumentTotals: z.object({
    TaxPayable: z.number(),
    NetTotal: z.number(),
    GrossTotal: z.number(),
    Currency: z.object({
      CurrencyCode: z.string(),
      CurrencyAmount: z.number(),
      ExchangeRate: z.number()
    }).optional()
  })
});

export type SAFTHeader = z.infer<typeof SAFTHeaderSchema>;
export type SAFTCustomer = z.infer<typeof SAFTCustomerSchema>;
export type SAFTInvoice = z.infer<typeof SAFTInvoiceSchema>;
export type SAFTInvoiceLine = z.infer<typeof SAFTInvoiceLineSchema>;

export interface SAFTParseResult {
  header: SAFTHeader;
  customers: SAFTCustomer[];
  invoices: SAFTInvoice[];
  stats: {
    totalInvoices: number;
    totalLines: number;
    totalVATAmount: number;
    processingTime: number;
    fileSize: number;
    fileHash: string;
  };
  warnings: string[];
  errors: string[];
}

export interface SAFTParserOptions {
  validateStructure: boolean;
  extractCustomers: boolean;
  extractInvoices: boolean;
  maxMemoryUsage: number; // MB
  companyCode: string;
  periodLabel: string;
}

export class SAFTParser {
  private options: SAFTParserOptions;
  private currentElement: string = '';
  private elementStack: string[] = [];
  private currentObject: any = {};
  private result: Partial<SAFTParseResult> = {
    customers: [],
    invoices: [],
    warnings: [],
    errors: []
  };
  private stats = {
    totalInvoices: 0,
    totalLines: 0,
    totalVATAmount: 0,
    processingTime: 0,
    fileSize: 0,
    fileHash: ''
  };

  constructor(options: Partial<SAFTParserOptions> = {}) {
    this.options = {
      validateStructure: true,
      extractCustomers: true,
      extractInvoices: true,
      maxMemoryUsage: 512,
      companyCode: '',
      periodLabel: '',
      ...options
    };
  }

  async parseFile(filePath: string): Promise<SAFTParseResult> {
    const startTime = Date.now();
    
    try {
      logSAFTImport.start(filePath, this.options.companyCode, this.options.periodLabel);
      
      // Calculate file hash and size
      const fileBuffer = await this.readFile(filePath);
      this.stats.fileSize = fileBuffer.length;
      this.stats.fileHash = createHash('sha256').update(fileBuffer).digest('hex');
      
      // Extract XML content (handle ZIP files)
      const xmlContent = await this.extractXMLContent(fileBuffer, filePath);
      
      // Parse XML using SAX
      await this.parseXMLContent(xmlContent, filePath);
      
      // Validate results
      this.validateParseResults();
      
      this.stats.processingTime = Date.now() - startTime;
      
      logSAFTImport.success(filePath, this.stats);
      
      return {
        header: this.result.header!,
        customers: this.result.customers!,
        invoices: this.result.invoices!,
        stats: this.stats,
        warnings: this.result.warnings!,
        errors: this.result.errors!
      };
      
    } catch (error) {
      logSAFTImport.error(filePath, error as Error);
      throw error;
    }
  }

  private async readFile(filePath: string): Promise<Buffer> {
    return new Promise((resolve, reject) => {
      const chunks: Buffer[] = [];
      const stream = createReadStream(filePath);
      
      stream.on('data', (chunk: string | Buffer) => {
        const bufferChunk = Buffer.isBuffer(chunk) ? chunk : Buffer.from(chunk);
        chunks.push(bufferChunk);
      });
      stream.on('end', () => resolve(Buffer.concat(chunks)));
      stream.on('error', reject);
    });
  }

  private async extractXMLContent(buffer: Buffer, filename: string): Promise<string> {
    // Check if it's a ZIP file
    if (filename.toLowerCase().endsWith('.zip')) {
      try {
        const zip = new JSZip();
        const zipContent = await zip.loadAsync(buffer);
        
        // Find XML files
        const xmlFiles = Object.keys(zipContent.files).filter(name => 
          name.toLowerCase().endsWith('.xml') && !zipContent.files[name]?.dir
        );
        
        if (xmlFiles.length === 0) {
          throw new FileError('No XML file found in ZIP archive', filename);
        }
        
        if (xmlFiles.length > 1) {
          throw new FileError('ZIP archive must contain exactly one XML file', filename);
        }
        
        const xmlFileName = xmlFiles[0];
        if (!xmlFileName) {
          throw new FileError('Failed to get XML file name from ZIP', filename);
        }
        
        const xmlFile = zipContent.files[xmlFileName];
        if (!xmlFile) {
          throw new FileError('Failed to access XML file in ZIP', filename);
        }
        
        return await xmlFile.async('text');
        
      } catch (error) {
        throw new FileError(`Failed to extract ZIP file: ${(error as Error).message}`, filename);
      }
    }
    
    // Return as text for XML files
    return buffer.toString('utf-8');
  }

  private async parseXMLContent(xmlContent: string, filename: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const parser = sax.createStream(true, {
        trim: true,
        normalize: true,
        lowercase: false,
        xmlns: false,
        position: true
      });

      parser.on('opentag', (node) => {
        this.elementStack.push(node.name);
        this.currentElement = node.name;
        
        // Initialize object for complex elements
        if (['Header', 'Customer', 'Invoice', 'Line'].includes(node.name)) {
          this.currentObject = {};
        }
      });

      parser.on('text', (text) => {
        if (text.trim()) {
          this.handleTextContent(text.trim());
        }
      });

      parser.on('closetag', (tagName) => {
        this.handleCloseTag(tagName);
        this.elementStack.pop();
        this.currentElement = this.elementStack[this.elementStack.length - 1] || '';
      });

      parser.on('error', (error) => {
        const parseError = new ParseError(
          `XML parsing error: ${error.message}`,
          (parser as any).line,
          (parser as any).column
        );
        reject(parseError);
      });

      parser.on('end', () => {
        resolve();
      });

      // Write XML content to parser
      parser.write(xmlContent);
      parser.end();
    });
  }

  private handleTextContent(text: string): void {
    const path = this.elementStack.join('.');
    
    // Store text content based on current path
    if (this.currentObject && typeof this.currentObject === 'object') {
      this.setNestedProperty(this.currentObject, this.currentElement, text);
    }
  }

  private handleCloseTag(tagName: string): void {
    switch (tagName) {
      case 'Header':
        this.processHeader();
        break;
      case 'Customer':
        this.processCustomer();
        break;
      case 'Invoice':
        this.processInvoice();
        break;
    }
  }

  private processHeader(): void {
    try {
      const header = SAFTHeaderSchema.parse(this.currentObject);
      this.result.header = header;
      
      // Validate header against company and period
      this.validateHeader(header);
      
    } catch (error) {
      if (error instanceof z.ZodError) {
        throw new ValidationError('Invalid SAF-T header structure', error.errors);
      }
      throw error;
    }
  }

  private processCustomer(): void {
    if (!this.options.extractCustomers) return;
    
    try {
      const customer = SAFTCustomerSchema.parse(this.currentObject);
      this.result.customers!.push(customer);
    } catch (error) {
      this.result.warnings!.push(`Invalid customer data: ${(error as Error).message}`);
    }
  }

  private processInvoice(): void {
    if (!this.options.extractInvoices) return;
    
    try {
      const invoice = SAFTInvoiceSchema.parse(this.currentObject);
      this.result.invoices!.push(invoice);
      
      // Update statistics
      this.stats.totalInvoices++;
      this.stats.totalLines += invoice.Line.length;
      this.stats.totalVATAmount += invoice.DocumentTotals.TaxPayable;
      
    } catch (error) {
      this.result.warnings!.push(`Invalid invoice data: ${(error as Error).message}`);
    }
  }

  private validateHeader(header: SAFTHeader): void {
    // Validate SAF-T version
    if (!header.AuditFileVersion.startsWith('1.04_01')) {
      throw new ValidationError(`Unsupported SAF-T version: ${header.AuditFileVersion}. Expected: 1.04_01`);
    }
    
    // Validate company VAT number
    const companyMapping = Object.values(COMPANY_MAPPINGS).find(c => c.code === this.options.companyCode);
    if (!companyMapping) {
      throw new ValidationError(`Invalid company code: ${this.options.companyCode}`);
    }
    
    if (header.TaxRegistrationNumber !== companyMapping.vat_number) {
      throw new ValidationError(
        `VAT number mismatch. SAF-T: ${header.TaxRegistrationNumber}, Expected: ${companyMapping.vat_number}`
      );
    }
    
    // Validate period
    const periodParts = this.options.periodLabel.split('-');
    if (periodParts.length !== 2) {
      throw new ValidationError(`Invalid period format: ${this.options.periodLabel}`);
    }
    
    const year = periodParts[0];
    const month = periodParts[1];
    
    if (!year || !month) {
      throw new ValidationError(`Invalid period format: ${this.options.periodLabel}`);
    }
    
    const startDate = new Date(header.StartDate);
    const endDate = new Date(header.EndDate);
    
    if (startDate.getFullYear() !== parseInt(year) || 
        startDate.getMonth() !== parseInt(month) - 1) {
      throw new ValidationError(
        `Period mismatch. SAF-T period: ${header.StartDate} to ${header.EndDate}, Expected: ${this.options.periodLabel}`
      );
    }
  }

  private validateParseResults(): void {
    if (!this.result.header) {
      throw new ParseError('SAF-T header not found or invalid');
    }
    
    if (this.options.extractInvoices && (!this.result.invoices || this.result.invoices.length === 0)) {
      this.result.warnings!.push('No invoices found in SAF-T file');
    }
    
    if (this.options.extractCustomers && (!this.result.customers || this.result.customers.length === 0)) {
      this.result.warnings!.push('No customers found in SAF-T file');
    }
  }

  private setNestedProperty(obj: any, key: string, value: string): void {
    // Convert numeric strings to numbers
    const numericValue = parseFloat(value);
    const finalValue = !isNaN(numericValue) && isFinite(numericValue) ? numericValue : value;
    
    obj[key] = finalValue;
  }

  // Utility methods for invoice processing
  static extractSeriesAndNumber(invoiceNo: string): { series: string; number: string } {
    const patterns = [
      /^([A-Z\s]+)\s*[\/\s]\s*(\d+)$/,
      /^([A-Z]+)\s+(\d+)$/,
      /^(\w+)\s*[\/\-]\s*(\d+)$/
    ];
    
    for (const pattern of patterns) {
      const match = invoiceNo.match(pattern);
      if (match && match[1] && match[2]) {
        return {
          series: match[1].trim(),
          number: match[2]
        };
      }
    }
    
    // Fallback
    return {
      series: invoiceNo,
      number: '1'
    };
  }

  static mapVATRate(taxCode: string): string {
    return VAT_RATE_MAPPINGS[taxCode as keyof typeof VAT_RATE_MAPPINGS] || 'UNKNOWN';
  }

  static isHealthService(taxCode: string, exemptionCode?: string): boolean {
    return taxCode === 'ISE' && 
           exemptionCode !== undefined && 
           HEALTH_EXEMPTION_CODES.includes(exemptionCode as typeof HEALTH_EXEMPTION_CODES[number]);
  }
}