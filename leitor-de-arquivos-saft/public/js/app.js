class SAFTImportApp {
    constructor() {
        this.apiBase = window.location.origin;
        this.currentJobId = null;
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.loadJobs();
        this.checkServerStatus();
    }

    setupEventListeners() {
        // File upload zone
        const uploadZone = document.getElementById('uploadZone');
        const fileInput = document.getElementById('fileInput');
        const uploadForm = document.getElementById('uploadForm');

        // Drag and drop
        uploadZone.addEventListener('click', () => fileInput.click());
        uploadZone.addEventListener('dragover', this.handleDragOver.bind(this));
        uploadZone.addEventListener('dragleave', this.handleDragLeave.bind(this));
        uploadZone.addEventListener('drop', this.handleDrop.bind(this));

        // File input change
        fileInput.addEventListener('change', this.handleFileSelect.bind(this));

        // Form submission
        uploadForm.addEventListener('submit', this.handleSubmit.bind(this));

        // Refresh jobs
        document.getElementById('refreshJobs').addEventListener('click', () => this.loadJobs());
    }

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
        
        uploadContent.innerHTML = `
            <i class="fas fa-file-alt text-6xl text-green-500 mb-4"></i>
            <h3 class="text-xl font-semibold mb-2">${file.name}</h3>
            <p class="text-gray-400 mb-2">Tamanho: ${fileSize}</p>
            <p class="text-sm text-green-400">Arquivo selecionado - pronto para upload</p>
        `;
    }

    async handleSubmit(e) {
        e.preventDefault();
        
        const fileInput = document.getElementById('fileInput');
        const companyCode = document.getElementById('companyCode').value;
        const periodLabel = document.getElementById('periodLabel').value;
        
        if (!fileInput.files[0]) {
            this.showToast('Selecione um arquivo SAF-T', 'error');
            return;
        }
        
        if (!companyCode || !periodLabel) {
            this.showToast('Preencha todos os campos obrigatórios', 'error');
            return;
        }

        const formData = new FormData();
        formData.append('file', fileInput.files[0]);
        formData.append('companyCode', companyCode);
        formData.append('periodLabel', periodLabel);

        try {
            this.setLoading(true);
            this.showProgress(0);
            
            const response = await fetch(`${this.apiBase}/api/saft/import`, {
                method: 'POST',
                body: formData
            });

            const result = await response.json();
            
            if (result.success) {
                this.currentJobId = result.data.jobId;
                this.showToast('Arquivo processado com sucesso!', 'success');
                this.displayResults(result.data);
                this.loadJobs();
                this.resetForm();
            } else {
                throw new Error(result.error || 'Erro no processamento');
            }
        } catch (error) {
            console.error('Upload error:', error);
            this.showToast(`Erro: ${error.message}`, 'error');
        } finally {
            this.setLoading(false);
            this.hideProgress();
        }
    }

    displayResults(data) {
        const resultsSection = document.getElementById('resultsSection');
        const resultsContent = document.getElementById('resultsContent');
        
        resultsContent.innerHTML = `
            <div class="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
                <div class="bg-gray-700 rounded-xl p-6 text-center">
                    <i class="fas fa-file-invoice text-3xl text-blue-400 mb-3"></i>
                    <div class="text-2xl font-bold text-white">${data.stats?.totalInvoices || 0}</div>
                    <div class="text-gray-400">Faturas</div>
                </div>
                <div class="bg-gray-700 rounded-xl p-6 text-center">
                    <i class="fas fa-list text-3xl text-green-400 mb-3"></i>
                    <div class="text-2xl font-bold text-white">${data.stats?.totalLines || 0}</div>
                    <div class="text-gray-400">Linhas</div>
                </div>
                <div class="bg-gray-700 rounded-xl p-6 text-center">
                    <i class="fas fa-euro-sign text-3xl text-yellow-400 mb-3"></i>
                    <div class="text-2xl font-bold text-white">€${(data.stats?.totalVATAmount || 0).toFixed(2)}</div>
                    <div class="text-gray-400">IVA Total</div>
                </div>
                <div class="bg-gray-700 rounded-xl p-6 text-center">
                    <i class="fas fa-clock text-3xl text-purple-400 mb-3"></i>
                    <div class="text-2xl font-bold text-white">${(data.stats?.processingTime || 0).toFixed(1)}s</div>
                    <div class="text-gray-400">Tempo</div>
                </div>
            </div>
            
            <div class="bg-gray-700 rounded-xl p-6">
                <h3 class="text-lg font-semibold mb-4">Detalhes do Processamento</h3>
                <div class="grid grid-cols-1 md:grid-cols-2 gap-4 text-sm">
                    <div><span class="text-gray-400">Arquivo:</span> <span class="text-white">${data.filename}</span></div>
                    <div><span class="text-gray-400">Empresa:</span> <span class="text-white">${data.companyCode}</span></div>
                    <div><span class="text-gray-400">Período:</span> <span class="text-white">${data.periodLabel}</span></div>
                    <div><span class="text-gray-400">Job ID:</span> <span class="text-white font-mono">${data.jobId}</span></div>
                    <div><span class="text-gray-400">Tamanho:</span> <span class="text-white">${this.formatFileSize(data.stats?.fileSize || 0)}</span></div>
                    <div><span class="text-gray-400">Erros:</span> <span class="text-red-400">${data.stats?.errors || 0}</span></div>
                </div>
                
                ${data.stats?.warnings > 0 ? `
                    <div class="mt-4 p-4 bg-yellow-900 border border-yellow-600 rounded-lg">
                        <div class="flex items-center">
                            <i class="fas fa-exclamation-triangle text-yellow-400 mr-2"></i>
                            <span class="text-yellow-200">${data.stats.warnings} avisos encontrados</span>
                        </div>
                    </div>
                ` : ''}
            </div>
        `;
        
        resultsSection.classList.remove('hidden');
        resultsSection.classList.add('fade-in');
    }

    async loadJobs() {
        try {
            const response = await fetch(`${this.apiBase}/api/saft/jobs`);
            
            if (response.ok) {
                const result = await response.json();
                
                if (result.success && result.data) {
                    this.displayJobs(result.data);
                } else {
                    this.displayJobs([]);
                }
            } else {
                console.warn('Jobs endpoint not available:', response.status);
                this.displayJobs([]);
            }
        } catch (error) {
            console.error('Error loading jobs:', error);
            this.displayJobs([]);
        }
    }

    displayJobs(jobs) {
        const container = document.getElementById('jobsContainer');
        
        if (!jobs || !Array.isArray(jobs) || jobs.length === 0) {
            container.innerHTML = `
                <div class="text-center py-8 text-gray-400">
                    <i class="fas fa-inbox text-4xl mb-4"></i>
                    <p>Nenhum processamento encontrado</p>
                </div>
            `;
            return;
        }

        container.innerHTML = `
            <div class="overflow-x-auto">
                <table class="w-full text-sm">
                    <thead>
                        <tr class="border-b border-gray-700">
                            <th class="text-left py-3 px-4">Arquivo</th>
                            <th class="text-left py-3 px-4">Empresa</th>
                            <th class="text-left py-3 px-4">Período</th>
                            <th class="text-left py-3 px-4">Status</th>
                            <th class="text-left py-3 px-4">Data</th>
                            <th class="text-left py-3 px-4">Ações</th>
                        </tr>
                    </thead>
                    <tbody>
                        ${jobs.map(job => `
                            <tr class="border-b border-gray-800 hover:bg-gray-700 transition-colors">
                                <td class="py-3 px-4">
                                    <div class="flex items-center">
                                        <i class="fas fa-file-alt text-blue-400 mr-2"></i>
                                        ${job.filename}
                                    </div>
                                </td>
                                <td class="py-3 px-4">${job.companyCode}</td>
                                <td class="py-3 px-4">${job.periodLabel}</td>
                                <td class="py-3 px-4">
                                    <span class="px-2 py-1 rounded-full text-xs ${this.getStatusClass(job.status)}">
                                        ${this.getStatusText(job.status)}
                                    </span>
                                </td>
                                <td class="py-3 px-4">${new Date(job.createdAt).toLocaleString('pt-PT')}</td>
                                <td class="py-3 px-4">
                                    <div class="flex space-x-2">
                                        <button onclick="app.viewJob('${job.jobId}')" 
                                                class="text-blue-400 hover:text-blue-300 transition-colors">
                                            <i class="fas fa-eye"></i>
                                        </button>
                                        <button onclick="app.downloadReport('${job.jobId}')" 
                                                class="text-green-400 hover:text-green-300 transition-colors">
                                            <i class="fas fa-download"></i>
                                        </button>
                                        <button onclick="app.deleteJob('${job.jobId}')" 
                                                class="text-red-400 hover:text-red-300 transition-colors">
                                            <i class="fas fa-trash"></i>
                                        </button>
                                    </div>
                                </td>
                            </tr>
                        `).join('')}
                    </tbody>
                </table>
            </div>
        `;
    }

    async viewJob(jobId) {
        try {
            const response = await fetch(`${this.apiBase}/api/saft/import/${jobId}`);
            const result = await response.json();
            
            if (result.success) {
                this.displayResults(result.data);
            } else {
                this.showToast('Erro ao carregar detalhes do job', 'error');
            }
        } catch (error) {
            console.error('Error viewing job:', error);
            this.showToast('Erro ao carregar detalhes do job', 'error');
        }
    }

    async downloadReport(jobId) {
        try {
            const response = await fetch(`${this.apiBase}/api/saft/reports/${jobId}`);
            
            if (response.ok) {
                const blob = await response.blob();
                const url = window.URL.createObjectURL(blob);
                const a = document.createElement('a');
                a.href = url;
                a.download = `saft-report-${jobId}.csv`;
                document.body.appendChild(a);
                a.click();
                window.URL.revokeObjectURL(url);
                document.body.removeChild(a);
                
                this.showToast('Relatório baixado com sucesso', 'success');
            } else {
                throw new Error('Erro ao baixar relatório');
            }
        } catch (error) {
            console.error('Error downloading report:', error);
            this.showToast('Erro ao baixar relatório', 'error');
        }
    }

    async deleteJob(jobId) {
        if (!confirm('Tem certeza que deseja excluir este processamento?')) {
            return;
        }

        try {
            const response = await fetch(`${this.apiBase}/api/saft/jobs/${jobId}`, {
                method: 'DELETE'
            });
            
            const result = await response.json();
            
            if (result.success) {
                this.showToast('Processamento excluído com sucesso', 'success');
                this.loadJobs();
            } else {
                throw new Error(result.error || 'Erro ao excluir');
            }
        } catch (error) {
            console.error('Error deleting job:', error);
            this.showToast('Erro ao excluir processamento', 'error');
        }
    }

    async checkServerStatus() {
        try {
            const response = await fetch(`${this.apiBase}/health`);
            const result = await response.json();
            
            // Update status indicator if needed
            console.log('Server status:', result);
        } catch (error) {
            console.error('Server status check failed:', error);
        }
    }

    getStatusClass(status) {
        switch (status) {
            case 'completed': return 'bg-green-900 text-green-200';
            case 'processing': return 'bg-blue-900 text-blue-200';
            case 'failed': return 'bg-red-900 text-red-200';
            default: return 'bg-gray-900 text-gray-200';
        }
    }

    getStatusText(status) {
        switch (status) {
            case 'completed': return 'Concluído';
            case 'processing': return 'Processando';
            case 'failed': return 'Falhou';
            default: return 'Desconhecido';
        }
    }

    setLoading(loading) {
        const submitBtn = document.getElementById('submitBtn');
        
        if (loading) {
            submitBtn.disabled = true;
            submitBtn.innerHTML = `
                <div class="loading-spinner w-5 h-5 border-2 border-white border-opacity-30 rounded-full mr-2"></div>
                Processando...
            `;
        } else {
            submitBtn.disabled = false;
            submitBtn.innerHTML = `
                <i class="fas fa-paper-plane mr-2"></i>
                Processar Arquivo SAF-T
            `;
        }
    }

    showProgress(percent) {
        const container = document.getElementById('progressContainer');
        const bar = document.getElementById('progressBar');
        const text = document.getElementById('progressText');
        const percentText = document.getElementById('progressPercent');
        
        container.classList.remove('hidden');
        bar.style.width = `${percent}%`;
        percentText.textContent = `${percent}%`;
        
        if (percent < 100) {
            text.textContent = 'Uploading...';
        } else {
            text.textContent = 'Processando...';
        }
    }

    hideProgress() {
        document.getElementById('progressContainer').classList.add('hidden');
    }

    resetForm() {
        document.getElementById('uploadForm').reset();
        document.getElementById('uploadContent').innerHTML = `
            <i class="fas fa-cloud-upload-alt text-6xl text-yellow-500 mb-4"></i>
            <h3 class="text-xl font-semibold mb-2">Arraste o arquivo SAF-T aqui</h3>
            <p class="text-gray-400 mb-4">ou clique para selecionar</p>
            <p class="text-sm text-gray-500">Formatos suportados: XML, ZIP (máx. 50MB)</p>
        `;
    }

    showToast(message, type = 'info') {
        const container = document.getElementById('toastContainer');
        const toast = document.createElement('div');
        
        const colors = {
            success: 'bg-green-600 border-green-500',
            error: 'bg-red-600 border-red-500',
            warning: 'bg-yellow-600 border-yellow-500',
            info: 'bg-blue-600 border-blue-500'
        };
        
        const icons = {
            success: 'fas fa-check-circle',
            error: 'fas fa-exclamation-circle',
            warning: 'fas fa-exclamation-triangle',
            info: 'fas fa-info-circle'
        };
        
        toast.className = `${colors[type]} border-l-4 p-4 rounded-lg shadow-lg text-white max-w-sm fade-in`;
        toast.innerHTML = `
            <div class="flex items-center">
                <i class="${icons[type]} mr-3"></i>
                <span>${message}</span>
                <button onclick="this.parentElement.parentElement.remove()" class="ml-auto text-white hover:text-gray-200">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;
        
        container.appendChild(toast);
        
        setTimeout(() => {
            if (toast.parentElement) {
                toast.remove();
            }
        }, 5000);
    }

    formatFileSize(bytes) {
        if (bytes === 0) return '0 Bytes';
        const k = 1024;
        const sizes = ['Bytes', 'KB', 'MB', 'GB'];
        const i = Math.floor(Math.log(bytes) / Math.log(k));
        return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
    }
}

// Initialize app
const app = new SAFTImportApp();