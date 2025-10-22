/**
 * 🎯 FULL SAF-T EXTRACTOR
 * 
 * Extrator completo que agrega todos os módulos especializados
 * para fornecer uma análise completa e detalhada do ficheiro SAF-T PT
 */

import headerExtractor, { type AuditFileInfo } from './header-extractor.js';
import masterFilesExtractor, { type MasterFilesAnalysis } from './master-files-extractor.js';
import documentsExtractor, { type DocumentsAnalysis } from './documents-extractor.js';
import ledgerExtractor, { type LedgerAnalysis } from './ledger-extractor.js';
import inventoryExtractor, { type InventoryAnalysis } from './inventory-extractor.js';
import auditExtractor, { type AuditAnalysis } from './audit-extractor.js';

/**
 * Estrutura completa de dados extraídos do SAF-T
 */
export interface CompleteSAFTData {
  // 1. Folha de Rosto
  header: AuditFileInfo;
  
  // 2. Tabelas Mestre
  masterFiles: MasterFilesAnalysis & {
    raw: {
      products: ReturnType<typeof masterFilesExtractor.extractProducts>;
      customers: ReturnType<typeof masterFilesExtractor.extractCustomers>;
      suppliers: ReturnType<typeof masterFilesExtractor.extractSuppliers>;
      taxes: ReturnType<typeof masterFilesExtractor.extractTaxTable>;
      accounts: ReturnType<typeof masterFilesExtractor.extractGeneralLedgerAccounts>;
    };
  };
  
  // 3. Documentos Comerciais
  documents: DocumentsAnalysis & {
    raw: {
      invoices: ReturnType<typeof documentsExtractor.extractInvoices>;
      movements: ReturnType<typeof documentsExtractor.extractMovements>;
      workDocuments: ReturnType<typeof documentsExtractor.extractWorkDocuments>;
      payments: ReturnType<typeof documentsExtractor.extractPayments>;
    };
  };
  
  // 4. Contabilidade
  ledger: LedgerAnalysis & {
    raw: {
      journals: ReturnType<typeof ledgerExtractor.extractGeneralLedger>;
    };
  };
  
  // 5. Inventário
  inventory: InventoryAnalysis & {
    raw: {
      physicalStock: ReturnType<typeof inventoryExtractor.extractPhysicalStock>;
      movements: ReturnType<typeof inventoryExtractor.extractStockMovements>;
    };
  };
  
  // 6. Auditoria
  audit: AuditAnalysis & {
    raw: {
      users: ReturnType<typeof auditExtractor.extractUsers>;
      sources: ReturnType<typeof auditExtractor.extractSources>;
      taxCodes: ReturnType<typeof auditExtractor.extractTaxCodes>;
    };
  };
  
  // Metadados da extração
  extraction: {
    timestamp: string;
    version: string;
    complete: boolean;
    sections: string[];
  };
}

/**
 * Resumo executivo consolidado
 */
export interface ExecutiveSummary {
  empresa: {
    nome: string;
    nif: string;
    morada: string;
  };
  
  periodo: {
    inicio: string;
    fim: string;
    exercicio: string;
  };
  
  faturacao: {
    totalFaturas: number;
    valorTotal: number;
    ivaTotal: number;
    valorMedio: number;
  };
  
  clientes: {
    total: number;
    nacionais: number;
    internacionais: number;
    top5: Array<{ nome: string; valor?: number }>;
  };
  
  produtos: {
    total: number;
    porTipo: Record<string, number>;
  };
  
  contabilidade: {
    totalLancamentos: number;
    balancado: boolean;
    diferenca: number;
  };
  
  inventario: {
    totalProdutos: number;
    valorTotal: number;
    semStock: number;
  };
  
  auditoria: {
    scoreIntegridade: number;
    problemas: number;
    usuarios: number;
  };
}

/**
 * Extrai TODOS os dados do SAF-T
 */
