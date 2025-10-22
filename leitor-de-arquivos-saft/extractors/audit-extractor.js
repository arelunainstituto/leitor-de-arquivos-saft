/**
 * 🔍 EXTRACTOR: AUDITORIA E LOGS
 *
 * Extrai informações de auditoria, alterações e logs do SAF-T PT
 */
/**
 * Extrai utilizadores do sistema
 */
export function extractUsers(data) {
    // Coleta utilizadores de diferentes secções
    const userSet = new Set();
    const users = {};
    // Utilizadores de documentos
    const sourceDocuments = data.SourceDocuments || {};
    // Faturas
    const invoices = sourceDocuments.SalesInvoices?.Invoice || [];
    (Array.isArray(invoices) ? invoices : [invoices]).forEach((inv) => {
        const sourceID = inv.SourceID || inv.DocumentStatus?.SourceID;
        if (sourceID && !userSet.has(sourceID)) {
            userSet.add(sourceID);
            users[sourceID] = {
                userID: sourceID,
                documentsCreated: 0,
                lastActivity: inv.SystemEntryDate || inv.InvoiceDate
            };
        }
        if (sourceID && users[sourceID]) {
            users[sourceID].documentsCreated = (users[sourceID].documentsCreated || 0) + 1;
            const lastActivity = users[sourceID].lastActivity || '';
            if (inv.SystemEntryDate && inv.SystemEntryDate > lastActivity) {
                users[sourceID].lastActivity = inv.SystemEntryDate;
            }
        }
    });
    // Movimentos contabilísticos
    const ledger = data.GeneralLedgerEntries?.Journal || [];
    (Array.isArray(ledger) ? ledger : [ledger]).forEach((journal) => {
        const transactions = journal.Transaction || [];
        (Array.isArray(transactions) ? transactions : [transactions]).forEach((trans) => {
            const sourceID = trans.SourceID;
            if (sourceID && !userSet.has(sourceID)) {
                userSet.add(sourceID);
                users[sourceID] = {
                    userID: sourceID,
                    transactions: 0,
                    lastActivity: trans.SystemEntryDate || trans.TransactionDate
                };
            }
            if (sourceID && users[sourceID]) {
                users[sourceID].transactions = (users[sourceID].transactions || 0) + 1;
                const lastActivity = users[sourceID].lastActivity || '';
                if (trans.SystemEntryDate && trans.SystemEntryDate > lastActivity) {
                    users[sourceID].lastActivity = trans.SystemEntryDate;
                }
            }
        });
    });
    return Object.values(users);
}
/**
 * Extrai fontes de documentos
 */
export function extractSources(data) {
    const sources = {};
    // Processar faturas
    const invoices = data.SourceDocuments?.SalesInvoices?.Invoice || [];
    (Array.isArray(invoices) ? invoices : [invoices]).forEach((inv) => {
        const sourceID = inv.SourceID || 'Unknown';
        if (!sources[sourceID]) {
            sources[sourceID] = {
                sourceID,
                description: `Sistema de Faturação - ${sourceID}`,
                entries: 0,
                documents: 0
            };
        }
        sources[sourceID].entries++;
        sources[sourceID].documents = (sources[sourceID].documents || 0) + 1;
        const date = inv.InvoiceDate;
        if (!sources[sourceID].firstDate || date < sources[sourceID].firstDate) {
            sources[sourceID].firstDate = date;
        }
        if (!sources[sourceID].lastDate || date > sources[sourceID].lastDate) {
            sources[sourceID].lastDate = date;
        }
    });
    // Processar movimentos contabilísticos
    const journals = data.GeneralLedgerEntries?.Journal || [];
    (Array.isArray(journals) ? journals : [journals]).forEach((journal) => {
        const transactions = journal.Transaction || [];
        (Array.isArray(transactions) ? transactions : [transactions]).forEach((trans) => {
            const sourceID = trans.SourceID || 'Unknown';
            if (!sources[sourceID]) {
                sources[sourceID] = {
                    sourceID,
                    description: `Sistema Contabilístico - ${sourceID}`,
                    entries: 0,
                    transactions: 0
                };
            }
            sources[sourceID].entries++;
            sources[sourceID].transactions = (sources[sourceID].transactions || 0) + 1;
            const date = trans.TransactionDate;
            if (!sources[sourceID].firstDate || date < sources[sourceID].firstDate) {
                sources[sourceID].firstDate = date;
            }
            if (!sources[sourceID].lastDate || date > sources[sourceID].lastDate) {
                sources[sourceID].lastDate = date;
            }
        });
    });
    return Object.values(sources);
}
/**
 * Extrai códigos de IVA utilizados
 */
