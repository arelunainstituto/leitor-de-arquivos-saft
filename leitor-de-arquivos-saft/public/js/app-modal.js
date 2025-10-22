// SAF-T Import System - Modal Version
// Log oculto (apenas console)

let currentJobId = null;
let currentData = null;
let selectedFile = null;

// Utility Functions
function log(message, data = null) {
    const timestamp = new Date().toLocaleTimeString('pt-PT');
    if (data) {
        console.log(`[${timestamp}] ${message}`, data);
    } else {
        console.log(`[${timestamp}] ${message}`);
    }
}

function formatCurrency(value) {
    return new Intl.NumberFormat('pt-PT', { 
        style: 'currency', 
        currency: 'EUR' 
    }).format(value);
}

function formatDate(dateString) {
    if (!dateString) return '-';
    const date = new Date(dateString);
    return date.toLocaleDateString('pt-PT');
}

// Modal Functions
function openModal(modalId) {
    log(`Opening modal: ${modalId}`);
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.add('active');
        modal.classList.add('fade-in');
        
        // Load data into modal
        switch(modalId) {
            case 'companyModal':
                loadCompanyModal();
                break;
            case 'invoicesModal':
                loadInvoicesModal();
                break;
            case 'customersModal':
                loadCustomersModal();
                break;
            case 'productsModal':
                loadProductsModal();
                break;
            case 'taxesModal':
                loadTaxesModal();
                break;
        }
    }
}

function closeModal(modalId) {
    const modal = document.getElementById(modalId);
    if (modal) {
        modal.classList.remove('active');
    }
}

// Close modal on ESC key
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        document.querySelectorAll('.modal.active').forEach(modal => {
            modal.classList.remove('active');
        });
    }
});

// Close modal on click outside
document.querySelectorAll('.modal').forEach(modal => {
    modal.addEventListener('click', (e) => {
        if (e.target === modal) {
            modal.classList.remove('active');
        }
    });
});

// Upload Functions
function initUpload() {
    const uploadZone = document.getElementById('uploadZone');
    const fileInput = document.getElementById('fileInput');
    
    uploadZone.addEventListener('click', () => fileInput.click());
    
    uploadZone.addEventListener('dragover', (e) => {
        e.preventDefault();
        uploadZone.classList.add('dragover');
    });
    
    uploadZone.addEventListener('dragleave', () => {
        uploadZone.classList.remove('dragover');
    });
    
    uploadZone.addEventListener('drop', (e) => {
        e.preventDefault();
        uploadZone.classList.remove('dragover');
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            fileInput.files = files;
            handleFileSelect(files[0]);
        }
    });
    
    fileInput.addEventListener('change', (e) => {
        if (e.target.files.length > 0) {
            handleFileSelect(e.target.files[0]);
        }
    });
}

function handleFileSelect(file) {
    log('File selected', { name: file.name, size: file.size });
    
    // Armazenar o arquivo selecionado
    selectedFile = file;
    
    const uploadZone = document.getElementById('uploadZone');
    uploadZone.innerHTML = `
        <input type="file" id="fileInput" accept=".xml,.zip" class="hidden">
        <i class="fas fa-file-code text-6xl mb-4" style="color: var(--gold);"></i>
        <h3 class="text-xl font-semibold mb-2">${file.name}</h3>
        <p class="text-gray-400">${(file.size / 1024 / 1024).toFixed(2)} MB</p>
        <p class="text-green-400 mt-2"><i class="fas fa-check-circle"></i> Arquivo selecionado</p>
    `;
    
    // Reinicializar os event listeners
    initUpload();
    
    document.getElementById('processBtn').classList.remove('hidden');
}

