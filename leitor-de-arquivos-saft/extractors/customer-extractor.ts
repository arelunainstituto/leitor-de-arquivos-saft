import type { SAFTCustomer, SAFTInvoice } from '../src/parsers/saft-parser.js';
import { logger } from '../src/utils/logger.js';

export interface CustomerSummary {
  customer: SAFTCustomer;
  invoiceCount: number;
  totalSales: number;
  totalVAT: number;
  totalGross: number;
  firstInvoiceDate: string;
  lastInvoiceDate: string;
  averageInvoiceValue: number;
}

export interface CustomerAnalysis {
  period: string;
  company: string;
  customers: Map<string, CustomerSummary>;
  topCustomers: CustomerSummary[];
  stats: {
    totalCustomers: number;
    totalSales: number;
    totalVAT: number;
    averageSalesPerCustomer: number;
  };
}

export class CustomerExtractor {
  /**
   * Extrai informações de clientes e seu relacionamento com vendas
   */
  extract(
    customers: SAFTCustomer[],
    invoices: SAFTInvoice[],
    period: string,
    company: string
  ): CustomerAnalysis {
    logger.info('Extracting customer analysis', {
      customerCount: customers.length,
      invoiceCount: invoices.length,
      period,
      company
    });
    
    const customerMap = new Map<string, SAFTCustomer>();
    customers.forEach(c => customerMap.set(c.CustomerID, c));
    
    const summaries = new Map<string, CustomerSummary>();
    
    // Inicializar summaries para todos os clientes
    customers.forEach(customer => {
      summaries.set(customer.CustomerID, {
        customer,
        invoiceCount: 0,
        totalSales: 0,
        totalVAT: 0,
        totalGross: 0,
        firstInvoiceDate: '',
        lastInvoiceDate: '',
        averageInvoiceValue: 0
      });
    });
    
    // Processar faturas
    invoices.forEach(invoice => {
      const customerId = invoice.CustomerID;
      const customer = customerMap.get(customerId);
      
      if (!customer) {
        logger.warn('Customer not found for invoice', {
          customerId,
          invoiceNo: invoice.InvoiceNo
        });
        return;
      }
      
      let summary = summaries.get(customerId);
      if (!summary) {
        summary = {
          customer,
          invoiceCount: 0,
          totalSales: 0,
          totalVAT: 0,
          totalGross: 0,
          firstInvoiceDate: invoice.InvoiceDate,
          lastInvoiceDate: invoice.InvoiceDate,
          averageInvoiceValue: 0
        };
        summaries.set(customerId, summary);
      }
      
      // Acumular valores
      summary.invoiceCount++;
      summary.totalSales += invoice.DocumentTotals.NetTotal;
      summary.totalVAT += invoice.DocumentTotals.TaxPayable;
      summary.totalGross += invoice.DocumentTotals.GrossTotal;
      
      // Atualizar datas
      if (!summary.firstInvoiceDate || invoice.InvoiceDate < summary.firstInvoiceDate) {
        summary.firstInvoiceDate = invoice.InvoiceDate;
      }
      if (!summary.lastInvoiceDate || invoice.InvoiceDate > summary.lastInvoiceDate) {
        summary.lastInvoiceDate = invoice.InvoiceDate;
      }
    });
    
    // Calcular médias e ordenar top customers
    let totalSales = 0;
    let totalVAT = 0;
    
    summaries.forEach(summary => {
      if (summary.invoiceCount > 0) {
        summary.averageInvoiceValue = summary.totalGross / summary.invoiceCount;
      }
      totalSales += summary.totalSales;
      totalVAT += summary.totalVAT;
    });
    
    const topCustomers = Array.from(summaries.values())
      .filter(s => s.invoiceCount > 0)
      .sort((a, b) => b.totalGross - a.totalGross)
      .slice(0, 10);
    
    const analysis: CustomerAnalysis = {
      period,
      company,
      customers: summaries,
      topCustomers,
      stats: {
        totalCustomers: summaries.size,
        totalSales,
        totalVAT,
        averageSalesPerCustomer: summaries.size > 0 ? totalSales / summaries.size : 0
      }
    };
    
    logger.info('Customer extraction completed', {
      period,
      company,
      totalCustomers: summaries.size,
      activeCustomers: topCustomers.length,
      totalSales: totalSales.toFixed(2)
    });
    
    return analysis;
  }
  
