import { createClient } from '@supabase/supabase-js';
import type { SupabaseClient } from '@supabase/supabase-js';
import { config } from '../config/environment.js';
import { logger } from '../utils/logger.js';
import { DatabaseError } from '../middleware/error-handler.js';

// Database types
export interface Invoice {
  id?: string;
  company_id: string;
  doc_series: string;
  doc_number: string;
  issue_date: string;
  counterparty_name: string;
  counterparty_vat?: string;
  is_purchase: boolean;
  health_service: boolean;
  export_op: boolean;
  eu_ic_supply: boolean;
  atcud?: string;
  total_amount: number;
  vat_amount: number;
  created_at?: string;
  updated_at?: string;
}

export interface InvoiceLine {
  id?: string;
  invoice_id: string;
  line_number: number;
  description: string;
  quantity: number;
  unit_price: number;
  line_amount: number;
  vat_rate_id: string;
  vat_exemption_code?: string;
  line_vat_amount: number;
  created_at?: string;
}

export interface VATRate {
  id: string;
  code: string;
  rate: number;
  description: string;
}

export interface VATPeriod {
  id?: string;
  company_id: string;
  period_label: string;
  start_date: string;
  end_date: string;
  status: 'open' | 'closed' | 'submitted';
  created_at?: string;
}

export interface VATReturn {
  id?: string;
  company_id: string;
  period_id: string;
  vat_due: number;
  vat_deductible: number;
  net_vat: number;
  created_at?: string;
  updated_at?: string;
}

export interface ImportJob {
  id?: string;
  company_code: string;
  period_label: string;
  filename: string;
  file_hash: string;
  status: 'pending' | 'processing' | 'completed' | 'failed';
  stats?: any;
  error_message?: string;
  created_at?: string;
  completed_at?: string;
}

export class SupabaseService {
  private client: SupabaseClient | null = null;
  private isConfigured: boolean = false;

  constructor() {
    // Only initialize if Supabase credentials are provided
    if (config.SUPABASE_URL && config.SUPABASE_SERVICE_ROLE_KEY) {
      this.client = createClient(config.SUPABASE_URL, config.SUPABASE_SERVICE_ROLE_KEY);
      this.isConfigured = true;
      logger.info('✅ Supabase client initialized');
    } else {
      logger.warn('⚠️ Supabase not configured - running in development mode');
      this.isConfigured = false;
    }
  }

  private checkConfiguration(): void {
    if (!this.isConfigured || !this.client) {
      throw new DatabaseError('Supabase not configured. Please set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY environment variables.');
    }
  }

  // Company operations
  async getCompanyByCode(companyCode: string): Promise<any> {
    this.checkConfiguration();
    
    try {
      const { data, error } = await this.client!
        .from('companies')
        .select('*')
        .eq('code', companyCode)
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      logger.error('Failed to get company', { companyCode, error });
      throw new DatabaseError(`Failed to get company: ${(error as Error).message}`, 'getCompanyByCode');
    }
  }

  // VAT Rates operations
  async getVATRates(): Promise<VATRate[]> {
    this.checkConfiguration();
    
    try {
      const { data, error } = await this.client!
        .from('vat_rates')
        .select('*')
        .order('code');

      if (error) throw error;
      return data || [];
    } catch (error) {
      logger.error('Failed to get VAT rates', { error });
      throw new DatabaseError(`Failed to get VAT rates: ${(error as Error).message}`, 'getVATRates');
    }
  }

  async getVATRateByCode(code: string): Promise<VATRate | null> {
    this.checkConfiguration();
    
    try {
      const { data, error } = await this.client!
        .from('vat_rates')
        .select('*')
        .eq('code', code)
        .single();

      if (error && error.code !== 'PGRST116') throw error; // PGRST116 = no rows returned
      return data;
    } catch (error) {
      logger.error('Failed to get VAT rate by code', { code, error });
      throw new DatabaseError(`Failed to get VAT rate: ${(error as Error).message}`, 'getVATRateByCode');
    }
  }

  // VAT Period operations
  async ensureVATPeriod(companyId: string, periodLabel: string): Promise<VATPeriod> {
    this.checkConfiguration();
    
    try {
      // Check if period already exists
      const { data: existing, error: selectError } = await this.client!
        .from('vat_periods')
        .select('*')
        .eq('company_id', companyId)
        .eq('period_label', periodLabel)
        .single();

      if (existing && !selectError) {
        return existing;
      }

      // Create new period
      const periodParts = periodLabel.split('-');
      if (periodParts.length !== 2) {
        throw new Error(`Invalid period format: ${periodLabel}`);
      }
      
      const year = periodParts[0]!;
      const month = periodParts[1]!;
      
      const startDate = new Date(parseInt(year), parseInt(month) - 1, 1);
      const endDate = new Date(parseInt(year), parseInt(month), 0);

      const newPeriod: Omit<VATPeriod, 'id'> = {
        company_id: companyId,
        period_label: periodLabel,
        start_date: startDate.toISOString().split('T')[0]!,
        end_date: endDate.toISOString().split('T')[0]!,
        status: 'open'
      };

      const { data, error } = await this.client!
        .from('vat_periods')
        .insert(newPeriod)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      logger.error('Failed to ensure VAT period', { companyId, periodLabel, error });
      throw new DatabaseError(`Failed to ensure VAT period: ${(error as Error).message}`, 'ensureVATPeriod');
    }
  }

