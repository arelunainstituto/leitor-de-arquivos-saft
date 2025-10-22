import type { SAFTInvoice } from '../src/parsers/saft-parser.js';
import { logger } from '../src/utils/logger.js';

export interface ProductSummary {
  productCode: string;
  productDescription: string;
  quantitySold: number;
  totalRevenue: number;
  totalVAT: number;
  totalGross: number;
  invoiceCount: number;
  lineCount: number;
  averagePrice: number;
  averageQuantityPerInvoice: number;
}

export interface ProductAnalysis {
  period: string;
  company: string;
  products: Map<string, ProductSummary>;
  topProductsByRevenue: ProductSummary[];
  topProductsByQuantity: ProductSummary[];
  stats: {
    totalProducts: number;
    totalQuantity: number;
    totalRevenue: number;
    totalVAT: number;
  };
}

export class ProductExtractor {
  /**
   * Extrai informações de produtos/serviços das faturas
   */
  extract(
    invoices: SAFTInvoice[],
    period: string,
    company: string
  ): ProductAnalysis {
    logger.info('Extracting product analysis', {
      invoiceCount: invoices.length,
      period,
      company
    });
    
    const products = new Map<string, ProductSummary>();
    
    invoices.forEach(invoice => {
      invoice.Line?.forEach(line => {
        const productCode = line.ProductCode || 'UNKNOWN';
        const productDescription = line.ProductDescription;
        
        let summary = products.get(productCode);
        if (!summary) {
          summary = {
            productCode,
            productDescription,
            quantitySold: 0,
            totalRevenue: 0,
            totalVAT: 0,
            totalGross: 0,
            invoiceCount: 0,
            lineCount: 0,
            averagePrice: 0,
            averageQuantityPerInvoice: 0
          };
          products.set(productCode, summary);
        }
        
        const lineAmount = line.DebitAmount || line.CreditAmount || 0;
        const vatAmount = line.Tax.TaxAmount || 0;
        
        summary.quantitySold += line.Quantity;
        summary.totalRevenue += lineAmount;
        summary.totalVAT += vatAmount;
        summary.totalGross += lineAmount + vatAmount;
        summary.lineCount++;
      });
    });
    
    // Contar faturas por produto
    invoices.forEach(invoice => {
      const productCodes = new Set(
        invoice.Line?.map(l => l.ProductCode || 'UNKNOWN')
      );
      productCodes.forEach(code => {
        const summary = products.get(code);
        if (summary) {
          summary.invoiceCount++;
        }
      });
    });
    
    // Calcular médias
    let totalQuantity = 0;
    let totalRevenue = 0;
    let totalVAT = 0;
    
    products.forEach(summary => {
      if (summary.quantitySold > 0) {
        summary.averagePrice = summary.totalRevenue / summary.quantitySold;
      }
      if (summary.invoiceCount > 0) {
        summary.averageQuantityPerInvoice = summary.quantitySold / summary.invoiceCount;
      }
      
      totalQuantity += summary.quantitySold;
      totalRevenue += summary.totalRevenue;
      totalVAT += summary.totalVAT;
    });
    
    // Top products
    const topByRevenue = Array.from(products.values())
      .sort((a, b) => b.totalRevenue - a.totalRevenue)
      .slice(0, 10);
    
    const topByQuantity = Array.from(products.values())
      .sort((a, b) => b.quantitySold - a.quantitySold)
      .slice(0, 10);
    
    const analysis: ProductAnalysis = {
      period,
      company,
      products,
      topProductsByRevenue: topByRevenue,
      topProductsByQuantity: topByQuantity,
      stats: {
        totalProducts: products.size,
        totalQuantity,
        totalRevenue,
        totalVAT
      }
    };
    
    logger.info('Product extraction completed', {
      period,
      company,
      totalProducts: products.size,
      totalRevenue: totalRevenue.toFixed(2)
    });
    
    return analysis;
  }
  
