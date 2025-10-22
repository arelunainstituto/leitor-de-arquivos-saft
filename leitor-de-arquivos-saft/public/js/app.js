// SAF-T Import Application - Versão 2.0 Completa
class SAFTImportApp {
    constructor() {
        this.apiBase = window.location.origin;
        this.currentJobId = null;
        this.currentJobData = null;
        this.jobs = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.checkServerStatus();
        this.loadJobs();
        this.initDebugPanel();
        // Auto-refresh a cada 30 segundos
        setInterval(() => {
            this.checkServerStatus();
            if (this.currentJobId) {
                this.checkJobStatus(this.currentJobId);
            }
        }, 30000);
    }

    // ========== DEBUG PANEL ==========
    initDebugPanel() {
        this.debugLog('🚀 Aplicação iniciada');
        this.debugStatus('Sistema inicializado');
        this.updateDebugElements();
    }

    debugLog(message) {
        const debugLog = document.getElementById('debugLog');
        if (!debugLog) return;
        
        const timestamp = new Date().toLocaleTimeString('pt-PT');
        const logEntry = `[${timestamp}] ${message}`;
        
        debugLog.innerHTML = logEntry + '<br>' + debugLog.innerHTML;
        
        // Limitar a 50 linhas
        const lines = debugLog.innerHTML.split('<br>');
        if (lines.length > 50) {
            debugLog.innerHTML = lines.slice(0, 50).join('<br>');
        }
    }

    debugStatus(status) {
        const debugStatus = document.getElementById('debugStatus');
        if (debugStatus) {
            debugStatus.innerHTML = `<span class="text-green-400">✓</span> ${status}`;
        }
        this.debugLog(`STATUS: ${status}`);
    }

    debugUpload(filename, size) {
        const debugUpload = document.getElementById('debugUpload');
        if (debugUpload) {
            debugUpload.innerHTML = `
                <div><strong>Arquivo:</strong> ${filename}</div>
                <div><strong>Tamanho:</strong> ${this.formatFileSize(size)}</div>
            `;
        }
        this.debugLog(`📤 Upload: ${filename} (${this.formatFileSize(size)})`);
    }

    debugResponse(response) {
        const debugResponse = document.getElementById('debugResponse');
        if (debugResponse) {
            debugResponse.innerHTML = `<pre>${JSON.stringify(response, null, 2)}</pre>`;
        }
        this.debugLog(`📡 Resposta: ${JSON.stringify(response)}`);
    }

    updateDebugElements() {
        const debugElements = document.getElementById('debugElements');
        if (!debugElements) return;
        
        const resultsSection = document.getElementById('resultsSection');
        const resultsContent = document.getElementById('resultsContent');
        const uploadForm = document.getElementById('uploadForm');
        
        debugElements.innerHTML = `
            <div><strong>resultsSection:</strong> ${resultsSection ? '✓ Existe' : '✗ NÃO existe'}</div>
            <div><strong>resultsContent:</strong> ${resultsContent ? '✓ Existe' : '✗ NÃO existe'}</div>
            <div><strong>uploadForm:</strong> ${uploadForm ? '✓ Existe' : '✗ NÃO existe'}</div>
            <div><strong>resultsSection.hidden:</strong> ${resultsSection ? (resultsSection.classList.contains('hidden') ? 'SIM' : 'NÃO') : 'N/A'}</div>
        `;
    }

    setupEventListeners() {
        // Form e upload
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('fileInput');
        const uploadForm = document.getElementById('uploadForm');

        uploadZone.addEventListener('click', () => fileInput.click());
        uploadZone.addEventListener('dragover', this.handleDragOver.bind(this));
        uploadZone.addEventListener('dragleave', this.handleDragLeave.bind(this));
        uploadZone.addEventListener('drop', this.handleDrop.bind(this));
        fileInput.addEventListener('change', this.handleFileSelect.bind(this));
        uploadForm.addEventListener('submit', this.handleSubmit.bind(this));

        // Botões
        document.getElementById('clearFormBtn').addEventListener('click', () => this.clearForm());
        document.getElementById('refreshJobs').addEventListener('click', () => this.loadJobs());
        document.getElementById('filterCompany').addEventListener('change', (e) => this.filterJobs(e.target.value));
        
        // Export buttons
        document.getElementById('exportJSONBtn').addEventListener('click', () => this.exportData('json'));
        document.getElementById('exportCSVBtn').addEventListener('click', () => this.exportData('csv'));
    }

    // ========== Status do Servidor ==========
    async checkServerStatus() {
        try {
            const response = await fetch(`${this.apiBase}/health`);
            const data = await response.json();
            
            document.getElementById('serverStatus').textContent = 'Online';
            document.getElementById('serverStatus').className = 'text-green-400 text-sm font-medium';
            document.getElementById('systemVersion').textContent = data.version || '1.0.0';
        } catch (error) {
            document.getElementById('serverStatus').textContent = 'Offline';
            document.getElementById('serverStatus').className = 'text-red-400 text-sm font-medium';
            console.error('Server status check failed:', error);
        }
    }