export function extractTaxCodes(data) {
    const taxCodeUsage = {};
    // Tabela de impostos
    const taxTable = data.MasterFiles?.TaxTable?.TaxTableEntry || [];
    const taxInfo = {};
    (Array.isArray(taxTable) ? taxTable : [taxTable]).forEach((tax) => {
        const key = `${tax.TaxType}_${tax.TaxCode}`;
        taxInfo[key] = {
            description: tax.Description || tax.TaxCode,
            percentage: tax.TaxPercentage ? parseFloat(tax.TaxPercentage) : undefined
        };
    });
    // Analisar faturas
    const invoices = data.SourceDocuments?.SalesInvoices?.Invoice || [];
    (Array.isArray(invoices) ? invoices : [invoices]).forEach((inv) => {
        const lines = inv.Line || [];
        (Array.isArray(lines) ? lines : [lines]).forEach((line) => {
            if (line.Tax) {
                const key = `${line.Tax.TaxType}_${line.Tax.TaxCode}`;
                if (!taxCodeUsage[key]) {
                    taxCodeUsage[key] = {
                        description: taxInfo[key]?.description || line.Tax.TaxCode,
                        percentage: taxInfo[key]?.percentage,
                        count: 0,
                        amount: 0
                    };
                }
                taxCodeUsage[key].count++;
                taxCodeUsage[key].amount += parseFloat(line.Tax.TaxAmount || '0');
            }
        });
    });
    return Object.entries(taxCodeUsage).map(([code, stats]) => ({
        taxCode: code,
        description: stats.description,
        taxPercentage: stats.percentage,
        used: stats.count,
        totalAmount: stats.amount
    }));
}
/**
 * Verifica integridade do ficheiro
 */
export function verifyIntegrity(data) {
    const issues = [];
    let hashVerification = true;
    let sequenceVerification = true;
    let dateConsistency = true;
    // Verificar hashes de faturas
    const invoices = data.SourceDocuments?.SalesInvoices?.Invoice || [];
    (Array.isArray(invoices) ? invoices : [invoices]).forEach((inv, index) => {
        if (!inv.Hash || inv.Hash.length === 0) {
            hashVerification = false;
            issues.push(`Fatura ${inv.InvoiceNo} sem hash`);
        }
        // Verificar sequência de datas
        if (index > 0) {
            const prevInvoice = (Array.isArray(invoices) ? invoices : [invoices])[index - 1];
            if (inv.InvoiceDate && prevInvoice.InvoiceDate && inv.InvoiceDate < prevInvoice.InvoiceDate) {
                dateConsistency = false;
                issues.push(`Fatura ${inv.InvoiceNo} com data anterior à fatura ${prevInvoice.InvoiceNo}`);
            }
        }
    });
    // Verificar sequência de transações contabilísticas
    const journals = data.GeneralLedgerEntries?.Journal || [];
    (Array.isArray(journals) ? journals : [journals]).forEach((journal) => {
        const transactions = journal.Transaction || [];
        (Array.isArray(transactions) ? transactions : [transactions]).forEach((trans, index) => {
            if (index > 0) {
                const prevTrans = (Array.isArray(transactions) ? transactions : [transactions])[index - 1];
                if (trans.TransactionDate && prevTrans.TransactionDate && trans.TransactionDate < prevTrans.TransactionDate) {
                    dateConsistency = false;
                    issues.push(`Transação ${trans.TransactionID} com data anterior à transação ${prevTrans.TransactionID}`);
                }
            }
        });
    });
    return {
        hashVerification,
        sequenceVerification,
        dateConsistency,
        issues: issues.slice(0, 20) // Limitar a 20 problemas
    };
}
/**
 * Análise completa de auditoria
 */