async function processFile() {
    // Usar o arquivo armazenado globalmente
    const file = selectedFile;
    
    if (!file) {
        alert('Selecione um arquivo');
        return;
    }
    
    log('Starting file processing', { file: file.name });
    
    document.getElementById('processBtn').classList.add('hidden');
    document.getElementById('progressBar').classList.remove('hidden');
    
    const formData = new FormData();
    formData.append('file', file);
    
    try {
        const response = await fetch('/api/saft/import', {
            method: 'POST',
            body: formData
        });
        
        const result = await response.json();
        log('API Response', result);
        
        if (result.success) {
            currentJobId = result.data.jobId;
            await loadJobData();
        } else {
            throw new Error(result.error || 'Erro no processamento');
        }
        
    } catch (error) {
        log('Error processing file', error);
        alert('Erro ao processar arquivo: ' + error.message);
        document.getElementById('progressBar').classList.add('hidden');
        document.getElementById('processBtn').classList.remove('hidden');
    }
}

async function loadJobData() {
    if (!currentJobId) return;
    
    log('Loading job data', { jobId: currentJobId });
    
    try {
        const response = await fetch(`/api/saft/${currentJobId}/full-extract`);
        const result = await response.json();
        
        if (result.success) {
            // Adaptar estrutura dos dados para o formato esperado pelo frontend
            currentData = adaptDataStructure(result.data);
            log('Data loaded', currentData);
            displayResults();
        } else {
            throw new Error('Erro ao carregar dados');
        }
    } catch (error) {
        log('Error loading job data', error);
        alert('Erro ao carregar dados: ' + error.message);
    }
}

// Adapter: converte estrutura complexa do backend para estrutura simples do frontend
function adaptDataStructure(backendData) {
    // Converter faturas de camelCase para PascalCase
    const invoices = (backendData.documents?.raw?.invoices || []).map(inv => ({
        InvoiceNo: inv.invoiceNo,
        InvoiceDate: inv.invoiceDate,
        InvoiceType: inv.invoiceType,
        CustomerID: inv.customerID,
        NetTotal: inv.documentTotals?.netTotal || 0,
        TaxPayable: inv.documentTotals?.taxPayable || 0,
        GrossTotal: inv.documentTotals?.grossTotal || 0,
        lineCount: inv.lines?.length || 0,
        SystemEntryDate: inv.systemEntryDate,
        Hash: inv.hash
    }));

    // Converter clientes
    const customers = (backendData.masterFiles?.raw?.customers || []).map(cust => ({
        CustomerID: cust.customerID,
        CustomerTaxID: cust.customerTaxID,
        CompanyName: cust.companyName,
        Contact: cust.contact,
        BillingAddress: cust.billingAddress,
        SelfBillingIndicator: cust.selfBillingIndicator
    }));

    // Converter produtos
    const products = (backendData.masterFiles?.raw?.products || []).map(prod => ({
        ProductCode: prod.productCode,
        ProductGroup: prod.productGroup,
        ProductDescription: prod.productDescription,
        ProductType: prod.productType,
        ProductNumberCode: prod.productNumberCode
    }));

    // Converter impostos
    const taxes = (backendData.masterFiles?.raw?.taxes || []).map(tax => ({
        TaxType: tax.taxType,
        TaxCountryRegion: tax.taxCountryRegion,
        TaxCode: tax.taxCode,
        Description: tax.description,
        TaxPercentage: tax.taxPercentage,
        TaxAmount: tax.taxAmount,
        TaxExpirationDate: tax.taxExpirationDate
    }));

    return {
        header: {
            company: {
                CompanyName: backendData.header?.companyInfo?.companyName || '-',
                TaxRegistrationNumber: backendData.header?.companyInfo?.taxRegistrationNumber || '-',
                AddressDetail: backendData.header?.companyInfo?.address?.addressDetail || '-',
                City: backendData.header?.companyInfo?.address?.city || '-',
                PostalCode: backendData.header?.companyInfo?.address?.postalCode || '-'
            },
            taxAccountingBasis: backendData.header?.taxAccountingBasis || '-',
            startDate: backendData.header?.startDate || '-',
            endDate: backendData.header?.endDate || '-',
            fiscalYear: backendData.header?.fiscalYear || '-'
        },
        summary: {
            totalDocuments: backendData.documents?.invoices?.total || 0,
            totalCustomers: backendData.masterFiles?.customers?.total || 0,
            totalProducts: backendData.masterFiles?.products?.total || 0,
            totalTaxes: backendData.masterFiles?.taxes?.total || 0
        },
        // Estrutura compatível com modals
        documents: {
            sales: invoices
        },
        masterFiles: {
            customers: customers,
            products: products,
            taxes: taxes
        }
    };
}