    // ========== Drag & Drop ==========
    handleDragOver(e) {
        e.preventDefault();
        document.getElementById('uploadZone').classList.add('dragover');
    }

    handleDragLeave(e) {
        e.preventDefault();
        document.getElementById('uploadZone').classList.remove('dragover');
    }

    handleDrop(e) {
        e.preventDefault();
        document.getElementById('uploadZone').classList.remove('dragover');
        
        const files = e.dataTransfer.files;
        if (files.length > 0) {
            document.getElementById('fileInput').files = files;
            this.updateUploadZone(files[0]);
        }
    }

    handleFileSelect(e) {
        const file = e.target.files[0];
        if (file) {
            this.updateUploadZone(file);
        }
    }

    updateUploadZone(file) {
        const uploadContent = document.getElementById('uploadContent');
        const fileSize = this.formatFileSize(file.size);
        const fileType = file.name.endsWith('.zip') ? 'ZIP' : 'XML';
        const icon = file.name.endsWith('.zip') ? 'fa-file-archive' : 'fa-file-code';
        
        uploadContent.innerHTML = `
            <i class="fas ${icon} text-6xl text-green-500 mb-4"></i>
            <h3 class="text-xl font-semibold mb-2">${file.name}</h3>
            <div class="flex items-center justify-center space-x-4 text-gray-400">
                <span><i class="fas fa-file mr-2"></i>${fileType}</span>
                <span><i class="fas fa-hdd mr-2"></i>${fileSize}</span>
            </div>
            <p class="text-sm text-green-400 mt-4">✓ Arquivo selecionado - pronto para processar</p>
        `;
    }

    // ========== Submit Form ==========
    async handleSubmit(e) {
        e.preventDefault();
        
        const fileInput = document.getElementById('fileInput');
        
        if (!fileInput.files[0]) {
            this.showToast('Selecione um arquivo SAF-T', 'error');
            return;
        }

        const formData = new FormData();
        formData.append('file', fileInput.files[0]);

        // DEBUG: Informações do arquivo
        this.debugUpload(fileInput.files[0].name, fileInput.files[0].size);
        this.debugStatus('Enviando arquivo para a API...');

        try {
            this.setLoading(true);
            this.showProgress(0, 'Enviando arquivo...');
            
            console.log('📤 Enviando arquivo para:', `${this.apiBase}/api/saft/import`);
            this.debugLog(`📤 Enviando para: ${this.apiBase}/api/saft/import`);
            
            const response = await fetch(`${this.apiBase}/api/saft/import`, {
                method: 'POST',
                body: formData
            });

            console.log('📡 Resposta recebida:', response.status);
            this.debugLog(`📡 Status HTTP: ${response.status}`);
            this.debugStatus(`Resposta recebida: ${response.status}`);
            
            const result = await response.json();
            console.log('📊 Resultado:', result);
            this.debugResponse(result);
            
            if (result.success) {
                this.showProgress(100, 'Processamento concluído!');
                this.showToast('Arquivo processado com sucesso!', 'success');
                this.currentJobId = result.data.jobId;
                this.currentJobData = result.data;
                
                console.log('✅ Chamando displayResults com:', result.data);
                this.debugLog('✅ Chamando displayResults()');
                this.debugStatus('Exibindo resultados na interface...');
                
                // Mostrar resultados
                this.displayResults(result.data);
                
                this.debugLog('✅ displayResults() completado');
                this.updateDebugElements();
                
                // Recarregar histórico
                setTimeout(() => this.loadJobs(), 1000);
                
            } else {
                this.debugLog(`❌ Erro: ${result.error || 'Desconhecido'}`);
                this.debugStatus(`Erro: ${result.error || 'Erro desconhecido'}`);
                throw new Error(result.error || 'Erro ao processar arquivo');
            }
        } catch (error) {
            console.error('❌ Upload error:', error);
            this.debugLog(`❌ ERRO: ${error.message}`);
            this.debugStatus(`ERRO: ${error.message}`);
            this.showToast(error.message || 'Erro ao processar arquivo', 'error');
        } finally {
            this.setLoading(false);
            setTimeout(() => this.hideProgress(), 2000);
        }
    }