export function extractCompleteSAFT(parsedData: any): CompleteSAFTData {
  console.log('🎯 Iniciando extração completa do SAF-T...');
  
  // 1. FOLHA DE ROSTO
  console.log('📋 Extraindo folha de rosto...');
  const header = headerExtractor.extractHeaderInfo(parsedData);
  
  // 2. TABELAS MESTRE
  console.log('📊 Extraindo tabelas mestre...');
  const masterFilesAnalysis = masterFilesExtractor.analyzeMasterFiles(parsedData);
  const products = masterFilesExtractor.extractProducts(parsedData.MasterFiles || {});
  const customers = masterFilesExtractor.extractCustomers(parsedData.MasterFiles || {});
  const suppliers = masterFilesExtractor.extractSuppliers(parsedData.MasterFiles || {});
  const taxes = masterFilesExtractor.extractTaxTable(parsedData.MasterFiles || {});
  const accounts = masterFilesExtractor.extractGeneralLedgerAccounts(parsedData.MasterFiles || {});
  
  // 3. DOCUMENTOS COMERCIAIS
  console.log('📄 Extraindo documentos comerciais...');
  const documentsAnalysis = documentsExtractor.analyzeDocuments(parsedData);
  const invoices = documentsExtractor.extractInvoices(parsedData.SourceDocuments || {});
  const movements = documentsExtractor.extractMovements(parsedData.SourceDocuments || {});
  const workDocuments = documentsExtractor.extractWorkDocuments(parsedData.SourceDocuments || {});
  const payments = documentsExtractor.extractPayments(parsedData.SourceDocuments || {});
  
  // 4. CONTABILIDADE
  console.log('📚 Extraindo movimentos contabilísticos...');
  const ledgerAnalysis = ledgerExtractor.analyzeLedger(parsedData);
  const journals = ledgerExtractor.extractGeneralLedger(parsedData);
  
  // 5. INVENTÁRIO
  console.log('📦 Extraindo inventário...');
  const inventoryAnalysis = inventoryExtractor.analyzeInventory(parsedData);
  const physicalStock = inventoryExtractor.extractPhysicalStock(parsedData);
  const stockMovements = inventoryExtractor.extractStockMovements(parsedData);
  
  // 6. AUDITORIA
  console.log('🔍 Extraindo dados de auditoria...');
  const auditAnalysis = auditExtractor.analyzeAudit(parsedData);
  const users = auditExtractor.extractUsers(parsedData);
  const sources = auditExtractor.extractSources(parsedData);
  const taxCodes = auditExtractor.extractTaxCodes(parsedData);
  
  console.log('✅ Extração completa finalizada!');
  
  return {
    header,
    
    masterFiles: {
      ...masterFilesAnalysis,
      raw: {
        products,
        customers,
        suppliers,
        taxes,
        accounts
      }
    },
    
    documents: {
      ...documentsAnalysis,
      raw: {
        invoices,
        movements,
        workDocuments,
        payments
      }
    },
    
    ledger: {
      ...ledgerAnalysis,
      raw: {
        journals
      }
    },
    
    inventory: {
      ...inventoryAnalysis,
      raw: {
        physicalStock,
        movements: stockMovements
      }
    },
    
    audit: {
      ...auditAnalysis,
      raw: {
        users,
        sources,
        taxCodes
      }
    },
    
    extraction: {
      timestamp: new Date().toISOString(),
      version: '1.0.0',
      complete: true,
      sections: [
        'header',
        'masterFiles',
        'documents',
        'ledger',
        'inventory',
        'audit'
      ]
    }
  };
}

/**
 * Gera resumo executivo consolidado
 */
export function generateExecutiveSummary(data: CompleteSAFTData): ExecutiveSummary {
  const { header, masterFiles, documents, ledger, inventory, audit } = data;
  
  // Top 5 clientes (por valor, se disponível)
  const top5Customers = masterFiles.customers.topCustomers.slice(0, 5).map(c => ({
    nome: c.name,
    valor: c.totalValue
  }));
  
  return {
    empresa: {
      nome: header.companyInfo.companyName,
      nif: header.companyInfo.taxRegistrationNumber,
      morada: `${header.companyInfo.address.addressDetail}, ${header.companyInfo.address.postalCode} ${header.companyInfo.address.city}`
    },
    
    periodo: {
      inicio: header.startDate,
      fim: header.endDate,
      exercicio: header.fiscalYear
    },
    
    faturacao: {
      totalFaturas: documents.invoices.total,
      valorTotal: documents.invoices.totalValue,
      ivaTotal: documents.invoices.totalTax,
      valorMedio: documents.invoices.averageValue
    },
    
    clientes: {
      total: masterFiles.customers.total,
      nacionais: masterFiles.customers.national,
      internacionais: masterFiles.customers.international,
      top5: top5Customers
    },
    
    produtos: {
      total: masterFiles.products.total,
      porTipo: masterFiles.products.byType
    },
    
    contabilidade: {
      totalLancamentos: ledger.transactions.total,
      balancado: ledger.totals.balanced,
      diferenca: ledger.totals.difference
    },
    
    inventario: {
      totalProdutos: inventory.physicalStock.total,
      valorTotal: inventory.physicalStock.totalValue,
      semStock: inventory.physicalStock.zeroStock
    },
    
    auditoria: {
      scoreIntegridade: audit.integrity.score,
      problemas: audit.integrity.issues.length,
      usuarios: audit.users.total
    }
  };
}