function displayResults() {
    log('Displaying results');
    
    document.getElementById('progressBar').classList.add('hidden');
    document.getElementById('resultsSection').classList.remove('hidden');
    
    // Update KPIs
    document.getElementById('totalInvoices').textContent = currentData.summary.totalDocuments || 0;
    document.getElementById('totalCustomers').textContent = currentData.summary.totalCustomers || 0;
    document.getElementById('totalProducts').textContent = currentData.summary.totalProducts || 0;
    document.getElementById('totalTaxes').textContent = currentData.summary.totalTaxes || 0;
    
    // Update Company Info
    const company = currentData.header.company;
    document.getElementById('companyInfo').innerHTML = `
        <div>
            <div class="text-gray-400 text-xs mb-1">Empresa</div>
            <div class="font-semibold">${company.CompanyName || '-'}</div>
        </div>
        <div>
            <div class="text-gray-400 text-xs mb-1">NIF</div>
            <div class="font-semibold">${company.TaxRegistrationNumber || '-'}</div>
        </div>
        <div>
            <div class="text-gray-400 text-xs mb-1">Período</div>
            <div class="font-semibold">${currentData.header.fiscalYear || '-'}</div>
        </div>
    `;
    
    // Update Stats
    document.getElementById('statsInfo').innerHTML = `
        <div class="text-center">
            <div class="text-2xl font-bold" style="color: #3b82f6;">${currentData.summary.totalDocuments || 0}</div>
            <div class="text-xs text-gray-400 mt-1">Documentos</div>
        </div>
        <div class="text-center">
            <div class="text-2xl font-bold" style="color: #10b981;">${currentData.summary.totalLines || 0}</div>
            <div class="text-xs text-gray-400 mt-1">Linhas</div>
        </div>
        <div class="text-center">
            <div class="text-2xl font-bold" style="color: #f59e0b;">${formatCurrency(currentData.summary.totalTaxAmount || 0)}</div>
            <div class="text-xs text-gray-400 mt-1">IVA Total</div>
        </div>
        <div class="text-center">
            <div class="text-2xl font-bold" style="color: #8b5cf6;">${currentData.summary.processingTime || '-'}</div>
            <div class="text-xs text-gray-400 mt-1">Tempo</div>
        </div>
        <div class="text-center">
            <div class="text-2xl font-bold" style="color: #ef4444;">${currentData.summary.totalWarnings || 0}</div>
            <div class="text-xs text-gray-400 mt-1">Avisos</div>
        </div>
    `;
    
    log('Results displayed successfully');
}

// Modal Content Loaders

function loadCompanyModal() {
    const company = currentData?.header?.company;
    if (!company) return;
    
    const address = company.CompanyAddress || {};
    
    document.getElementById('companyModalContent').innerHTML = `
        <div class="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
                <h3 class="text-lg font-semibold mb-4" style="color: var(--gold);">Informações Básicas</h3>
                <div class="space-y-3">
                    <div>
                        <div class="text-sm text-gray-400">Nome da Empresa</div>
                        <div class="font-semibold">${company.CompanyName || '-'}</div>
                    </div>
                    <div>
                        <div class="text-sm text-gray-400">NIF</div>
                        <div class="font-semibold">${company.TaxRegistrationNumber || '-'}</div>
                    </div>
                    <div>
                        <div class="text-sm text-gray-400">Ano Fiscal</div>
                        <div class="font-semibold">${currentData.header.fiscalYear || '-'}</div>
                    </div>
                </div>
            </div>
            <div>
                <h3 class="text-lg font-semibold mb-4" style="color: var(--gold);">Morada</h3>
                <div class="space-y-3">
                    <div>
                        <div class="text-sm text-gray-400">Rua</div>
                        <div class="font-semibold">${address.StreetName || '-'} ${address.BuildingNumber || ''}</div>
                    </div>
                    <div>
                        <div class="text-sm text-gray-400">Código Postal</div>
                        <div class="font-semibold">${address.PostalCode || '-'}</div>
                    </div>
                    <div>
                        <div class="text-sm text-gray-400">Cidade</div>
                        <div class="font-semibold">${address.City || '-'}</div>
                    </div>
                    <div>
                        <div class="text-sm text-gray-400">País</div>
                        <div class="font-semibold">${address.Country || '-'}</div>
                    </div>
                </div>
            </div>
        </div>
    `;
}