    // ========== Exibir Resultados Completos ==========
    displayResults(data) {
        console.log('🎨 displayResults iniciado com data:', data);
        this.debugLog('🎨 displayResults() iniciado');
        
        const resultsSection = document.getElementById('resultsSection');
        const resultsContent = document.getElementById('resultsContent');
        
        if (!resultsSection || !resultsContent) {
            console.error('❌ Elementos não encontrados!', {
                resultsSection: !!resultsSection,
                resultsContent: !!resultsContent
            });
            this.debugLog('❌ ERRO: Elementos HTML não encontrados!');
            this.debugStatus('ERRO: Elementos HTML não encontrados');
            return;
        }
        
        console.log('✅ Elementos encontrados, gerando HTML...');
        this.debugLog('✅ Elementos HTML encontrados, gerando conteúdo...');
        
        // 1. METAINFORMAÇÕES
        const metaInfo = `
            <div class="bg-gray-700 rounded-xl p-6 mb-6">
                <h3 class="text-xl font-bold mb-4 flex items-center">
                    <i class="fas fa-info-circle text-yellow-500 mr-3"></i>
                    Metainformações do Arquivo
                </h3>
                <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                    <div class="bg-gray-800 rounded-lg p-4">
                        <div class="text-xs text-gray-400 mb-1">Job ID</div>
                        <div class="font-mono text-sm">${data.jobId}</div>
                    </div>
                    <div class="bg-gray-800 rounded-lg p-4">
                        <div class="text-xs text-gray-400 mb-1">Arquivo</div>
                        <div class="font-semibold truncate" title="${data.filename}">${data.filename}</div>
                    </div>
                    <div class="bg-gray-800 rounded-lg p-4">
                        <div class="text-xs text-gray-400 mb-1">Empresa</div>
                        <div class="font-semibold">${data.companyName || this.getCompanyName(data.companyCode)}</div>
                        ${data.companyCode ? `<div class="text-xs text-gray-500 mt-1">(${data.companyCode})</div>` : ''}
                    </div>
                    <div class="bg-gray-800 rounded-lg p-4">
                        <div class="text-xs text-gray-400 mb-1">Período</div>
                        <div class="font-semibold">${this.formatPeriod(data.periodLabel)}</div>
                    </div>
                    <div class="bg-gray-800 rounded-lg p-4">
                        <div class="text-xs text-gray-400 mb-1">Data Processamento</div>
                        <div class="font-semibold">${this.formatDateTime(new Date())}</div>
                    </div>
                    <div class="bg-gray-800 rounded-lg p-4">
                        <div class="text-xs text-gray-400 mb-1">Tamanho</div>
                        <div class="font-semibold">${this.formatFileSize(data.stats.fileSize)}</div>
                    </div>
                    <div class="bg-gray-800 rounded-lg p-4">
                        <div class="text-xs text-gray-400 mb-1">Formato</div>
                        <div class="font-semibold">${data.filename.endsWith('.zip') ? 'ZIP' : 'XML'}</div>
                    </div>
                    <div class="bg-gray-800 rounded-lg p-4">
                        <div class="text-xs text-gray-400 mb-1">Status</div>
                        <div class="flex items-center">
                            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${this.getStatusClass(data.status)}">
                                <i class="fas fa-check-circle mr-1"></i>
                                ${this.getStatusText(data.status)}
                            </span>
                        </div>
                    </div>
                    <div class="bg-gray-800 rounded-lg p-4">
                        <div class="text-xs text-gray-400 mb-1">Problemas</div>
                        <div class="flex items-center space-x-3">
                            <span class="text-red-400"><i class="fas fa-exclamation-circle mr-1"></i>${data.stats.errors || 0}</span>
                            <span class="text-yellow-400"><i class="fas fa-exclamation-triangle mr-1"></i>${data.stats.warnings || 0}</span>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 2. INDICADORES-CHAVE (KPIs)
        const kpis = `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <div class="stat-card rounded-xl p-6 text-center">
                    <div class="text-5xl mb-4">
                        <i class="fas fa-file-invoice text-blue-500"></i>
                    </div>
                    <div class="text-4xl font-bold mb-2">${data.stats.totalInvoices || 0}</div>
                    <div class="text-gray-400 text-sm">Total de Faturas</div>
                </div>
                
                <div class="stat-card rounded-xl p-6 text-center">
                    <div class="text-5xl mb-4">
                        <i class="fas fa-list text-green-500"></i>
                    </div>
                    <div class="text-4xl font-bold mb-2">${data.stats.totalLines || 0}</div>
                    <div class="text-gray-400 text-sm">Linhas de Detalhe</div>
                </div>
                
                <div class="stat-card rounded-xl p-6 text-center">
                    <div class="text-5xl mb-4">
                        <i class="fas fa-euro-sign text-yellow-500"></i>
                    </div>
                    <div class="text-4xl font-bold mb-2">${this.formatCurrency(data.stats.totalVATAmount)}</div>
                    <div class="text-gray-400 text-sm">Total de IVA</div>
                </div>
                
                <div class="stat-card rounded-xl p-6 text-center">
                    <div class="text-5xl mb-4">
                        <i class="fas fa-clock text-purple-500"></i>
                    </div>
                    <div class="text-4xl font-bold mb-2">${data.stats.processingTime ? data.stats.processingTime.toFixed(2) : '0.00'}s</div>
                    <div class="text-gray-400 text-sm">Tempo Processamento</div>
                </div>
            </div>
        `;

        // 3. SCORE DE QUALIDADE
        const validationScore = data.stats.validationScore || 100;
        const scoreColor = validationScore >= 90 ? 'text-green-500' : validationScore >= 70 ? 'text-yellow-500' : 'text-red-500';
        
        const scoreSection = `
            <div class="bg-gray-700 rounded-xl p-6 mb-6">
                <h3 class="text-xl font-bold mb-6 flex items-center">
                    <i class="fas fa-award text-yellow-500 mr-3"></i>
                    Score de Validação
                </h3>
                <div class="flex items-center justify-center">
                    <div class="score-circle">
                        <svg width="120" height="120">
                            <defs>
                                <linearGradient id="scoreGradient" x1="0%" y1="0%" x2="100%" y2="100%">
                                    <stop offset="0%" stop-color="#D4AF37" />
                                    <stop offset="100%" stop-color="#E6C757" />
                                </linearGradient>
                            </defs>
                            <circle class="score-circle-bg" cx="60" cy="60" r="52"></circle>
                            <circle class="score-circle-progress" cx="60" cy="60" r="52"
                                    stroke-dasharray="${2 * Math.PI * 52}"
                                    stroke-dashoffset="${2 * Math.PI * 52 * (1 - validationScore / 100)}"></circle>
                        </svg>
                        <div class="absolute inset-0 flex items-center justify-center">
                            <div class="text-center">
                                <div class="text-3xl font-bold ${scoreColor}">${validationScore}</div>
                                <div class="text-xs text-gray-400">pontos</div>
                            </div>
                        </div>
                    </div>
                    <div class="ml-8 flex-1">
                        <div class="space-y-3">
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-400">Qualidade</span>
                                <span class="font-semibold ${scoreColor}">${this.getQualityText(validationScore)}</span>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-400">Erros Críticos</span>
                                <span class="font-semibold text-red-400">${data.stats.errors || 0}</span>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-400">Avisos</span>
                                <span class="font-semibold text-yellow-400">${data.stats.warnings || 0}</span>
                            </div>
                            <div class="flex items-center justify-between">
                                <span class="text-sm text-gray-400">Modo</span>
                                <span class="text-xs px-2 py-1 rounded ${data.developmentMode ? 'bg-yellow-900 text-yellow-300' : 'bg-green-900 text-green-300'}">
                                    ${data.developmentMode ? 'Desenvolvimento' : 'Produção'}
                                </span>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // 4. AVISOS E ERROS (se houver)
        const issuesSection = (data.stats.errors > 0 || data.stats.warnings > 0) ? `
            <div class="bg-gray-700 rounded-xl p-6 mb-6">
                <h3 class="text-xl font-bold mb-4 flex items-center">
                    <i class="fas fa-exclamation-triangle text-yellow-500 mr-3"></i>
                    Avisos e Erros
                </h3>
                ${data.stats.errors > 0 ? `
                    <div class="mb-4">
                        <div class="flex items-center mb-2">
                            <span class="error-badge text-white px-3 py-1 rounded-full text-xs font-bold mr-2">ERROS</span>
                            <span class="text-sm text-gray-400">${data.stats.errors} erro(s) encontrado(s)</span>
                        </div>
                        <div class="bg-red-900 bg-opacity-20 border border-red-500 rounded-lg p-4 text-sm text-red-300">
                            <i class="fas fa-times-circle mr-2"></i>
                            Erros críticos detectados. Revise o arquivo SAF-T para correções.
                        </div>
                    </div>
                ` : ''}
                ${data.stats.warnings > 0 ? `
                    <div>
                        <div class="flex items-center mb-2">
                            <span class="warning-badge text-white px-3 py-1 rounded-full text-xs font-bold mr-2">AVISOS</span>
                            <span class="text-sm text-gray-400">${data.stats.warnings} aviso(s) encontrado(s)</span>
                        </div>
                        <div class="bg-yellow-900 bg-opacity-20 border border-yellow-500 rounded-lg p-4 text-sm text-yellow-300">
                            <i class="fas fa-exclamation-triangle mr-2"></i>
                            Avisos de qualidade detectados. Recomenda-se revisão.
                        </div>
                    </div>
                ` : ''}
            </div>
        ` : '';

        resultsContent.innerHTML = metaInfo + kpis + scoreSection + issuesSection;
        resultsSection.classList.remove('hidden');
        
        console.log('✨ Resultados básicos exibidos! Carregando dados detalhados...');
        this.debugLog('✨ HTML inserido, removendo classe hidden...');
        
        // Carregar dados detalhados
        await this.loadDetailedData(data.jobId);
        
        // Scroll suave até os resultados
        resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
        
        console.log('🎉 displayResults completado com sucesso!');
        this.debugLog('🎉 displayResults() completado com SUCESSO!');
        this.debugStatus('✅ Resultados exibidos com sucesso!');
    }