  /**
   * Converte análise para formato JSON serializável
   */
  toJSON(analysis: CustomerAnalysis): any {
    return {
      period: analysis.period,
      company: analysis.company,
      customers: Array.from(analysis.customers.values()),
      topCustomers: analysis.topCustomers,
      stats: analysis.stats
    };
  }
  
  /**
   * Gera relatório de clientes em formato CSV
   */
  toCSV(analysis: CustomerAnalysis): string {
    const lines: string[] = [];
    
    // Header
    lines.push('# Relatório de Clientes');
    lines.push(`# Período: ${analysis.period}`);
    lines.push(`# Empresa: ${analysis.company}`);
    lines.push('');
    
    // Stats gerais
    lines.push('# Estatísticas Gerais');
    lines.push(`Total de Clientes,${analysis.stats.totalCustomers}`);
    lines.push(`Total de Vendas,${analysis.stats.totalSales.toFixed(2)}`);
    lines.push(`Total de IVA,${analysis.stats.totalVAT.toFixed(2)}`);
    lines.push(`Média por Cliente,${analysis.stats.averageSalesPerCustomer.toFixed(2)}`);
    lines.push('');
    
    // Top Customers
    lines.push('# Top 10 Clientes');
    lines.push('Cliente,NIF,Faturas,Vendas,IVA,Total,Ticket Médio');
    analysis.topCustomers.forEach(summary => {
      lines.push(
        `"${summary.customer.CompanyName}",${summary.customer.CustomerTaxID},${summary.invoiceCount},${summary.totalSales.toFixed(2)},${summary.totalVAT.toFixed(2)},${summary.totalGross.toFixed(2)},${summary.averageInvoiceValue.toFixed(2)}`
      );
    });
    
    lines.push('');
    lines.push('# Todos os Clientes');
    lines.push('ID,Cliente,NIF,Faturas,Vendas,IVA,Total,Primeira Fatura,Última Fatura');
    analysis.customers.forEach(summary => {
      if (summary.invoiceCount > 0) {
        lines.push(
          `${summary.customer.CustomerID},"${summary.customer.CompanyName}",${summary.customer.CustomerTaxID},${summary.invoiceCount},${summary.totalSales.toFixed(2)},${summary.totalVAT.toFixed(2)},${summary.totalGross.toFixed(2)},${summary.firstInvoiceDate},${summary.lastInvoiceDate}`
        );
      }
    });
    
    return lines.join('\n');
  }
  
  /**
   * Identifica clientes inativos (sem faturas no período)
   */
  getInactiveCustomers(analysis: CustomerAnalysis): CustomerSummary[] {
    return Array.from(analysis.customers.values())
      .filter(s => s.invoiceCount === 0);
  }
  
  /**
   * Analisa distribuição de clientes por faixas de valor
   */
  analyzeValueDistribution(analysis: CustomerAnalysis): Map<string, number> {
    const ranges = new Map<string, number>([
      ['0-500', 0],
      ['500-1000', 0],
      ['1000-5000', 0],
      ['5000-10000', 0],
      ['10000+', 0]
    ]);
    
    analysis.customers.forEach(summary => {
      if (summary.invoiceCount === 0) return;
      
      const total = summary.totalGross;
      if (total < 500) {
        ranges.set('0-500', (ranges.get('0-500') || 0) + 1);
      } else if (total < 1000) {
        ranges.set('500-1000', (ranges.get('500-1000') || 0) + 1);
      } else if (total < 5000) {
        ranges.set('1000-5000', (ranges.get('1000-5000') || 0) + 1);
      } else if (total < 10000) {
        ranges.set('5000-10000', (ranges.get('5000-10000') || 0) + 1);
      } else {
        ranges.set('10000+', (ranges.get('10000+') || 0) + 1);
      }
    });
    
    return ranges;
  }
}

