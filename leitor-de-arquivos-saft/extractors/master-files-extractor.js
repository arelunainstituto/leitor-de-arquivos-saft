/**
 * 📊 EXTRACTOR: TABELAS MESTRE (MASTER FILES)
 *
 * Extrai todas as tabelas de referência do SAF-T PT:
 * - Produtos e Serviços
 * - Clientes
 * - Fornecedores
 * - Impostos (IVA, ISV, etc.)
 * - Contas Contabilísticas
 * - Moedas
 */
import { smartFixEncoding } from '../src/utils/fix-encoding.js';
/**
 * Extrai produtos e serviços
 */
export function extractProducts(masterFiles) {
    const products = masterFiles?.Product || [];
    if (!Array.isArray(products))
        return [];
    return products.map((p) => ({
        productType: p.ProductType || 'P',
        productCode: p.ProductCode || '',
        productGroup: smartFixEncoding(p.ProductGroup),
        productDescription: smartFixEncoding(p.ProductDescription) || '',
        productNumberCode: p.ProductNumberCode,
        customsDetails: p.CustomsDetails ? {
            cnCode: p.CustomsDetails.CNCode,
            uxCode: p.CustomsDetails.UXCode
        } : undefined,
        unitOfMeasure: smartFixEncoding(p.UnitOfMeasure),
        unitPrice: parseFloat(p.UnitPrice || '0'),
        productTaxes: Array.isArray(p.ProductTax) ? p.ProductTax.map((t) => ({
            taxType: t.TaxType,
            taxCountryRegion: t.TaxCountryRegion,
            taxCode: t.TaxCode,
            taxPercentage: parseFloat(t.TaxPercentage || '0'),
            taxDescription: smartFixEncoding(t.Description)
        })) : []
    }));
}
/**
 * Extrai clientes
 */
export function extractCustomers(masterFiles) {
    const customers = masterFiles?.Customer || [];
    if (!Array.isArray(customers))
        return [];
    return customers.map((c) => ({
        customerID: c.CustomerID || '',
        accountID: c.AccountID || '',
        customerTaxID: c.CustomerTaxID || '',
        companyName: smartFixEncoding(c.CompanyName) || '',
        contact: smartFixEncoding(c.Contact),
        billingAddress: {
            addressDetail: smartFixEncoding(c.BillingAddress?.AddressDetail) || '',
            city: smartFixEncoding(c.BillingAddress?.City) || '',
            postalCode: c.BillingAddress?.PostalCode || '',
            region: smartFixEncoding(c.BillingAddress?.Region),
            country: c.BillingAddress?.Country || 'PT'
        },
        shipToAddress: Array.isArray(c.ShipToAddress) ? c.ShipToAddress.map((a) => ({
            addressDetail: smartFixEncoding(a.AddressDetail),
            city: smartFixEncoding(a.City),
            postalCode: a.PostalCode,
            region: smartFixEncoding(a.Region),
            country: a.Country,
            deliveryID: a.DeliveryID,
            deliveryDate: a.DeliveryDate
        })) : undefined,
        telephone: c.Telephone,
        fax: c.Fax,
        email: c.Email,
        website: c.Website,
        selfBillingIndicator: parseInt(c.SelfBillingIndicator || '0'),
        openingDebitBalance: parseFloat(c.OpeningDebitBalance || '0'),
        openingCreditBalance: parseFloat(c.OpeningCreditBalance || '0'),
        closingDebitBalance: parseFloat(c.ClosingDebitBalance || '0'),
        closingCreditBalance: parseFloat(c.ClosingCreditBalance || '0')
    }));
}
/**
 * Extrai fornecedores
 */
export function extractSuppliers(masterFiles) {
    const suppliers = masterFiles?.Supplier || [];
    if (!Array.isArray(suppliers))
        return [];
    return suppliers.map((s) => ({
        supplierID: s.SupplierID || '',
        accountID: s.AccountID || '',
        supplierTaxID: s.SupplierTaxID || '',
        companyName: s.CompanyName || '',
        contact: s.Contact,
        billingAddress: {
            addressDetail: s.BillingAddress?.AddressDetail || '',
            city: s.BillingAddress?.City || '',
            postalCode: s.BillingAddress?.PostalCode || '',
            region: s.BillingAddress?.Region,
            country: s.BillingAddress?.Country || 'PT'
        },
        shipFromAddress: Array.isArray(s.ShipFromAddress) ? s.ShipFromAddress.map((a) => ({
            addressDetail: a.AddressDetail,
            city: a.City,
            postalCode: a.PostalCode,
            region: a.Region,
            country: a.Country,
            deliveryID: a.DeliveryID,
            deliveryDate: a.DeliveryDate
        })) : undefined,
        telephone: s.Telephone,
        fax: s.Fax,
        email: s.Email,
        website: s.Website,
        selfBillingIndicator: parseInt(s.SelfBillingIndicator || '0'),
        openingDebitBalance: parseFloat(s.OpeningDebitBalance || '0'),
        openingCreditBalance: parseFloat(s.OpeningCreditBalance || '0'),
        closingDebitBalance: parseFloat(s.ClosingDebitBalance || '0'),
        closingCreditBalance: parseFloat(s.ClosingCreditBalance || '0')
    }));
}
/**
 * Extrai tabela de impostos
 */