/**
 * Formata resumo executivo para apresentação
 */
export function formatExecutiveSummary(summary: ExecutiveSummary): string {
  return `
╔═══════════════════════════════════════════════════════════════════╗
║                    RESUMO EXECUTIVO SAF-T PT                     ║
╚═══════════════════════════════════════════════════════════════════╝

🏢 EMPRESA
   ${summary.empresa.nome}
   NIF: ${summary.empresa.nif}
   ${summary.empresa.morada}

📅 PERÍODO
   Exercício: ${summary.periodo.exercicio}
   De ${summary.periodo.inicio} até ${summary.periodo.fim}

💰 FATURAÇÃO
   Total de Faturas: ${summary.faturacao.totalFaturas.toLocaleString('pt-PT')}
   Valor Total: €${summary.faturacao.valorTotal.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
   IVA Total: €${summary.faturacao.ivaTotal.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
   Valor Médio por Fatura: €${summary.faturacao.valorMedio.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}

👥 CLIENTES
   Total: ${summary.clientes.total}
   Nacionais: ${summary.clientes.nacionais} | Internacionais: ${summary.clientes.internacionais}
   
   Top 5 Clientes:
${summary.clientes.top5.map((c, i) => `   ${i + 1}. ${c.nome}${c.valor ? ` - €${c.valor.toLocaleString('pt-PT', { minimumFractionDigits: 2 })}` : ''}`).join('\n')}

📦 PRODUTOS/SERVIÇOS
   Total de Artigos: ${summary.produtos.total}
${Object.entries(summary.produtos.porTipo).map(([tipo, qtd]) => {
  const tipoNome = tipo === 'P' ? 'Produtos' : tipo === 'S' ? 'Serviços' : tipo === 'O' ? 'Outros' : 'Diversos';
  return `   ${tipoNome}: ${qtd}`;
}).join('\n')}

📚 CONTABILIDADE
   Total de Lançamentos: ${summary.contabilidade.totalLancamentos.toLocaleString('pt-PT')}
   ${summary.contabilidade.balancado ? '✅ BALANCADO' : `⚠️ DESBALANCEADO (Diferença: €${summary.contabilidade.diferenca.toFixed(2)})`}

📦 INVENTÁRIO
   Total de Produtos em Stock: ${summary.inventario.totalProdutos.toLocaleString('pt-PT')}
   Valor Total do Stock: €${summary.inventario.valorTotal.toLocaleString('pt-PT', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
   Produtos sem Stock: ${summary.inventario.semStock}

🔍 AUDITORIA
   Score de Integridade: ${summary.auditoria.scoreIntegridade}/100 ${summary.auditoria.scoreIntegridade >= 70 ? '✅' : '⚠️'}
   Problemas Detectados: ${summary.auditoria.problemas}
   Utilizadores no Sistema: ${summary.auditoria.usuarios}

╚═══════════════════════════════════════════════════════════════════╝
`.trim();
}

/**
 * Gera relatório completo em formato textual
 */
export function generateFullReport(data: CompleteSAFTData): string {
  const summary = generateExecutiveSummary(data);
  
  return `
${formatExecutiveSummary(summary)}

═══════════════════════════════════════════════════════════════════

${headerExtractor.formatHeaderSummary(data.header)}

═══════════════════════════════════════════════════════════════════

${ledgerExtractor.formatLedgerSummary(data.ledger)}

═══════════════════════════════════════════════════════════════════

${inventoryExtractor.formatInventorySummary(data.inventory)}

═══════════════════════════════════════════════════════════════════

${auditExtractor.formatAuditSummary(data.audit)}

═══════════════════════════════════════════════════════════════════

📊 ESTATÍSTICAS ADICIONAIS

DOCUMENTOS COMERCIAIS:
- Faturas: ${data.documents.invoices.total}
  ${Object.entries(data.documents.invoices.byType).map(([type, count]) => `  ${type}: ${count}`).join('\n  ')}
  
- Movimentos de Mercadorias: ${data.documents.movements.total}
  ${Object.entries(data.documents.movements.byType).map(([type, count]) => `  ${type}: ${count}`).join('\n  ')}
  
- Documentos de Trabalho: ${data.documents.workDocuments.total}
  ${Object.entries(data.documents.workDocuments.byType).map(([type, count]) => `  ${type}: ${count}`).join('\n  ')}
  
- Pagamentos: ${data.documents.payments.total}
  ${Object.entries(data.documents.payments.byMechanism).map(([mech, count]) => `  ${mech}: ${count}`).join('\n  ')}

IMPOSTOS:
- Total de Entradas na Tabela de Impostos: ${data.masterFiles.taxes.total}
- Isenções: ${data.masterFiles.taxes.exemptions}
- Por Tipo:
  ${Object.entries(data.masterFiles.taxes.byType).map(([type, count]) => `  ${type}: ${count}`).join('\n  ')}

CONTAS CONTABILÍSTICAS:
- Total de Contas: ${data.masterFiles.accounts.total}
- Saldo Total Devedor: €${data.masterFiles.accounts.debitTotal.toFixed(2)}
- Saldo Total Credor: €${data.masterFiles.accounts.creditTotal.toFixed(2)}

═══════════════════════════════════════════════════════════════════

Relatório gerado em: ${data.extraction.timestamp}
Versão do Extractor: ${data.extraction.version}
Secções extraídas: ${data.extraction.sections.join(', ')}
`.trim();
}

