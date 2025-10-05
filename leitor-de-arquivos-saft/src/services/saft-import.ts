import { createHash } from 'crypto';
import { promises as fs } from 'fs';
import { v4 as uuidv4 } from 'uuid';
import { logger, logSAFTImport } from '../utils/logger.js';
import { supabaseService, type Invoice } from './supabase.js';
import { SAFTParser } from '../parsers/saft-parser.js';
import { COMPANY_MAPPINGS, VAT_RATE_MAPPINGS } from '../config/environment.js';
import { ValidationError, FileError, DatabaseError } from '../middleware/error-handler.js';

export interface ImportOptions {
  filePath: string;
  filename: string;
  companyCode: string;
  periodLabel: string;
  force?: boolean;
}

export interface ImportStats {
  totalInvoices: number;
  totalLines: number;
  totalVATAmount: number;
  processingTime: number;
  fileSize: number;
  fileHash: string;
  errors: number;
  warnings: number;
}

export class SAFTImportService {
  
  async startImport(options: ImportOptions): Promise<string> {
    const jobId = uuidv4();
    
    try {
      // Calculate file hash for idempotency
      const fileBuffer = await fs.readFile(options.filePath);
      const fileHash = createHash('sha256').update(fileBuffer).digest('hex');
      
      // Check for duplicate imports (unless force is true)
      if (!options.force) {
        const existingJob = await supabaseService.checkDuplicateImport(
          options.companyCode,
          options.periodLabel,
          fileHash
        );
        
        if (existingJob) {
          throw new ValidationError(
            `File already imported for ${options.companyCode} - ${options.periodLabel}. Use force=true to reprocess.`
          );
        }
      }
      
      // Create import job record
      const job = await supabaseService.createImportJob({
        company_code: options.companyCode,
        period_label: options.periodLabel,
        filename: options.filename,
        file_hash: fileHash,
        status: 'pending'
      });
      
      // Start async processing
      this.processImportAsync(job.id!, options).catch(error => {
        logger.error('Async import processing failed', { jobId: job.id, error });
      });
      
      return job.id!;
      
    } catch (error) {
      logger.error('Failed to start import', { options, error });
      throw error;
    }
  }
  
  private async processImportAsync(jobId: string, options: ImportOptions): Promise<void> {
    const startTime = Date.now();
    
    try {
      // Update job status to processing
      await supabaseService.updateImportJob(jobId, {
        status: 'processing'
      });
      
      logSAFTImport.start(options.filename, options.companyCode, options.periodLabel);
      
      // Get company information
      const company = await supabaseService.getCompanyByCode(options.companyCode);
      if (!company) {
        throw new ValidationError(`Company not found: ${options.companyCode}`);
      }
      
      // Parse SAF-T file
      logSAFTImport.progress(options.filename, 'parsing');
      const parser = new SAFTParser({
        companyCode: options.companyCode,
        periodLabel: options.periodLabel,
        validateStructure: true,
        extractCustomers: true,
        extractInvoices: true
      });
      
      const parseResult = await parser.parseFile(options.filePath);
      
      // Process invoices and lines
      logSAFTImport.progress(options.filename, 'processing_invoices');
      const processedStats = await this.processInvoices(
        company.id,
        parseResult.invoices,
        options.periodLabel
      );
      
      // Ensure VAT period exists
      logSAFTImport.progress(options.filename, 'ensuring_vat_period');
      const vatPeriod = await supabaseService.ensureVATPeriod(
        company.id,
        options.periodLabel
      );
      
      // Compute VAT return for the period
      logSAFTImport.progress(options.filename, 'computing_vat_return');
      await supabaseService.computeVATReturn(company.id, vatPeriod.id!);
      
      // Prepare final stats
      const finalStats: ImportStats = {
        totalInvoices: parseResult.stats.totalInvoices,
        totalLines: parseResult.stats.totalLines,
        totalVATAmount: parseResult.stats.totalVATAmount,
        processingTime: Date.now() - startTime,
        fileSize: parseResult.stats.fileSize,
        fileHash: parseResult.stats.fileHash,
        errors: parseResult.errors.length,
        warnings: parseResult.warnings.length + processedStats.warnings
      };
      
      // Update job as completed
      await supabaseService.updateImportJob(jobId, {
        status: 'completed',
        stats: finalStats,
        completed_at: new Date().toISOString()
      });
      
      logSAFTImport.success(options.filename, finalStats);
      
      // Clean up uploaded file
      await fs.unlink(options.filePath).catch(() => {
        logger.warn('Failed to clean up uploaded file', { filePath: options.filePath });
      });
      
    } catch (error) {
      logger.error('Import processing failed', { jobId, options, error });
      
      // Update job as failed
      await supabaseService.updateImportJob(jobId, {
        status: 'failed',
        error_message: (error as Error).message,
        completed_at: new Date().toISOString()
      });
      
      logSAFTImport.error(options.filename, error as Error, 'processing');
    }
  }
  
