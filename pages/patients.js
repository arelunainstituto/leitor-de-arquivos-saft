class PatientsManager {
    constructor() {
        this.patients = [];
        this.currentEditingId = null;
        this.init();
    }

    init() {
        this.loadPatients();
        this.setupEventListeners();
        this.updateStats();
        this.renderPatientsTable();
    }

    setupEventListeners() {
        // Busca em tempo real
        document.getElementById('searchInput').addEventListener('input', (e) => {
            this.filterPatients();
        });

        // Filtros
        document.getElementById('statusFilter').addEventListener('change', () => {
            this.filterPatients();
        });

        document.getElementById('typeFilter').addEventListener('change', () => {
            this.filterPatients();
        });

        // Formulário
        document.getElementById('patientForm').addEventListener('submit', (e) => {
            e.preventDefault();
            this.savePatient();
        });

        // Máscaras de input
        this.setupInputMasks();
    }

    setupInputMasks() {
        // Máscara CPF
        document.getElementById('patientCPF').addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d)/, '$1.$2');
            value = value.replace(/(\d{3})(\d{1,2})$/, '$1-$2');
            e.target.value = value;
        });

        // Máscara Telefone
        document.getElementById('patientPhone').addEventListener('input', (e) => {
            let value = e.target.value.replace(/\D/g, '');
            value = value.replace(/(\d{2})(\d)/, '($1) $2');
            value = value.replace(/(\d{4,5})(\d{4})$/, '$1-$2');
            e.target.value = value;
        });
    }

    loadPatients() {
        const stored = localStorage.getItem('prosthesislab_patients');
        if (stored) {
            this.patients = JSON.parse(stored);
        } else {
            // Dados de exemplo
            this.patients = [
                {
                    id: 1,
                    name: 'Maria Silva Santos',
                    cpf: '123.456.789-01',
                    phone: '(11) 99999-1234',
                    email: 'maria.silva@email.com',
                    birthDate: '1965-03-15',
                    gender: 'F',
                    address: 'Rua das Flores, 123, Centro, São Paulo - SP',
                    treatmentType: 'protese-total',
                    status: 'active',
                    notes: 'Paciente com necessidade de prótese total superior e inferior',
                    createdAt: '2024-01-15',
                    updatedAt: '2024-01-15'
                },
                {
                    id: 2,
                    name: 'João Carlos Oliveira',
                    cpf: '987.654.321-09',
                    phone: '(11) 88888-5678',
                    email: 'joao.carlos@email.com',
                    birthDate: '1972-08-22',
                    gender: 'M',
                    address: 'Av. Paulista, 456, Bela Vista, São Paulo - SP',
                    treatmentType: 'implante',
                    status: 'pending',
                    notes: 'Avaliação para implante unitário no dente 21',
                    createdAt: '2024-01-20',
                    updatedAt: '2024-01-20'
                },
                {
                    id: 3,
                    name: 'Ana Paula Costa',
                    cpf: '456.789.123-45',
                    phone: '(11) 77777-9012',
                    email: 'ana.paula@email.com',
                    birthDate: '1980-12-10',
                    gender: 'F',
                    address: 'Rua Augusta, 789, Consolação, São Paulo - SP',
                    treatmentType: 'protese-parcial',
                    status: 'completed',
                    notes: 'Prótese parcial removível superior concluída com sucesso',
                    createdAt: '2023-12-01',
                    updatedAt: '2024-01-10'
                }
            ];
            this.saveToStorage();
        }
    }

    saveToStorage() {
        localStorage.setItem('prosthesislab_patients', JSON.stringify(this.patients));
    }

    updateStats() {
        const total = this.patients.length;
        const active = this.patients.filter(p => p.status === 'active').length;
        const pending = this.patients.filter(p => p.status === 'pending').length;
        const completed = this.patients.filter(p => p.status === 'completed').length;

        document.getElementById('totalPatients').textContent = total;
        document.getElementById('activePatients').textContent = active;
        document.getElementById('pendingPatients').textContent = pending;
        document.getElementById('completedPatients').textContent = completed;
    }

    renderPatientsTable() {
        const tbody = document.getElementById('patientsTableBody');
        const filteredPatients = this.getFilteredPatients();

        if (filteredPatients.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="9" class="empty-state">
                        <i class="fas fa-user-slash"></i>
                        <h3>Nenhum paciente encontrado</h3>
                        <p>Não há pacientes que correspondam aos filtros selecionados.</p>
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = filteredPatients.map(patient => `
            <tr>
                <td><strong>#${patient.id}</strong></td>
                <td>
                    <div style="font-weight: 600;">${patient.name}</div>
                    <small style="color: #6c757d;">${this.calculateAge(patient.birthDate)} anos</small>
                </td>
                <td>${patient.cpf}</td>
                <td>${patient.phone}</td>
                <td>${patient.email || '-'}</td>
                <td>${this.getTreatmentTypeLabel(patient.treatmentType)}</td>
                <td>${this.getStatusBadge(patient.status)}</td>
                <td>${this.formatDate(patient.createdAt)}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn btn-sm btn-primary" onclick="patientsManager.editPatient(${patient.id})" title="Editar">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn btn-sm btn-warning" onclick="patientsManager.viewPatient(${patient.id})" title="Visualizar">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn btn-sm btn-danger" onclick="patientsManager.deletePatient(${patient.id})" title="Excluir">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            </tr>
        `).join('');
    }

    getFilteredPatients() {
        const searchTerm = document.getElementById('searchInput').value.toLowerCase();
        const statusFilter = document.getElementById('statusFilter').value;
        const typeFilter = document.getElementById('typeFilter').value;

        return this.patients.filter(patient => {
            const matchesSearch = !searchTerm || 
                patient.name.toLowerCase().includes(searchTerm) ||
                patient.cpf.includes(searchTerm) ||
                patient.phone.includes(searchTerm) ||
                (patient.email && patient.email.toLowerCase().includes(searchTerm));

            const matchesStatus = !statusFilter || patient.status === statusFilter;
            const matchesType = !typeFilter || patient.treatmentType === typeFilter;

            return matchesSearch && matchesStatus && matchesType;
        });
    }

    filterPatients() {
        this.renderPatientsTable();
    }

    getTreatmentTypeLabel(type) {
        const types = {
            'protese-total': 'Prótese Total',
            'protese-parcial': 'Prótese Parcial',
            'implante': 'Implante',
            'ortodontia': 'Ortodontia'
        };
        return types[type] || type;
    }

    getStatusBadge(status) {
        const badges = {
            'active': '<span class="status-badge status-active">Ativo</span>',
            'pending': '<span class="status-badge status-pending">Pendente</span>',
            'completed': '<span class="status-badge status-completed">Concluído</span>',
            'cancelled': '<span class="status-badge status-cancelled">Cancelado</span>'
        };
        return badges[status] || status;
    }

    calculateAge(birthDate) {
        if (!birthDate) return '-';
        const today = new Date();
        const birth = new Date(birthDate);
        let age = today.getFullYear() - birth.getFullYear();
        const monthDiff = today.getMonth() - birth.getMonth();
        if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
            age--;
        }
        return age;
    }

    formatDate(dateString) {
        if (!dateString) return '-';
        const date = new Date(dateString);
        return date.toLocaleDateString('pt-BR');
    }

    openPatientModal(patient = null) {
        this.currentEditingId = patient ? patient.id : null;
        const modal = document.getElementById('patientModal');
        const title = document.getElementById('modalTitle');
        
        if (patient) {
            title.textContent = 'Editar Paciente';
            this.fillForm(patient);
        } else {
            title.textContent = 'Novo Paciente';
            this.clearForm();
        }
        
        modal.classList.add('show');
    }

    closePatientModal() {
        const modal = document.getElementById('patientModal');
        modal.classList.remove('show');
        this.currentEditingId = null;
        this.clearForm();
    }

    fillForm(patient) {
        document.getElementById('patientName').value = patient.name || '';
        document.getElementById('patientCPF').value = patient.cpf || '';
        document.getElementById('patientPhone').value = patient.phone || '';
        document.getElementById('patientEmail').value = patient.email || '';
        document.getElementById('patientBirthDate').value = patient.birthDate || '';
        document.getElementById('patientGender').value = patient.gender || '';
        document.getElementById('patientAddress').value = patient.address || '';
        document.getElementById('treatmentType').value = patient.treatmentType || '';
        document.getElementById('patientStatus').value = patient.status || 'pending';
        document.getElementById('patientNotes').value = patient.notes || '';
    }

    clearForm() {
        document.getElementById('patientForm').reset();
        document.getElementById('patientStatus').value = 'pending';
    }

    validateForm() {
        const name = document.getElementById('patientName').value.trim();
        const cpf = document.getElementById('patientCPF').value.trim();
        const phone = document.getElementById('patientPhone').value.trim();
        const treatmentType = document.getElementById('treatmentType').value;

        if (!name) {
            this.showAlert('Por favor, informe o nome do paciente.', 'error');
            return false;
        }

        if (!cpf) {
            this.showAlert('Por favor, informe o CPF do paciente.', 'error');
            return false;
        }

        if (!this.validateCPF(cpf)) {
            this.showAlert('CPF inválido. Verifique os dados informados.', 'error');
            return false;
        }

        if (!phone) {
            this.showAlert('Por favor, informe o telefone do paciente.', 'error');
            return false;
        }

        if (!treatmentType) {
            this.showAlert('Por favor, selecione o tipo de tratamento.', 'error');
            return false;
        }

        // Verificar CPF duplicado
        const existingPatient = this.patients.find(p => 
            p.cpf === cpf && p.id !== this.currentEditingId
        );
        if (existingPatient) {
            this.showAlert('Já existe um paciente cadastrado com este CPF.', 'error');
            return false;
        }

        return true;
    }

    validateCPF(cpf) {
        cpf = cpf.replace(/\D/g, '');
        if (cpf.length !== 11) return false;
        if (/^(\d)\1{10}$/.test(cpf)) return false;

        let sum = 0;
        for (let i = 0; i < 9; i++) {
            sum += parseInt(cpf.charAt(i)) * (10 - i);
        }
        let remainder = (sum * 10) % 11;
        if (remainder === 10 || remainder === 11) remainder = 0;
        if (remainder !== parseInt(cpf.charAt(9))) return false;

        sum = 0;
        for (let i = 0; i < 10; i++) {
            sum += parseInt(cpf.charAt(i)) * (11 - i);
        }
        remainder = (sum * 10) % 11;
        if (remainder === 10 || remainder === 11) remainder = 0;
        if (remainder !== parseInt(cpf.charAt(10))) return false;

        return true;
    }

    savePatient() {
        if (!this.validateForm()) return;

        const patientData = {
            name: document.getElementById('patientName').value.trim(),
            cpf: document.getElementById('patientCPF').value.trim(),
            phone: document.getElementById('patientPhone').value.trim(),
            email: document.getElementById('patientEmail').value.trim(),
            birthDate: document.getElementById('patientBirthDate').value,
            gender: document.getElementById('patientGender').value,
            address: document.getElementById('patientAddress').value.trim(),
            treatmentType: document.getElementById('treatmentType').value,
            status: document.getElementById('patientStatus').value,
            notes: document.getElementById('patientNotes').value.trim(),
            updatedAt: new Date().toISOString().split('T')[0]
        };

        if (this.currentEditingId) {
            // Editar paciente existente
            const index = this.patients.findIndex(p => p.id === this.currentEditingId);
            if (index !== -1) {
                this.patients[index] = { ...this.patients[index], ...patientData };
                this.showAlert('Paciente atualizado com sucesso!', 'success');
            }
        } else {
            // Novo paciente
            const newId = Math.max(...this.patients.map(p => p.id), 0) + 1;
            const newPatient = {
                id: newId,
                ...patientData,
                createdAt: new Date().toISOString().split('T')[0]
            };
            this.patients.push(newPatient);
            this.showAlert('Paciente cadastrado com sucesso!', 'success');
        }

        this.saveToStorage();
        this.updateStats();
        this.renderPatientsTable();
        this.closePatientModal();
    }

    editPatient(id) {
        const patient = this.patients.find(p => p.id === id);
        if (patient) {
            this.openPatientModal(patient);
        }
    }

    viewPatient(id) {
        const patient = this.patients.find(p => p.id === id);
        if (patient) {
            const age = this.calculateAge(patient.birthDate);
            const treatmentLabel = this.getTreatmentTypeLabel(patient.treatmentType);
            
            this.showAlert(`
                <div style="text-align: left;">
                    <h3 style="margin-bottom: 15px; color: #2c3e50;">${patient.name}</h3>
                    <p><strong>CPF:</strong> ${patient.cpf}</p>
                    <p><strong>Idade:</strong> ${age} anos</p>
                    <p><strong>Telefone:</strong> ${patient.phone}</p>
                    <p><strong>Email:</strong> ${patient.email || 'Não informado'}</p>
                    <p><strong>Endereço:</strong> ${patient.address || 'Não informado'}</p>
                    <p><strong>Tratamento:</strong> ${treatmentLabel}</p>
                    <p><strong>Status:</strong> ${patient.status}</p>
                    <p><strong>Cadastrado em:</strong> ${this.formatDate(patient.createdAt)}</p>
                    ${patient.notes ? `<p><strong>Observações:</strong> ${patient.notes}</p>` : ''}
                </div>
            `, 'info', 8000);
        }
    }

    deletePatient(id) {
        const patient = this.patients.find(p => p.id === id);
        if (patient && confirm(`Tem certeza que deseja excluir o paciente "${patient.name}"?\n\nEsta ação não pode ser desfeita.`)) {
            this.patients = this.patients.filter(p => p.id !== id);
            this.saveToStorage();
            this.updateStats();
            this.renderPatientsTable();
            this.showAlert('Paciente excluído com sucesso!', 'success');
        }
    }

    showAlert(message, type = 'info', duration = 4000) {
        // Remover alertas existentes
        const existingAlerts = document.querySelectorAll('.custom-alert');
        existingAlerts.forEach(alert => alert.remove());

        const alert = document.createElement('div');
        alert.className = `custom-alert alert-${type}`;
        alert.innerHTML = `
            <div class="alert-content">
                <i class="fas fa-${this.getAlertIcon(type)}"></i>
                <div class="alert-message">${message}</div>
                <button class="alert-close" onclick="this.parentElement.parentElement.remove()">
                    <i class="fas fa-times"></i>
                </button>
            </div>
        `;

        // Estilos do alerta
        alert.style.cssText = `
            position: fixed;
            top: 20px;
            right: 20px;
            z-index: 10000;
            max-width: 400px;
            background: white;
            border-radius: 10px;
            box-shadow: 0 10px 30px rgba(0,0,0,0.2);
            animation: slideInRight 0.3s ease;
            border-left: 5px solid ${this.getAlertColor(type)};
        `;

        const alertContent = alert.querySelector('.alert-content');
        alertContent.style.cssText = `
            display: flex;
            align-items: flex-start;
            padding: 20px;
            gap: 15px;
        `;

        const icon = alert.querySelector('.fas');
        icon.style.cssText = `
            color: ${this.getAlertColor(type)};
            font-size: 1.2rem;
            margin-top: 2px;
        `;

        const messageDiv = alert.querySelector('.alert-message');
        messageDiv.style.cssText = `
            flex: 1;
            color: #2c3e50;
            line-height: 1.4;
        `;

        const closeBtn = alert.querySelector('.alert-close');
        closeBtn.style.cssText = `
            background: none;
            border: none;
            color: #6c757d;
            cursor: pointer;
            padding: 5px;
            border-radius: 3px;
            transition: all 0.3s ease;
        `;

        document.body.appendChild(alert);

        // Auto remover
        setTimeout(() => {
            if (alert.parentElement) {
                alert.style.animation = 'slideOutRight 0.3s ease';
                setTimeout(() => alert.remove(), 300);
            }
        }, duration);

        // Adicionar estilos de animação se não existirem
        if (!document.querySelector('#alert-animations')) {
            const style = document.createElement('style');
            style.id = 'alert-animations';
            style.textContent = `
                @keyframes slideInRight {
                    from { transform: translateX(100%); opacity: 0; }
                    to { transform: translateX(0); opacity: 1; }
                }
                @keyframes slideOutRight {
                    from { transform: translateX(0); opacity: 1; }
                    to { transform: translateX(100%); opacity: 0; }
                }
            `;
            document.head.appendChild(style);
        }
    }

    getAlertIcon(type) {
        const icons = {
            'success': 'check-circle',
            'error': 'exclamation-circle',
            'warning': 'exclamation-triangle',
            'info': 'info-circle'
        };
        return icons[type] || 'info-circle';
    }

    getAlertColor(type) {
        const colors = {
            'success': '#28a745',
            'error': '#dc3545',
            'warning': '#ffc107',
            'info': '#17a2b8'
        };
        return colors[type] || '#17a2b8';
    }

    exportPatients() {
        const csv = this.generateCSV();
        const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
        const link = document.createElement('a');
        const url = URL.createObjectURL(blob);
        link.setAttribute('href', url);
        link.setAttribute('download', `pacientes_${new Date().toISOString().split('T')[0]}.csv`);
        link.style.visibility = 'hidden';
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        this.showAlert('Relatório de pacientes exportado com sucesso!', 'success');
    }

    generateCSV() {
        const headers = ['ID', 'Nome', 'CPF', 'Telefone', 'Email', 'Data Nascimento', 'Sexo', 'Endereço', 'Tipo Tratamento', 'Status', 'Observações', 'Data Cadastro'];
        const rows = this.patients.map(patient => [
            patient.id,
            patient.name,
            patient.cpf,
            patient.phone,
            patient.email || '',
            patient.birthDate || '',
            patient.gender || '',
            patient.address || '',
            this.getTreatmentTypeLabel(patient.treatmentType),
            patient.status,
            patient.notes || '',
            this.formatDate(patient.createdAt)
        ]);

        return [headers, ...rows]
            .map(row => row.map(field => `"${field}"`).join(','))
            .join('\n');
    }
}

// Funções globais para uso nos botões
function openPatientModal() {
    patientsManager.openPatientModal();
}

function closePatientModal() {
    patientsManager.closePatientModal();
}

// Inicializar quando a página carregar
let patientsManager;
document.addEventListener('DOMContentLoaded', () => {
    patientsManager = new PatientsManager();
});

// Fechar modal ao clicar fora
document.addEventListener('click', (e) => {
    const modal = document.getElementById('patientModal');
    if (e.target === modal) {
        closePatientModal();
    }
});

// Atalhos de teclado
document.addEventListener('keydown', (e) => {
    if (e.key === 'Escape') {
        closePatientModal();
    }
    if (e.ctrlKey && e.key === 'n') {
        e.preventDefault();
        openPatientModal();
    }
});