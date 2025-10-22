/**
 * 📚 EXTRACTOR: MOVIMENTOS CONTABILÍSTICOS (GENERAL LEDGER)
 * 
 * Extrai lançamentos contabilísticos do SAF-T PT
 */

export interface JournalEntry {
  journalID: string;
  description: string;
  
  // Transação
  transaction: {
    transactionID: string;
    period: number;
    transactionDate: string;
    sourceID: string;
    description: string;
    docArchivalNumber?: string;
    transactionType: string; // N - Normal | R - Regularização | A - Apuramento | J - Ajustamento
    glPostingDate: string;
    customerID?: string;
    supplierID?: string;
    
    // Linhas do Lançamento
    lines: Array<{
      recordID: string;
      accountID: string;
      analysisID?: string;
      sourceDocumentID?: string;
      systemEntryDate: string;
      description: string;
      
      // Valores
      debitAmount?: number;
      creditAmount?: number;
      
      // Impostos
      taxInformation?: Array<{
        taxType: string;
        taxCountryRegion: string;
        taxCode: string;
        taxPercentage?: number;
        taxAmount?: number;
        taxExemptionReason?: string;
        taxExemptionCode?: string;
      }>;
      
      // Referências
      references?: Array<{
        reference?: string;
        reason?: string;
      }>;
    }>;
  };
}

export interface Journal {
  journalID: string;
  description: string;
  type?: string; // Diário de Vendas, Compras, Bancos, Operações Diversas, etc.
  transactions: JournalEntry['transaction'][];
  
  // Totalizadores
  totalDebit: number;
  totalCredit: number;
  numberOfTransactions: number;
}

export interface LedgerAnalysis {
  journals: {
    total: number;
    list: Array<{
      journalID: string;
      description: string;
      transactions: number;
      debit: number;
      credit: number;
      balance: number;
    }>;
  };
  
  transactions: {
    total: number;
    byType: Record<string, number>;
    byPeriod: Record<number, number>;
    dateRange: { start: string; end: string };
  };
  
  accounts: {
    mostUsed: Array<{
      accountID: string;
      transactions: number;
      debit: number;
      credit: number;
      balance: number;
    }>;
  };
  
  totals: {
    totalDebit: number;
    totalCredit: number;
    difference: number;
    balanced: boolean;
  };
}

/**
 * Extrai todos os movimentos contabilísticos
 */
export function extractGeneralLedger(data: any): Journal[] {
  const generalLedger = data.GeneralLedgerEntries;
  if (!generalLedger) return [];
  
  const numberOfEntries = parseInt(generalLedger.NumberOfEntries || '0');
  const totalDebit = parseFloat(generalLedger.TotalDebit || '0');
  const totalCredit = parseFloat(generalLedger.TotalCredit || '0');
  
  const journals = generalLedger.Journal || [];
  if (!Array.isArray(journals)) {
    if (journals.JournalID) {
      return [extractJournal(journals)];
    }
    return [];
  }
  
  return journals.map(extractJournal);
}

function extractJournal(journal: any): Journal {
  const transactions = journal.Transaction || [];
  const transactionList = Array.isArray(transactions) ? transactions : [transactions];
  
  let totalDebit = 0;
  let totalCredit = 0;
  
  const extractedTransactions = transactionList.map((trans: any) => {
    const lines = extractTransactionLines(trans.Lines?.Line);
    
    lines.forEach(line => {
      totalDebit += line.debitAmount || 0;
      totalCredit += line.creditAmount || 0;
    });
    
    return {
      transactionID: trans.TransactionID || '',
      period: parseInt(trans.Period || '0'),
      transactionDate: trans.TransactionDate || '',
      sourceID: trans.SourceID || '',
      description: trans.Description || '',
      docArchivalNumber: trans.DocArchivalNumber,
      transactionType: trans.TransactionType || 'N',
      glPostingDate: trans.GLPostingDate || trans.TransactionDate || '',
      customerID: trans.CustomerID,
      supplierID: trans.SupplierID,
      lines
    };
  });
  
  return {
    journalID: journal.JournalID || '',
    description: journal.Description || '',
    type: journal.Type,
    transactions: extractedTransactions,
    totalDebit,
    totalCredit,
    numberOfTransactions: extractedTransactions.length
  };
}

function extractTransactionLines(lines: any): JournalEntry['transaction']['lines'] {
  if (!Array.isArray(lines)) {
    if (lines?.RecordID) {
      lines = [lines];
    } else {
      return [];
    }
  }
  
  return lines.map((line: any) => ({
    recordID: line.RecordID || '',
    accountID: line.AccountID || '',
    analysisID: line.AnalysisID,
    sourceDocumentID: line.SourceDocumentID,
    systemEntryDate: line.SystemEntryDate || '',
    description: line.Description || '',
    debitAmount: line.DebitAmount ? parseFloat(line.DebitAmount) : undefined,
    creditAmount: line.CreditAmount ? parseFloat(line.CreditAmount) : undefined,
    taxInformation: line.TaxInformation ? (Array.isArray(line.TaxInformation) ? line.TaxInformation : [line.TaxInformation]).map((tax: any) => ({
      taxType: tax.TaxType,
      taxCountryRegion: tax.TaxCountryRegion,
      taxCode: tax.TaxCode,
      taxPercentage: tax.TaxPercentage ? parseFloat(tax.TaxPercentage) : undefined,
      taxAmount: tax.TaxAmount ? parseFloat(tax.TaxAmount) : undefined,
      taxExemptionReason: tax.TaxExemptionReason,
      taxExemptionCode: tax.TaxExemptionCode
    })) : undefined,
    references: line.References ? (Array.isArray(line.References) ? line.References : [line.References]).map((ref: any) => ({
      reference: ref.Reference,
      reason: ref.Reason
    })) : undefined
  }));
}