    // ========== Carregar Dados Detalhados ==========
    async loadDetailedData(jobId) {
        try {
            console.log(`📊 Carregando dados detalhados para job ${jobId}...`);
            
            // Buscar dados de diferentes endpoints
            const [header, masterFiles, documents] = await Promise.all([
                fetch(`${this.apiBase}/api/saft/${jobId}/header`).then(r => r.json()),
                fetch(`${this.apiBase}/api/saft/${jobId}/master-files`).then(r => r.json()),
                fetch(`${this.apiBase}/api/saft/${jobId}/documents`).then(r => r.json())
            ]);
            
            console.log('📊 Dados recebidos:', { header, masterFiles, documents });
            
            // Adicionar seções detalhadas ao DOM
            const resultsContent = document.getElementById('resultsContent');
            const detailedHTML = this.buildDetailedSections(header.data, masterFiles.data, documents.data);
            resultsContent.innerHTML += detailedHTML;
            
            console.log('✅ Dados detalhados carregados!');
        } catch (error) {
            console.error('❌ Erro ao carregar dados detalhados:', error);
        }
    }

    buildDetailedSections(header, masterFiles, documents) {
        return `
            <!-- Dados da Empresa -->
            <div class="bg-gradient-to-br from-gray-700 to-gray-800 rounded-2xl p-8 mb-6 shadow-xl">
                <h3 class="text-2xl font-bold mb-6 flex items-center text-yellow-400">
                    <i class="fas fa-building mr-3"></i>
                    Dados da Empresa (Folha de Rosto)
                </h3>
                ${this.buildCompanyData(header)}
            </div>
            
            <!-- Clientes -->
            <div class="bg-gradient-to-br from-gray-700 to-gray-800 rounded-2xl p-8 mb-6 shadow-xl">
                <h3 class="text-2xl font-bold mb-6 flex items-center text-blue-400">
                    <i class="fas fa-users mr-3"></i>
                    Clientes (${masterFiles?.customers?.length || 0})
                </h3>
                ${this.buildCustomersTable(masterFiles?.customers)}
            </div>
            
            <!-- Produtos -->
            <div class="bg-gradient-to-br from-gray-700 to-gray-800 rounded-2xl p-8 mb-6 shadow-xl">
                <h3 class="text-2xl font-bold mb-6 flex items-center text-green-400">
                    <i class="fas fa-box mr-3"></i>
                    Produtos e Serviços (${masterFiles?.products?.length || 0})
                </h3>
                ${this.buildProductsTable(masterFiles?.products)}
            </div>
            
            <!-- Impostos -->
            <div class="bg-gradient-to-br from-gray-700 to-gray-800 rounded-2xl p-8 mb-6 shadow-xl">
                <h3 class="text-2xl font-bold mb-6 flex items-center text-purple-400">
                    <i class="fas fa-percentage mr-3"></i>
                    Impostos (${masterFiles?.taxes?.length || 0})
                </h3>
                ${this.buildTaxesTable(masterFiles?.taxes)}
            </div>
            
            <!-- Faturas -->
            <div class="bg-gradient-to-br from-gray-700 to-gray-800 rounded-2xl p-8 mb-6 shadow-xl">
                <h3 class="text-2xl font-bold mb-6 flex items-center text-red-400">
                    <i class="fas fa-file-invoice mr-3"></i>
                    Faturas (${documents?.invoices?.length || 0})
                </h3>
                ${this.buildInvoicesTable(documents?.invoices)}
            </div>
        `;
    }