  /**
   * Converte análise para formato JSON serializável
   */
  toJSON(analysis: ProductAnalysis): any {
    return {
      period: analysis.period,
      company: analysis.company,
      products: Array.from(analysis.products.values()),
      topProductsByRevenue: analysis.topProductsByRevenue,
      topProductsByQuantity: analysis.topProductsByQuantity,
      stats: analysis.stats
    };
  }
  
  /**
   * Gera relatório de produtos em formato CSV
   */
  toCSV(analysis: ProductAnalysis): string {
    const lines: string[] = [];
    
    // Header
    lines.push('# Relatório de Produtos/Serviços');
    lines.push(`# Período: ${analysis.period}`);
    lines.push(`# Empresa: ${analysis.company}`);
    lines.push('');
    
    // Stats gerais
    lines.push('# Estatísticas Gerais');
    lines.push(`Total de Produtos,${analysis.stats.totalProducts}`);
    lines.push(`Quantidade Total,${analysis.stats.totalQuantity.toFixed(2)}`);
    lines.push(`Receita Total,${analysis.stats.totalRevenue.toFixed(2)}`);
    lines.push(`IVA Total,${analysis.stats.totalVAT.toFixed(2)}`);
    lines.push('');
    
    // Top por receita
    lines.push('# Top 10 Produtos por Receita');
    lines.push('Código,Descrição,Quantidade,Receita,IVA,Total,Preço Médio');
    analysis.topProductsByRevenue.forEach(product => {
      lines.push(
        `${product.productCode},"${product.productDescription}",${product.quantitySold.toFixed(2)},${product.totalRevenue.toFixed(2)},${product.totalVAT.toFixed(2)},${product.totalGross.toFixed(2)},${product.averagePrice.toFixed(2)}`
      );
    });
    
    lines.push('');
    lines.push('# Top 10 Produtos por Quantidade');
    lines.push('Código,Descrição,Quantidade,Receita,Preço Médio');
    analysis.topProductsByQuantity.forEach(product => {
      lines.push(
        `${product.productCode},"${product.productDescription}",${product.quantitySold.toFixed(2)},${product.totalRevenue.toFixed(2)},${product.averagePrice.toFixed(2)}`
      );
    });
    
    return lines.join('\n');
  }
  
  /**
   * Analisa produtos por categoria de taxa de IVA
   */
  analyzeByVATRate(invoices: SAFTInvoice[]): Map<string, ProductSummary[]> {
    const byRate = new Map<string, Map<string, ProductSummary>>();
    
    invoices.forEach(invoice => {
      invoice.Line?.forEach(line => {
        const taxCode = line.Tax.TaxCode;
        const productCode = line.ProductCode || 'UNKNOWN';
        
        if (!byRate.has(taxCode)) {
          byRate.set(taxCode, new Map());
        }
        
        const rateProducts = byRate.get(taxCode)!;
        let summary = rateProducts.get(productCode);
        
        if (!summary) {
          summary = {
            productCode,
            productDescription: line.ProductDescription,
            quantitySold: 0,
            totalRevenue: 0,
            totalVAT: 0,
            totalGross: 0,
            invoiceCount: 0,
            lineCount: 0,
            averagePrice: 0,
            averageQuantityPerInvoice: 0
          };
          rateProducts.set(productCode, summary);
        }
        
        const lineAmount = line.DebitAmount || line.CreditAmount || 0;
        const vatAmount = line.Tax.TaxAmount || 0;
        
        summary.quantitySold += line.Quantity;
        summary.totalRevenue += lineAmount;
        summary.totalVAT += vatAmount;
        summary.totalGross += lineAmount + vatAmount;
        summary.lineCount++;
      });
    });
    
    const result = new Map<string, ProductSummary[]>();
    byRate.forEach((products, rate) => {
      result.set(rate, Array.from(products.values()));
    });
    
    return result;
  }
}