/**
 * Exporta dados para JSON estruturado
 */
export function exportToJSON(data: CompleteSAFTData, pretty: boolean = false): string {
  return JSON.stringify(data, null, pretty ? 2 : 0);
}

/**
 * Exporta resumo para CSV
 */
export function exportSummaryToCSV(data: CompleteSAFTData): string {
  const summary = generateExecutiveSummary(data);
  
  const lines: string[] = [];
  
  // Header
  lines.push('Secção,Métrica,Valor');
  
  // Empresa
  lines.push(`Empresa,Nome,${escapeCSV(summary.empresa.nome)}`);
  lines.push(`Empresa,NIF,${summary.empresa.nif}`);
  lines.push(`Empresa,Morada,${escapeCSV(summary.empresa.morada)}`);
  
  // Período
  lines.push(`Período,Início,${summary.periodo.inicio}`);
  lines.push(`Período,Fim,${summary.periodo.fim}`);
  lines.push(`Período,Exercício,${summary.periodo.exercicio}`);
  
  // Faturação
  lines.push(`Faturação,Total Faturas,${summary.faturacao.totalFaturas}`);
  lines.push(`Faturação,Valor Total,${summary.faturacao.valorTotal.toFixed(2)}`);
  lines.push(`Faturação,IVA Total,${summary.faturacao.ivaTotal.toFixed(2)}`);
  lines.push(`Faturação,Valor Médio,${summary.faturacao.valorMedio.toFixed(2)}`);
  
  // Clientes
  lines.push(`Clientes,Total,${summary.clientes.total}`);
  lines.push(`Clientes,Nacionais,${summary.clientes.nacionais}`);
  lines.push(`Clientes,Internacionais,${summary.clientes.internacionais}`);
  
  // Produtos
  lines.push(`Produtos,Total,${summary.produtos.total}`);
  Object.entries(summary.produtos.porTipo).forEach(([tipo, qtd]) => {
    lines.push(`Produtos,Tipo ${tipo},${qtd}`);
  });
  
  // Contabilidade
  lines.push(`Contabilidade,Total Lançamentos,${summary.contabilidade.totalLancamentos}`);
  lines.push(`Contabilidade,Balancado,${summary.contabilidade.balancado ? 'Sim' : 'Não'}`);
  lines.push(`Contabilidade,Diferença,${summary.contabilidade.diferenca.toFixed(2)}`);
  
  // Inventário
  lines.push(`Inventário,Total Produtos,${summary.inventario.totalProdutos}`);
  lines.push(`Inventário,Valor Total,${summary.inventario.valorTotal.toFixed(2)}`);
  lines.push(`Inventário,Sem Stock,${summary.inventario.semStock}`);
  
  // Auditoria
  lines.push(`Auditoria,Score Integridade,${summary.auditoria.scoreIntegridade}`);
  lines.push(`Auditoria,Problemas,${summary.auditoria.problemas}`);
  lines.push(`Auditoria,Utilizadores,${summary.auditoria.usuarios}`);
  
  return lines.join('\n');
}

function escapeCSV(value: string): string {
  if (value.includes(',') || value.includes('"') || value.includes('\n')) {
    return `"${value.replace(/"/g, '""')}"`;
  }
  return value;
}

export default {
  extractCompleteSAFT,
  generateExecutiveSummary,
  formatExecutiveSummary,
  generateFullReport,
  exportToJSON,
  exportSummaryToCSV
};