    buildCompanyData(header) {
        if (!header) return '<p class="text-gray-400">Dados não disponíveis</p>';
        
        return `
            <div class="grid grid-cols-2 gap-6 text-sm">
                <div class="space-y-3">
                    <div><span class="text-gray-400">Nome:</span> <span class="font-bold">${header.CompanyName || 'N/A'}</span></div>
                    <div><span class="text-gray-400">NIF:</span> <span class="font-bold">${header.TaxRegistrationNumber || 'N/A'}</span></div>
                    <div><span class="text-gray-400">Morada:</span> <span class="font-bold">${header.StreetName || 'N/A'}</span></div>
                    <div><span class="text-gray-400">Cidade:</span> <span class="font-bold">${header.City || 'N/A'}</span></div>
                    <div><span class="text-gray-400">Código Postal:</span> <span class="font-bold">${header.PostalCode || 'N/A'}</span></div>
                </div>
                <div class="space-y-3">
                    <div><span class="text-gray-400">Email:</span> <span class="font-bold">${header.Email || 'N/A'}</span></div>
                    <div><span class="text-gray-400">Telefone:</span> <span class="font-bold">${header.Telephone || 'N/A'}</span></div>
                    <div><span class="text-gray-400">Website:</span> <span class="font-bold">${header.Website || 'N/A'}</span></div>
                    <div><span class="text-gray-400">CAE:</span> <span class="font-bold">${header.CAE || 'N/A'}</span></div>
                </div>
            </div>
        `;
    }

    buildCustomersTable(customers) {
        if (!customers || customers.length === 0) {
            return '<p class="text-gray-400">Nenhum cliente encontrado</p>';
        }
        
        const rows = customers.slice(0, 10).map(customer => `
            <tr class="border-b border-gray-600 hover:bg-gray-700 transition-colors">
                <td class="px-4 py-3">${customer.CustomerID || ''}</td>
                <td class="px-4 py-3 font-semibold">${customer.CompanyName || ''}</td>
                <td class="px-4 py-3">${customer.CustomerTaxID || ''}</td>
                <td class="px-4 py-3 text-sm text-gray-400">${customer.Email || ''}</td>
                <td class="px-4 py-3 text-sm text-gray-400">${customer.Telephone || ''}</td>
            </tr>
        `).join('');
        
        return `
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                    <thead class="bg-gray-800 text-xs uppercase">
                        <tr>
                            <th class="px-4 py-3">ID</th>
                            <th class="px-4 py-3">Nome</th>
                            <th class="px-4 py-3">NIF</th>
                            <th class="px-4 py-3">Email</th>
                            <th class="px-4 py-3">Telefone</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
                ${customers.length > 10 ? `<p class="text-center text-gray-400 mt-4 text-sm">Mostrando 10 de ${customers.length} clientes</p>` : ''}
            </div>
        `;
    }