  private async processInvoices(
    companyId: string,
    invoices: any[],
    periodLabel: string
  ): Promise<{ processed: number; warnings: number }> {
    let processed = 0;
    let warnings = 0;
    
    // Get VAT rates mapping
    const vatRates = await supabaseService.getVATRates();
    const vatRateMap = new Map(vatRates.map(rate => [rate.code, rate.id]));
    
    for (const saftInvoice of invoices) {
      try {
        // Extract series and number from InvoiceNo
        const { series, number } = SAFTParser.extractSeriesAndNumber(saftInvoice.InvoiceNo);
        
        // Determine if it's a health service
        const isHealthService = this.isHealthServiceInvoice(saftInvoice, companyId);
        
        // Create invoice record
        const customerVAT = this.extractCustomerVAT(saftInvoice);
        const invoiceData: Omit<Invoice, 'id'> = {
          company_id: companyId,
          doc_series: series,
          doc_number: number,
          issue_date: saftInvoice.InvoiceDate,
          counterparty_name: saftInvoice.CustomerID, // This should be resolved from customers
          is_purchase: false, // SAF-T sales invoices
          health_service: isHealthService,
          export_op: this.isExportOperation(saftInvoice),
          eu_ic_supply: this.isEUIntraCommunitySupply(saftInvoice),
          total_amount: saftInvoice.DocumentTotals.NetTotal,
          vat_amount: saftInvoice.DocumentTotals.TaxPayable,
          ...(customerVAT && { counterparty_vat: customerVAT }),
          ...(saftInvoice.ATCUD && { atcud: saftInvoice.ATCUD })
        };

        const invoice = await supabaseService.upsertInvoice(invoiceData);
        
        // Process invoice lines
        const invoiceLines = saftInvoice.Line.map((line: any, index: number) => {
          const vatRateCode = SAFTParser.mapVATRate(line.Tax.TaxCode);
          const vatRateId = vatRateMap.get(vatRateCode);
          
          if (!vatRateId) {
            warnings++;
            logger.warn('Unknown VAT rate code', { 
              invoiceNo: saftInvoice.InvoiceNo,
              taxCode: line.Tax.TaxCode,
              mappedCode: vatRateCode
            });
          }
          
          return {
            line_number: line.LineNumber || index + 1,
            description: line.ProductDescription || line.Description,
            quantity: line.Quantity || 1,
            unit_price: line.UnitPrice || 0,
            line_amount: line.DebitAmount || line.CreditAmount || 0,
            vat_rate_id: vatRateId || vatRateMap.get('PT0')!, // Fallback to 0%
            vat_exemption_code: line.TaxExemptionCode,
            line_vat_amount: line.Tax.TaxAmount || 0
          };
        });
        
        // Insert invoice lines
        await supabaseService.upsertInvoiceLines(invoice.id!, invoiceLines);
        
        // Recompute invoice VAT
        await supabaseService.recomputeInvoiceVAT(invoice.id!);
        
        processed++;
        
      } catch (error) {
        warnings++;
        logger.warn('Failed to process invoice', {
          invoiceNo: saftInvoice.InvoiceNo,
          error: (error as Error).message
        });
      }
    }
    
    return { processed, warnings };
  }
  
  private isHealthServiceInvoice(invoice: any, companyId: string): boolean {
    // Check if company is a health provider
    const company = Object.values(COMPANY_MAPPINGS).find(c => c.code === companyId);
    if (!company?.health_provider) {
      return false;
    }
    
    // Check for health service exemption codes in lines
    return invoice.Line.some((line: any) => 
      SAFTParser.isHealthService(line.Tax.TaxCode, line.TaxExemptionCode)
    );
  }
  
  private extractCustomerVAT(invoice: any): string | undefined {
    // This would need to be resolved from the customers section
    // For now, return undefined
    return undefined;
  }
  
  private isExportOperation(invoice: any): boolean {
    // Check if any line has export-related tax codes
    return invoice.Line.some((line: any) => 
      line.Tax.TaxCode === 'OUT' && line.Tax.TaxCountryRegion !== 'PT'
    );
  }
  
  private isEUIntraCommunitySupply(invoice: any): boolean {
    // Check if any line has EU intra-community supply codes
    return invoice.Line.some((line: any) => 
      line.Tax.TaxCode === 'OUT' && 
      line.Tax.TaxCountryRegion !== 'PT' &&
      this.isEUCountry(line.Tax.TaxCountryRegion)
    );
  }
  
  private isEUCountry(countryCode: string): boolean {
    const euCountries = [
      'AT', 'BE', 'BG', 'HR', 'CY', 'CZ', 'DK', 'EE', 'FI', 'FR',
      'DE', 'GR', 'HU', 'IE', 'IT', 'LV', 'LT', 'LU', 'MT', 'NL',
      'PL', 'PT', 'RO', 'SK', 'SI', 'ES', 'SE'
    ];
    
    return euCountries.includes(countryCode);
  }
}