  // Invoice operations
  async upsertInvoice(invoice: Omit<Invoice, 'id'>): Promise<Invoice> {
    this.checkConfiguration();
    
    try {
      const { data, error } = await this.client!
        .from('invoices')
        .upsert(invoice, {
          onConflict: 'company_id,doc_series,doc_number',
          ignoreDuplicates: false
        })
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      logger.error('Failed to upsert invoice', { invoice, error });
      throw new DatabaseError(`Failed to upsert invoice: ${(error as Error).message}`, 'upsertInvoice');
    }
  }

  async upsertInvoiceLines(invoiceId: string, lines: Omit<InvoiceLine, 'id' | 'invoice_id'>[]): Promise<InvoiceLine[]> {
    this.checkConfiguration();
    
    try {
      // Delete existing lines
      await this.client!
        .from('invoice_lines')
        .delete()
        .eq('invoice_id', invoiceId);

      // Insert new lines
      const { data, error } = await this.client!
        .from('invoice_lines')
        .insert(lines.map(line => ({ ...line, invoice_id: invoiceId })))
        .select();

      if (error) throw error;
      return data || [];
    } catch (error) {
      logger.error('Failed to upsert invoice lines', { invoiceId, lines, error });
      throw new DatabaseError(`Failed to upsert invoice lines: ${(error as Error).message}`, 'upsertInvoiceLines');
    }
  }

  // Fiscal functions
  async recomputeInvoiceVAT(invoiceId: string): Promise<void> {
    this.checkConfiguration();
    
    try {
      const { error } = await this.client!.rpc('recompute_invoice_vat', {
        p_invoice_id: invoiceId
      });

      if (error) throw error;
    } catch (error) {
      logger.error('Failed to recompute invoice VAT', { invoiceId, error });
      throw new DatabaseError(`Failed to recompute invoice VAT: ${(error as Error).message}`, 'recomputeInvoiceVAT');
    }
  }

  async computeVATReturn(companyId: string, periodId: string): Promise<VATReturn> {
    this.checkConfiguration();
    
    try {
      const { data, error } = await this.client!.rpc('compute_vat_return', {
        p_company_id: companyId,
        p_period_id: periodId
      });

      if (error) throw error;
      return data;
    } catch (error) {
      logger.error('Failed to compute VAT return', { companyId, periodId, error });
      throw new DatabaseError(`Failed to compute VAT return: ${(error as Error).message}`, 'computeVATReturn');
    }
  }

  // Import job operations
  async createImportJob(job: Omit<ImportJob, 'id'>): Promise<ImportJob> {
    this.checkConfiguration();
    
    try {
      const { data, error } = await this.client!
        .from('import_jobs')
        .insert(job)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      logger.error('Failed to create import job', { job, error });
      throw new DatabaseError(`Failed to create import job: ${(error as Error).message}`, 'createImportJob');
    }
  }

  async updateImportJob(jobId: string, updates: Partial<ImportJob>): Promise<ImportJob> {
    this.checkConfiguration();
    
    try {
      const { data, error } = await this.client!
        .from('import_jobs')
        .update(updates)
        .eq('id', jobId)
        .select()
        .single();

      if (error) throw error;
      return data;
    } catch (error) {
      logger.error('Failed to update import job', { jobId, updates, error });
      throw new DatabaseError(`Failed to update import job: ${(error as Error).message}`, 'updateImportJob');
    }
  }

  async getImportJob(jobId: string): Promise<ImportJob | null> {
    this.checkConfiguration();
    
    try {
      const { data, error } = await this.client!
        .from('import_jobs')
        .select('*')
        .eq('id', jobId)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      logger.error('Failed to get import job', { jobId, error });
      throw new DatabaseError(`Failed to get import job: ${(error as Error).message}`, 'getImportJob');
    }
  }

  async checkDuplicateImport(companyCode: string, periodLabel: string, fileHash: string): Promise<ImportJob | null> {
    this.checkConfiguration();
    
    try {
      const { data, error } = await this.client!
        .from('import_jobs')
        .select('*')
        .eq('company_code', companyCode)
        .eq('period_label', periodLabel)
        .eq('file_hash', fileHash)
        .eq('status', 'completed')
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      logger.error('Failed to check duplicate import', { companyCode, periodLabel, fileHash, error });
      throw new DatabaseError(`Failed to check duplicate import: ${(error as Error).message}`, 'checkDuplicateImport');
    }
  }

  // Utility methods
  async getVATReturnByPeriod(companyId: string, periodLabel: string): Promise<VATReturn | null> {
    this.checkConfiguration();
    
    try {
      const { data, error } = await this.client!
        .from('vat_returns')
        .select(`
          *,
          vat_periods!inner(period_label)
        `)
        .eq('company_id', companyId)
        .eq('vat_periods.period_label', periodLabel)
        .single();

      if (error && error.code !== 'PGRST116') throw error;
      return data;
    } catch (error) {
      logger.error('Failed to get VAT return by period', { companyId, periodLabel, error });
      throw new DatabaseError(`Failed to get VAT return: ${(error as Error).message}`, 'getVATReturnByPeriod');
    }
  }

  async getCompanyVATSummary(companyId: string, year: number): Promise<any[]> {
    this.checkConfiguration();
    
    try {
      const { data, error } = await this.client!
        .from('vat_returns')
        .select(`
          *,
          vat_periods!inner(period_label, start_date, end_date)
        `)
        .eq('company_id', companyId)
        .gte('vat_periods.start_date', `${year}-01-01`)
        .lte('vat_periods.end_date', `${year}-12-31`)
        .order('vat_periods.start_date');

      if (error) throw error;
      return data || [];
    } catch (error) {
      logger.error('Failed to get company VAT summary', { companyId, year, error });
      throw new DatabaseError(`Failed to get VAT summary: ${(error as Error).message}`, 'getCompanyVATSummary');
    }
  }
}

// Singleton instance
export const supabaseService = new SupabaseService();