    buildProductsTable(products) {
        if (!products || products.length === 0) {
            return '<p class="text-gray-400">Nenhum produto encontrado</p>';
        }
        
        const rows = products.slice(0, 10).map(product => `
            <tr class="border-b border-gray-600 hover:bg-gray-700 transition-colors">
                <td class="px-4 py-3">${product.ProductCode || ''}</td>
                <td class="px-4 py-3 font-semibold">${product.ProductDescription || ''}</td>
                <td class="px-4 py-3">${product.ProductType || ''}</td>
                <td class="px-4 py-3">${product.UnitOfMeasure || ''}</td>
            </tr>
        `).join('');
        
        return `
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                    <thead class="bg-gray-800 text-xs uppercase">
                        <tr>
                            <th class="px-4 py-3">Código</th>
                            <th class="px-4 py-3">Descrição</th>
                            <th class="px-4 py-3">Tipo</th>
                            <th class="px-4 py-3">Unidade</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
                ${products.length > 10 ? `<p class="text-center text-gray-400 mt-4 text-sm">Mostrando 10 de ${products.length} produtos</p>` : ''}
            </div>
        `;
    }

    buildTaxesTable(taxes) {
        if (!taxes || taxes.length === 0) {
            return '<p class="text-gray-400">Nenhum imposto encontrado</p>';
        }
        
        const rows = taxes.map(tax => `
            <tr class="border-b border-gray-600 hover:bg-gray-700 transition-colors">
                <td class="px-4 py-3">${tax.TaxType || ''}</td>
                <td class="px-4 py-3 font-semibold">${tax.TaxCode || ''}</td>
                <td class="px-4 py-3">${tax.TaxPercentage || ''}%</td>
                <td class="px-4 py-3 text-sm text-gray-400">${tax.Description || ''}</td>
            </tr>
        `).join('');
        
        return `
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                    <thead class="bg-gray-800 text-xs uppercase">
                        <tr>
                            <th class="px-4 py-3">Tipo</th>
                            <th class="px-4 py-3">Código</th>
                            <th class="px-4 py-3">Taxa</th>
                            <th class="px-4 py-3">Descrição</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
            </div>
        `;
    }

    buildInvoicesTable(invoices) {
        if (!invoices || invoices.length === 0) {
            return '<p class="text-gray-400">Nenhuma fatura encontrada</p>';
        }
        
        const rows = invoices.slice(0, 20).map(invoice => `
            <tr class="border-b border-gray-600 hover:bg-gray-700 transition-colors cursor-pointer"
                onclick="app.showInvoiceDetail('${invoice.InvoiceNo}')">
                <td class="px-4 py-3 font-mono">${invoice.InvoiceNo || ''}</td>
                <td class="px-4 py-3">${invoice.InvoiceDate || ''}</td>
                <td class="px-4 py-3">${invoice.InvoiceType || ''}</td>
                <td class="px-4 py-3">${invoice.CustomerID || ''}</td>
                <td class="px-4 py-3 text-right">${this.formatCurrency(invoice.NetTotal)}</td>
                <td class="px-4 py-3 text-right">${this.formatCurrency(invoice.TaxPayable)}</td>
                <td class="px-4 py-3 text-right font-bold">${this.formatCurrency(invoice.GrossTotal)}</td>
                <td class="px-4 py-3 text-center">
                    <span class="inline-flex items-center px-2 py-1 rounded-full text-xs ${
                        invoice.Line?.length > 5 ? 'bg-blue-600' : 'bg-gray-600'
                    }">
                        ${invoice.Line?.length || 0} linhas
                    </span>
                </td>
            </tr>
        `).join('');
        
        return `
            <div class="overflow-x-auto">
                <table class="w-full text-left text-sm">
                    <thead class="bg-gray-800 text-xs uppercase">
                        <tr>
                            <th class="px-4 py-3">Nº Fatura</th>
                            <th class="px-4 py-3">Data</th>
                            <th class="px-4 py-3">Tipo</th>
                            <th class="px-4 py-3">Cliente</th>
                            <th class="px-4 py-3 text-right">Líquido</th>
                            <th class="px-4 py-3 text-right">IVA</th>
                            <th class="px-4 py-3 text-right">Total</th>
                            <th class="px-4 py-3 text-center">Linhas</th>
                        </tr>
                    </thead>
                    <tbody>${rows}</tbody>
                </table>
                ${invoices.length > 20 ? `<p class="text-center text-gray-400 mt-4 text-sm">Mostrando 20 de ${invoices.length} faturas</p>` : ''}
            </div>
        `;
    }