function loadInvoicesModal() {
    const invoices = currentData?.documents?.sales || [];
    
    let html = `<div class="mb-4">
        <div class="text-lg font-semibold">Total: ${invoices.length} faturas</div>
    </div>`;
    
    if (invoices.length === 0) {
        html += '<p class="text-gray-400 text-center py-8">Nenhuma fatura encontrada</p>';
    } else {
        html += '<div class="overflow-x-auto"><table class="data-table">';
        html += '<thead><tr>';
        html += '<th>Nº Fatura</th>';
        html += '<th>Data</th>';
        html += '<th>Cliente</th>';
        html += '<th class="text-right">Líquido</th>';
        html += '<th class="text-right">IVA</th>';
        html += '<th class="text-right">Total</th>';
        html += '<th>Linhas</th>';
        html += '</tr></thead><tbody>';
        
        invoices.slice(0, 100).forEach(invoice => {
            html += '<tr>';
            html += `<td><span class="font-mono">${invoice.InvoiceNo || '-'}</span></td>`;
            html += `<td>${formatDate(invoice.InvoiceDate)}</td>`;
            html += `<td class="text-sm">${invoice.CustomerID || '-'}</td>`;
            html += `<td class="text-right">${formatCurrency(invoice.NetTotal || 0)}</td>`;
            html += `<td class="text-right">${formatCurrency(invoice.TaxPayable || 0)}</td>`;
            html += `<td class="text-right font-semibold">${formatCurrency(invoice.GrossTotal || 0)}</td>`;
            html += `<td class="text-center"><span class="badge badge-info">${invoice.lineCount || 0}</span></td>`;
            html += '</tr>';
        });
        
        html += '</tbody></table></div>';
        
        if (invoices.length > 100) {
            html += `<p class="text-center text-gray-400 mt-4 text-sm">Mostrando primeiras 100 de ${invoices.length} faturas</p>`;
        }
    }
    
    document.getElementById('invoicesModalContent').innerHTML = html;
}

function loadCustomersModal() {
    const customers = currentData?.masterFiles?.customers || [];
    
    let html = `<div class="mb-4">
        <div class="text-lg font-semibold">Total: ${customers.length} clientes</div>
    </div>`;
    
    if (customers.length === 0) {
        html += '<p class="text-gray-400 text-center py-8">Nenhum cliente encontrado</p>';
    } else {
        html += '<div class="overflow-x-auto"><table class="data-table">';
        html += '<thead><tr>';
        html += '<th>Código</th>';
        html += '<th>Nome</th>';
        html += '<th>NIF</th>';
        html += '<th>Cidade</th>';
        html += '<th>País</th>';
        html += '</tr></thead><tbody>';
        
        customers.slice(0, 100).forEach(customer => {
            html += '<tr>';
            html += `<td><span class="font-mono">${customer.CustomerID || '-'}</span></td>`;
            html += `<td class="font-semibold">${customer.CompanyName || customer.AccountID || '-'}</td>`;
            html += `<td class="font-mono">${customer.CustomerTaxID || '-'}</td>`;
            html += `<td>${customer.City || '-'}</td>`;
            html += `<td>${customer.Country || '-'}</td>`;
            html += '</tr>';
        });
        
        html += '</tbody></table></div>';
        
        if (customers.length > 100) {
            html += `<p class="text-center text-gray-400 mt-4 text-sm">Mostrando primeiros 100 de ${customers.length} clientes</p>`;
        }
    }
    
    document.getElementById('customersModalContent').innerHTML = html;
}

