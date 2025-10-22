import { logger } from '../src/utils/logger.js';
export class VATExtractor {
    /**
     * Extrai resumo de IVA de um conjunto de faturas
     */
    extract(invoices, period, company) {
        logger.info('Extracting VAT summary', {
            invoiceCount: invoices.length,
            period,
            company
        });
        const byRate = new Map();
        const exemptReasons = new Map();
        let totalTaxable = 0;
        let totalVAT = 0;
        let totalGross = 0;
        let totalLines = 0;
        invoices.forEach(invoice => {
            invoice.Line?.forEach(line => {
                const taxCode = line.Tax.TaxCode;
                const taxPercentage = line.Tax.TaxPercentage || 0;
                const lineAmount = line.DebitAmount || line.CreditAmount || 0;
                const vatAmount = line.Tax.TaxAmount || 0;
                // Acumular por taxa de IVA
                if (!byRate.has(taxCode)) {
                    byRate.set(taxCode, {
                        rate: taxCode,
                        percentage: taxPercentage,
                        taxableAmount: 0,
                        vatAmount: 0,
                        invoiceCount: 0,
                        lineCount: 0
                    });
                }
                const rateData = byRate.get(taxCode);
                rateData.taxableAmount += lineAmount;
                rateData.vatAmount += vatAmount;
                rateData.lineCount++;
                // Processar razões de isenção
                if (taxCode === 'ISE' && line.TaxExemptionCode) {
                    const exemptCode = line.TaxExemptionCode;
                    const exemptReason = line.TaxExemptionReason || 'Sem descrição';
                    if (!exemptReasons.has(exemptCode)) {
                        exemptReasons.set(exemptCode, {
                            code: exemptCode,
                            description: exemptReason,
                            amount: 0,
                            count: 0
                        });
                    }
                    const reasonData = exemptReasons.get(exemptCode);
                    reasonData.amount += lineAmount;
                    reasonData.count++;
                }
                // Acumuladores totais
                totalTaxable += lineAmount;
                totalVAT += vatAmount;
                totalGross += lineAmount + vatAmount;
                totalLines++;
            });
        });
        // Contar faturas por taxa
        invoices.forEach(invoice => {
            const rates = new Set(invoice.Line?.map(l => l.Tax.TaxCode));
            rates.forEach(rate => {
                const rateData = byRate.get(rate);
                if (rateData) {
                    rateData.invoiceCount++;
                }
            });
        });
        const summary = {
            period,
            company,
            byRate,
            total: {
                totalTaxable,
                totalVAT,
                totalGross,
                totalInvoices: invoices.length,
                totalLines
            },
            exemptReasons
        };
        logger.info('VAT extraction completed', {
            period,
            company,
            ratesCount: byRate.size,
            totalVAT: totalVAT.toFixed(2)
        });
        return summary;
    }
    /**
     * Converte o resumo de IVA para formato JSON serializável
     */
    toJSON(summary) {
        return {
            period: summary.period,
            company: summary.company,
            byRate: Array.from(summary.byRate.values()),
            total: summary.total,
            exemptReasons: Array.from(summary.exemptReasons.values())
        };
    }
    /**
     * Gera relatório de IVA em formato CSV
     */
    toCSV(summary) {
        const lines = [];
        // Header
        lines.push('# Relatório de IVA');
        lines.push(`# Período: ${summary.period}`);
        lines.push(`# Empresa: ${summary.company}`);
        lines.push('');
        // Por taxa
        lines.push('Taxa,Percentagem,Base Tributável,IVA,Faturas,Linhas');
        summary.byRate.forEach(rate => {
            lines.push(`${rate.rate},${rate.percentage.toFixed(2)},${rate.taxableAmount.toFixed(2)},${rate.vatAmount.toFixed(2)},${rate.invoiceCount},${rate.lineCount}`);
        });
        lines.push('');
        lines.push('# Totais');
        lines.push(`Base Tributável,${summary.total.totalTaxable.toFixed(2)}`);
        lines.push(`IVA Total,${summary.total.totalVAT.toFixed(2)}`);
        lines.push(`Total Bruto,${summary.total.totalGross.toFixed(2)}`);
        lines.push(`Faturas,${summary.total.totalInvoices}`);
        lines.push(`Linhas,${summary.total.totalLines}`);
        // Isenções
        if (summary.exemptReasons.size > 0) {
            lines.push('');
            lines.push('# Motivos de Isenção');
            lines.push('Código,Descrição,Valor,Ocorrências');
            summary.exemptReasons.forEach(reason => {
                lines.push(`${reason.code},"${reason.description}",${reason.amount.toFixed(2)},${reason.count}`);
            });
        }
        return lines.join('\n');
    }
    /**
     * Agrupa resumos de IVA por período
     */
    aggregateByPeriod(summaries) {
        const byPeriod = new Map();
        summaries.forEach(summary => {
            if (!byPeriod.has(summary.period)) {
                byPeriod.set(summary.period, summary);
            }
            else {
                // Merge com resumo existente
                const existing = byPeriod.get(summary.period);
                this.mergeSummaries(existing, summary);
            }
        });
        return byPeriod;
    }
    /**
     * Merge dois resumos de IVA
     */
    mergeSummaries(target, source) {
        // Merge rates
        source.byRate.forEach((sourceRate, key) => {
            if (target.byRate.has(key)) {
                const targetRate = target.byRate.get(key);
                targetRate.taxableAmount += sourceRate.taxableAmount;
                targetRate.vatAmount += sourceRate.vatAmount;
                targetRate.invoiceCount += sourceRate.invoiceCount;
                targetRate.lineCount += sourceRate.lineCount;
            }
            else {
                target.byRate.set(key, { ...sourceRate });
            }
        });
        // Merge totals
        target.total.totalTaxable += source.total.totalTaxable;
        target.total.totalVAT += source.total.totalVAT;
        target.total.totalGross += source.total.totalGross;
        target.total.totalInvoices += source.total.totalInvoices;
        target.total.totalLines += source.total.totalLines;
        // Merge exempt reasons
        source.exemptReasons.forEach((sourceReason, key) => {
            if (target.exemptReasons.has(key)) {
                const targetReason = target.exemptReasons.get(key);
                targetReason.amount += sourceReason.amount;
                targetReason.count += sourceReason.count;
            }
            else {
                target.exemptReasons.set(key, { ...sourceReason });
            }
        });
    }
}
//# sourceMappingURL=vat-extractor.js.map