export function analyzeAudit(data) {
    const users = extractUsers(data);
    const sources = extractSources(data);
    const taxCodes = extractTaxCodes(data);
    const integrity = verifyIntegrity(data);
    // Utilizadores mais ativos
    const mostActiveUsers = users
        .map(u => ({
        userID: u.userID,
        userName: u.userName,
        documents: (u.documentsCreated || 0) + (u.transactions || 0)
    }))
        .sort((a, b) => b.documents - a.documents)
        .slice(0, 10);
    // Fontes com mais atividade
    const sourcesList = sources.map(s => ({
        sourceID: s.sourceID,
        description: s.description,
        entries: s.entries,
        period: s.firstDate && s.lastDate ? `${s.firstDate} a ${s.lastDate}` : 'N/A'
    }));
    // Códigos de IVA mais usados
    const mostUsedTaxCodes = taxCodes
        .map(tc => ({
        code: tc.taxCode,
        description: tc.description,
        used: tc.used,
        amount: tc.totalAmount
    }))
        .sort((a, b) => b.used - a.used)
        .slice(0, 10);
    // Score de integridade
    let score = 100;
    if (!integrity.hashVerification)
        score -= 30;
    if (!integrity.sequenceVerification)
        score -= 20;
    if (!integrity.dateConsistency)
        score -= 20;
    score -= Math.min(30, integrity.issues.length * 2);
    // Atividade geral
    const invoices = data.SourceDocuments?.SalesInvoices?.Invoice || [];
    const invoiceList = Array.isArray(invoices) ? invoices : (invoices.InvoiceNo ? [invoices] : []);
    const journals = data.GeneralLedgerEntries?.Journal || [];
    let totalTransactions = 0;
    (Array.isArray(journals) ? journals : [journals]).forEach((journal) => {
        const transactions = journal.Transaction || [];
        totalTransactions += Array.isArray(transactions) ? transactions.length : (transactions.TransactionID ? 1 : 0);
    });
    // Range de datas
    let minDate = '';
    let maxDate = '';
    invoiceList.forEach((inv) => {
        if (!minDate || inv.InvoiceDate < minDate)
            minDate = inv.InvoiceDate;
        if (!maxDate || inv.InvoiceDate > maxDate)
            maxDate = inv.InvoiceDate;
    });
    return {
        users: {
            total: users.length,
            mostActive: mostActiveUsers
        },
        sources: {
            total: sources.length,
            list: sourcesList
        },
        taxCodes: {
            total: taxCodes.length,
            mostUsed: mostUsedTaxCodes
        },
        integrity: {
            passed: score >= 70,
            issues: integrity.issues,
            score: Math.max(0, score)
        },
        activity: {
            totalDocuments: invoiceList.length,
            totalTransactions,
            dateRange: { start: minDate, end: maxDate }
        }
    };
}
/**
 * Formata análise para apresentação
 */
export function formatAuditSummary(analysis) {
    const integrityStatus = analysis.integrity.passed ? '✅ APROVADO' : '⚠️ REQUER ATENÇÃO';
    return `
🔍 AUDITORIA E LOGS

✅ INTEGRIDADE DO FICHEIRO
   Score: ${analysis.integrity.score}/100 - ${integrityStatus}
   ${analysis.integrity.issues.length > 0 ? `Problemas Encontrados: ${analysis.integrity.issues.length}` : 'Sem problemas detectados'}

👥 UTILIZADORES
   Total: ${analysis.users.total}
   
   Mais Ativos:
${analysis.users.mostActive.slice(0, 5).map((u, i) => `   ${i + 1}. ${u.userID}${u.userName ? ` (${u.userName})` : ''}: ${u.documents} operações`).join('\n')}

📁 FONTES DE DADOS
   Total: ${analysis.sources.total}
${analysis.sources.list.map(s => `   ${s.sourceID}: ${s.entries} entradas (${s.period})`).join('\n')}

💰 CÓDIGOS DE IVA MAIS UTILIZADOS
${analysis.taxCodes.mostUsed.slice(0, 5).map((tc, i) => `   ${i + 1}. ${tc.code}: ${tc.description}
      Utilizado: ${tc.used} vezes | Total: €${tc.amount.toFixed(2)}`).join('\n')}

📊 ATIVIDADE GERAL
   Total de Documentos: ${analysis.activity.totalDocuments}
   Total de Transações Contabilísticas: ${analysis.activity.totalTransactions}
   ${analysis.activity.dateRange.start ? `Período: ${analysis.activity.dateRange.start} a ${analysis.activity.dateRange.end}` : ''}

${analysis.integrity.issues.length > 0 ? `
⚠️ PROBLEMAS DETECTADOS:
${analysis.integrity.issues.slice(0, 5).map((issue, i) => `   ${i + 1}. ${issue}`).join('\n')}
${analysis.integrity.issues.length > 5 ? `   ... e mais ${analysis.integrity.issues.length - 5} problemas` : ''}
` : ''}
`.trim();
}
export default {
    extractUsers,
    extractSources,
    extractTaxCodes,
    verifyIntegrity,
    analyzeAudit,
    formatAuditSummary
};
//# sourceMappingURL=audit-extractor.js.map