    showInvoiceDetail(invoiceNo) {
        alert(`Detalhes da fatura ${invoiceNo} - Em desenvolvimento`);
    }

    // ========== Carregar Histórico de Jobs ==========
    async loadJobs() {
        try {
            const response = await fetch(`${this.apiBase}/api/saft/jobs`);
            const result = await response.json();
            
            if (result.success && result.data) {
                this.jobs = result.data.jobs || [];
                this.renderJobs(this.jobs);
            } else {
                this.renderJobs([]);
            }
        } catch (error) {
            console.error('Error loading jobs:', error);
            this.renderJobs([]);
        }
    }

    renderJobs(jobs) {
        const container = document.getElementById('jobsContainer');
        
        if (!jobs || jobs.length === 0) {
            container.innerHTML = `
                <div class="text-center py-12 text-gray-400">
                    <i class="fas fa-inbox text-5xl mb-4"></i>
                    <p class="text-lg">Nenhum processamento encontrado</p>
                    <p class="text-sm mt-2">Faça o upload de um arquivo SAF-T para começar</p>
                </div>
            `;
            return;
        }

        const jobsHTML = jobs.map(job => `
            <div class="bg-gray-700 rounded-xl p-6 mb-4 hover:bg-gray-600 transition-colors cursor-pointer" 
                 onclick="app.showJobDetail('${job.jobId}')">
                <div class="flex items-center justify-between mb-4">
                    <div class="flex-1">
                        <div class="flex items-center space-x-3 mb-2">
                            <h4 class="font-bold text-lg">${job.filename}</h4>
                            <span class="inline-flex items-center px-3 py-1 rounded-full text-xs font-medium ${this.getStatusClass(job.status)}">
                                ${this.getStatusText(job.status)}
                            </span>
                        </div>
                        <div class="flex items-center space-x-4 text-sm text-gray-400">
                            <span><i class="fas fa-building mr-2"></i>${this.getCompanyName(job.companyCode)}</span>
                            <span><i class="fas fa-calendar mr-2"></i>${this.formatPeriod(job.periodLabel)}</span>
                            <span><i class="fas fa-clock mr-2"></i>${this.formatDateTime(job.createdAt)}</span>
                        </div>
                    </div>
                    <div class="text-right">
                        <button class="bg-yellow-600 hover:bg-yellow-500 text-white px-4 py-2 rounded-lg text-sm transition-colors">
                            <i class="fas fa-eye mr-2"></i>Ver Detalhes
                        </button>
                    </div>
                </div>
                
                ${job.stats ? `
                    <div class="grid grid-cols-4 gap-4 text-center text-sm">
                        <div class="bg-gray-800 rounded-lg p-3">
                            <div class="font-bold text-blue-400">${job.stats.totalInvoices || 0}</div>
                            <div class="text-xs text-gray-400">Faturas</div>
                        </div>
                        <div class="bg-gray-800 rounded-lg p-3">
                            <div class="font-bold text-green-400">${job.stats.totalLines || 0}</div>
                            <div class="text-xs text-gray-400">Linhas</div>
                        </div>
                        <div class="bg-gray-800 rounded-lg p-3">
                            <div class="font-bold text-yellow-400">${this.formatCurrency(job.stats.totalVATAmount)}</div>
                            <div class="text-xs text-gray-400">IVA</div>
                        </div>
                        <div class="bg-gray-800 rounded-lg p-3">
                            <div class="font-bold ${job.stats.errors > 0 ? 'text-red-400' : 'text-gray-400'}">${job.stats.errors || 0}/${job.stats.warnings || 0}</div>
                            <div class="text-xs text-gray-400">Erros/Avisos</div>
                        </div>
                    </div>
                ` : ''}
            </div>
        `).join('');

        container.innerHTML = jobsHTML;
    }

    filterJobs(companyCode) {
        if (!companyCode) {
            this.renderJobs(this.jobs);
        } else {
            const filtered = this.jobs.filter(job => job.companyCode === companyCode);
            this.renderJobs(filtered);
        }
    }

    async showJobDetail(jobId) {
        // Implementar detalhes do job em modal
        this.showToast('Funcionalidade em desenvolvimento', 'info');
    }

    // ========== Export Functions ==========
    exportData(format) {
        if (!this.currentJobData) {
            this.showToast('Nenhum dado disponível para exportar', 'error');
            return;
        }

        if (format === 'json') {
            this.exportJSON();
        } else if (format === 'csv') {
            this.exportCSV();
        }
    }

    exportJSON() {
        const dataStr = JSON.stringify(this.currentJobData, null, 2);
        const blob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `saft-${this.currentJobData.jobId}.json`;
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('JSON exportado com sucesso!', 'success');
    }