export function extractTaxTable(masterFiles) {
    const taxTable = masterFiles?.TaxTable?.TaxTableEntry || [];
    if (!Array.isArray(taxTable))
        return [];
    return taxTable.map((t) => ({
        taxType: t.TaxType || '',
        taxCountryRegion: t.TaxCountryRegion || 'PT',
        taxCode: t.TaxCode || '',
        description: t.Description || '',
        taxPercentage: t.TaxPercentage ? parseFloat(t.TaxPercentage) : undefined,
        taxAmount: t.TaxAmount ? parseFloat(t.TaxAmount) : undefined,
        taxExpirationDate: t.TaxExpirationDate,
        taxExemptionReason: t.TaxExemptionReason,
        taxExemptionCode: t.TaxExemptionCode
    }));
}
/**
 * Extrai plano de contas
 */
export function extractGeneralLedgerAccounts(masterFiles) {
    const accounts = masterFiles?.GeneralLedgerAccounts?.Account || [];
    if (!Array.isArray(accounts))
        return [];
    return accounts.map((a) => ({
        accountID: a.AccountID || '',
        accountDescription: a.AccountDescription || '',
        openingDebitBalance: parseFloat(a.OpeningDebitBalance || '0'),
        openingCreditBalance: parseFloat(a.OpeningCreditBalance || '0'),
        closingDebitBalance: parseFloat(a.ClosingDebitBalance || '0'),
        closingCreditBalance: parseFloat(a.ClosingCreditBalance || '0'),
        groupingCategory: a.GroupingCategory,
        groupingCode: a.GroupingCode,
        taxonomyCode: a.TaxonomyCode
    }));
}
/**
 * Análise completa das tabelas mestre
 */
export function analyzeMasterFiles(data) {
    const masterFiles = data.MasterFiles || {};
    const products = extractProducts(masterFiles);
    const customers = extractCustomers(masterFiles);
    const suppliers = extractSuppliers(masterFiles);
    const taxes = extractTaxTable(masterFiles);
    const accounts = extractGeneralLedgerAccounts(masterFiles);
    // Análise de produtos
    const productsByType = {};
    products.forEach(p => {
        productsByType[p.productType] = (productsByType[p.productType] || 0) + 1;
    });
    // Análise de clientes
    const nationalCustomers = customers.filter(c => c.billingAddress.country === 'PT').length;
    const selfBillingCustomers = customers.filter(c => c.selfBillingIndicator === 1).length;
    // Análise de fornecedores
    const nationalSuppliers = suppliers.filter(s => s.billingAddress.country === 'PT').length;
    const selfBillingSuppliers = suppliers.filter(s => s.selfBillingIndicator === 1).length;
    // Análise de impostos
    const taxesByType = {};
    const taxesByRate = {};
    let exemptions = 0;
    taxes.forEach(t => {
        taxesByType[t.taxType] = (taxesByType[t.taxType] || 0) + 1;
        if (t.taxPercentage !== undefined) {
            const rate = `${t.taxPercentage}%`;
            taxesByRate[rate] = (taxesByRate[rate] || 0) + 1;
        }
        if (t.taxCode === 'ISE' || t.taxExemptionCode) {
            exemptions++;
        }
    });
    // Análise de contas
    const accountsByGroup = {};
    let debitTotal = 0;
    let creditTotal = 0;
    accounts.forEach(a => {
        if (a.groupingCode) {
            accountsByGroup[a.groupingCode] = (accountsByGroup[a.groupingCode] || 0) + 1;
        }
        debitTotal += a.closingDebitBalance || 0;
        creditTotal += a.closingCreditBalance || 0;
    });
    return {
        products: {
            total: products.length,
            byType: productsByType,
            withTax: products.filter(p => p.productTaxes && p.productTaxes.length > 0).length,
            withoutTax: products.filter(p => !p.productTaxes || p.productTaxes.length === 0).length,
            topProducts: products.slice(0, 10).map(p => ({
                code: p.productCode,
                description: p.productDescription
            }))
        },
        customers: {
            total: customers.length,
            national: nationalCustomers,
            international: customers.length - nationalCustomers,
            withSelfBilling: selfBillingCustomers,
            topCustomers: customers.slice(0, 10).map(c => ({
                id: c.customerID,
                name: c.companyName
            }))
        },
        suppliers: {
            total: suppliers.length,
            national: nationalSuppliers,
            international: suppliers.length - nationalSuppliers,
            withSelfBilling: selfBillingSuppliers
        },
        taxes: {
            total: taxes.length,
            byType: taxesByType,
            byRate: taxesByRate,
            exemptions
        },
        accounts: {
            total: accounts.length,
            debitTotal,
            creditTotal,
            byGroup: accountsByGroup
        }
    };
}
export default {
    extractProducts,
    extractCustomers,
    extractSuppliers,
    extractTaxTable,
    extractGeneralLedgerAccounts,
    analyzeMasterFiles
};
//# sourceMappingURL=master-files-extractor.js.map