function loadProductsModal() {
    const products = currentData?.masterFiles?.products || [];
    
    let html = `<div class="mb-4">
        <div class="text-lg font-semibold">Total: ${products.length} produtos/serviços</div>
    </div>`;
    
    if (products.length === 0) {
        html += '<p class="text-gray-400 text-center py-8">Nenhum produto encontrado</p>';
    } else {
        html += '<div class="overflow-x-auto"><table class="data-table">';
        html += '<thead><tr>';
        html += '<th>Código</th>';
        html += '<th>Descrição</th>';
        html += '<th>Tipo</th>';
        html += '<th>Unidade</th>';
        html += '</tr></thead><tbody>';
        
        products.slice(0, 100).forEach(product => {
            const type = product.ProductType === 'P' ? 'Produto' : 
                        product.ProductType === 'S' ? 'Serviço' : 
                        product.ProductType || '-';
            const badge = product.ProductType === 'P' ? 'badge-info' : 'badge-warning';
            
            html += '<tr>';
            html += `<td><span class="font-mono">${product.ProductCode || '-'}</span></td>`;
            html += `<td>${product.ProductDescription || '-'}</td>`;
            html += `<td><span class="badge ${badge}">${type}</span></td>`;
            html += `<td>${product.UnitOfMeasure || '-'}</td>`;
            html += '</tr>';
        });
        
        html += '</tbody></table></div>';
        
        if (products.length > 100) {
            html += `<p class="text-center text-gray-400 mt-4 text-sm">Mostrando primeiros 100 de ${products.length} produtos</p>`;
        }
    }
    
    document.getElementById('productsModalContent').innerHTML = html;
}

function loadTaxesModal() {
    const taxes = currentData?.masterFiles?.taxes || [];
    
    let html = `<div class="mb-4">
        <div class="text-lg font-semibold">Total: ${taxes.length} impostos</div>
    </div>`;
    
    if (taxes.length === 0) {
        html += '<p class="text-gray-400 text-center py-8">Nenhum imposto encontrado</p>';
    } else {
        html += '<div class="overflow-x-auto"><table class="data-table">';
        html += '<thead><tr>';
        html += '<th>Tipo</th>';
        html += '<th>Código</th>';
        html += '<th>Descrição</th>';
        html += '<th class="text-right">Taxa (%)</th>';
        html += '<th>País/Região</th>';
        html += '</tr></thead><tbody>';
        
        taxes.forEach(tax => {
            html += '<tr>';
            html += `<td><span class="badge badge-info">${tax.TaxType || '-'}</span></td>`;
            html += `<td><span class="font-mono">${tax.TaxCode || '-'}</span></td>`;
            html += `<td>${tax.Description || '-'}</td>`;
            html += `<td class="text-right font-semibold">${tax.TaxPercentage || 0}%</td>`;
            html += `<td>${tax.TaxCountryRegion || '-'}</td>`;
            html += '</tr>';
        });
        
        html += '</tbody></table></div>';
    }
    
    document.getElementById('taxesModalContent').innerHTML = html;
}

function clearForm() {
    selectedFile = null;
    
    const uploadZone = document.getElementById('uploadZone');
    uploadZone.innerHTML = `
        <input type="file" id="fileInput" accept=".xml,.zip" class="hidden">
        <i class="fas fa-cloud-upload-alt text-6xl mb-4" style="color: var(--gold);"></i>
        <h3 class="text-xl font-semibold mb-2">Arraste o arquivo SAF-T aqui</h3>
        <p class="text-gray-400 mb-4">ou clique para selecionar</p>
        <p class="text-sm text-gray-500">Formatos: XML, ZIP (máx. 50MB)</p>
    `;
    
    // Reinicializar os event listeners do upload
    initUpload();
    
    document.getElementById('processBtn').classList.add('hidden');
    document.getElementById('resultsSection').classList.add('hidden');
    document.getElementById('progressBar').classList.add('hidden');
    currentJobId = null;
    currentData = null;
    log('Form cleared');
}

// Initialize
document.addEventListener('DOMContentLoaded', () => {
    log('App initialized - Modal version');
    initUpload();
    
    // Check health
    fetch('/health')
        .then(r => r.json())
        .then(data => log('Health check', data))
        .catch(e => log('Health check failed', e));
});