    exportCSV() {
        const data = this.currentJobData;
        const csv = [
            ['Campo', 'Valor'],
            ['Job ID', data.jobId],
            ['Arquivo', data.filename],
            ['Empresa', this.getCompanyName(data.companyCode)],
            ['Período', data.periodLabel],
            ['Status', this.getStatusText(data.status)],
            ['Total Faturas', data.stats.totalInvoices || 0],
            ['Total Linhas', data.stats.totalLines || 0],
            ['Total IVA', data.stats.totalVATAmount || 0],
            ['Tempo Processamento', data.stats.processingTime || 0],
            ['Erros', data.stats.errors || 0],
            ['Avisos', data.stats.warnings || 0]
        ].map(row => row.join(',')).join('\n');

        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `saft-${data.jobId}.csv`;
        a.click();
        URL.revokeObjectURL(url);
        this.showToast('CSV exportado com sucesso!', 'success');
    }

    // ========== Helper Functions ==========
    clearForm() {
        document.getElementById('uploadForm').reset();
        document.getElementById('uploadContent').innerHTML = `
            <i class="fas fa-cloud-upload-alt text-6xl text-yellow-500 mb-4"></i>
            <h3 class="text-xl font-semibold mb-2">Arraste o arquivo SAF-T aqui</h3>
            <p class="text-gray-400 mb-4">ou clique para selecionar</p>
            <p class="text-sm text-gray-500">Formatos: XML, ZIP (máx. 50MB)</p>
        `;
        const resultsSection = document.getElementById('resultsSection');
        if (resultsSection) {
            resultsSection.classList.add('hidden');
        }
        this.showToast('Formulário limpo', 'info');
    }

    setLoading(loading) {
        const submitBtn = document.getElementById('submitBtn');
        submitBtn.disabled = loading;
        if (loading) {
            submitBtn.innerHTML = '<i class="fas fa-spinner fa-spin mr-2"></i>Processando...';
        } else {
            submitBtn.innerHTML = '<i class="fas fa-paper-plane mr-2"></i>Processar Arquivo SAF-T';
        }
    }

    showProgress(percent, text = 'Processando...') {
        const container = document.getElementById('progressContainer');
        const bar = document.getElementById('progressBar');
        const percentText = document.getElementById('progressPercent');
        const progressText = document.getElementById('progressText');
        
        container.classList.remove('hidden');
        bar.style.width = `${percent}%`;
        percentText.textContent = `${percent}%`;
        progressText.textContent = text;
    }

    hideProgress() {
        document.getElementById('progressContainer').classList.add('hidden');
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const iconMap = {
            success: 'fa-check-circle',
            error: 'fa-times-circle',
            warning: 'fa-exclamation-triangle',
            info: 'fa-info-circle'
        };
        const colorMap = {
            success: 'bg-green-600',
            error: 'bg-red-600',
            warning: 'bg-yellow-600',
            info: 'bg-blue-600'
        };
        
        const toast = document.createElement('div');
        toast.className = `${colorMap[type]} text-white px-6 py-4 rounded-lg shadow-2xl flex items-center space-x-3 fade-in`;
        toast.innerHTML = `
            <i class="fas ${iconMap[type]} text-xl"></i>
            <span class="font-medium">${message}</span>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(100%)';
            setTimeout(() => toast.remove(), 300);
        }, 5000);
    }

    formatFileSize(bytes) {
        if (!bytes) return '0 B';
        const k = 1024;
        const sizes = ['B', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return `${(bytes / Math.pow(k, i)).toFixed(2)} ${sizes[i]}`;
    }

    formatCurrency(value) {
        if (!value) return '€0,00';
        return new Intl.NumberFormat('pt-PT', {
            style: 'currency',
            currency: 'EUR'
        }).format(value);
    }

    formatDateTime(date) {
        if (!date) return 'N/A';
        return new Date(date).toLocaleString('pt-PT');
    }

    formatPeriod(period) {
        if (!period) return 'N/A';
        const [year, month] = period.split('-');
        const months = ['Janeiro', 'Fevereiro', 'Março', 'Abril', 'Maio', 'Junho',
                       'Julho', 'Agosto', 'Setembro', 'Outubro', 'Novembro', 'Dezembro'];
        return `${months[parseInt(month) - 1]} ${year}`;
    }

    getCompanyName(code) {
        const companies = {
            'INST': 'Instituto AreLuna',
            'PINK': 'Pinklegion',
            'PROST': 'ProStoral',
            'PAPA': 'Papagaio Fotogénico',
            'NUVEN': 'Nuvens Autóctones'
        };
        return companies[code] || code;
    }

    getStatusClass(status) {
        const classes = {
            completed: 'success-badge text-white',
            processing: 'info-badge text-white',
            failed: 'error-badge text-white',
            pending: 'warning-badge text-white'
        };
        return classes[status] || 'bg-gray-600 text-white';
    }

    getStatusText(status) {
        const texts = {
            completed: 'Concluído',
            processing: 'Processando',
            failed: 'Falhou',
            pending: 'Pendente'
        };
        return texts[status] || status;
    }

    getQualityText(score) {
        if (score >= 95) return 'Excelente';
        if (score >= 85) return 'Muito Bom';
        if (score >= 70) return 'Bom';
        if (score >= 50) return 'Aceitável';
        return 'Necessita Correção';
    }
}

// Modal functions
function closeJobDetailModal() {
    document.getElementById('jobDetailModal').classList.add('hidden');
}

// Initialize app
const app = new SAFTImportApp();