/**
 * Análise dos movimentos contabilísticos
 */
export function analyzeLedger(data: any): LedgerAnalysis {
  const journals = extractGeneralLedger(data);
  
  // Análise por diário
  const journalsList = journals.map(j => ({
    journalID: j.journalID,
    description: j.description,
    transactions: j.numberOfTransactions,
    debit: j.totalDebit,
    credit: j.totalCredit,
    balance: j.totalDebit - j.totalCredit
  }));
  
  // Análise de transações
  let totalTransactions = 0;
  const transactionsByType: Record<string, number> = {};
  const transactionsByPeriod: Record<number, number> = {};
  let minDate = '';
  let maxDate = '';
  
  journals.forEach(journal => {
    totalTransactions += journal.numberOfTransactions;
    
    journal.transactions.forEach(trans => {
      transactionsByType[trans.transactionType] = (transactionsByType[trans.transactionType] || 0) + 1;
      transactionsByPeriod[trans.period] = (transactionsByPeriod[trans.period] || 0) + 1;
      
      if (!minDate || trans.transactionDate < minDate) minDate = trans.transactionDate;
      if (!maxDate || trans.transactionDate > maxDate) maxDate = trans.transactionDate;
    });
  });
  
  // Análise por conta
  const accountUsage: Record<string, { 
    transactions: number; 
    debit: number; 
    credit: number; 
  }> = {};
  
  journals.forEach(journal => {
    journal.transactions.forEach(trans => {
      trans.lines.forEach(line => {
        if (!accountUsage[line.accountID]) {
          accountUsage[line.accountID] = { transactions: 0, debit: 0, credit: 0 };
        }
        accountUsage[line.accountID].transactions++;
        accountUsage[line.accountID].debit += line.debitAmount || 0;
        accountUsage[line.accountID].credit += line.creditAmount || 0;
      });
    });
  });
  
  const mostUsedAccounts = Object.entries(accountUsage)
    .map(([accountID, stats]) => ({
      accountID,
      transactions: stats.transactions,
      debit: stats.debit,
      credit: stats.credit,
      balance: stats.debit - stats.credit
    }))
    .sort((a, b) => b.transactions - a.transactions)
    .slice(0, 20);
  
  // Totais gerais
  const totalDebit = journalsList.reduce((sum, j) => sum + j.debit, 0);
  const totalCredit = journalsList.reduce((sum, j) => sum + j.credit, 0);
  const difference = Math.abs(totalDebit - totalCredit);
  const balanced = difference < 0.01; // Tolerância de 1 cêntimo
  
  return {
    journals: {
      total: journals.length,
      list: journalsList
    },
    
    transactions: {
      total: totalTransactions,
      byType: transactionsByType,
      byPeriod: transactionsByPeriod,
      dateRange: { start: minDate, end: maxDate }
    },
    
    accounts: {
      mostUsed: mostUsedAccounts
    },
    
    totals: {
      totalDebit,
      totalCredit,
      difference,
      balanced
    }
  };
}

/**
 * Formata análise para apresentação
 */
export function formatLedgerSummary(analysis: LedgerAnalysis): string {
  const balanced = analysis.totals.balanced ? '✅ BALANCEADO' : '⚠️ DESBALANCEADO';
  
  return `
📚 CONTABILIDADE (GENERAL LEDGER)

📊 RESUMO GERAL
   Total de Diários: ${analysis.journals.total}
   Total de Transações: ${analysis.transactions.total}
   Período: ${analysis.transactions.dateRange.start} a ${analysis.transactions.dateRange.end}

💰 TOTAIS
   Débito: €${analysis.totals.totalDebit.toFixed(2)}
   Crédito: €${analysis.totals.totalCredit.toFixed(2)}
   Diferença: €${analysis.totals.difference.toFixed(2)}
   Estado: ${balanced}

📖 DIÁRIOS
${analysis.journals.list.map(j => `   ${j.journalID}: ${j.description} (${j.transactions} transações)`).join('\n')}

🏆 CONTAS MAIS UTILIZADAS
${analysis.accounts.mostUsed.slice(0, 5).map((acc, i) => `   ${i + 1}. ${acc.accountID}: ${acc.transactions} transações | Saldo: €${acc.balance.toFixed(2)}`).join('\n')}
`.trim();
}

export default {
  extractGeneralLedger,
  analyzeLedger,
  formatLedgerSummary
};


