'use client'

import { useState } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  Filter,
  Zap,
  Link as LinkIcon,
  Settings,
  CheckCircle,
  AlertTriangle,
  Clock,
  XCircle,
  Play,
  Pause,
  RefreshCw,
  Eye,
  Edit,
  Trash2,
  Activity,
  Globe,
  Database,
  Mail,
  MessageSquare,
  Calendar,
  FileText,
  Users,
  ShoppingCart
} from 'lucide-react'

interface Integration {
  id: string
  name: string
  description: string
  provider: string
  category: string
  status: 'active' | 'inactive' | 'error' | 'pending'
  type: 'api' | 'webhook' | 'sync' | 'oauth'
  lastSync: string
  syncFrequency: string
  recordsProcessed: number
  errorCount: number
  version: string
  endpoint: string
}

const mockIntegrations: Integration[] = [
  {
    id: '1',
    name: 'Microsoft Graph API',
    description: 'Integração com Office 365 para emails e calendários',
    provider: 'Microsoft',
    category: 'Produtividade',
    status: 'active',
    type: 'oauth',
    lastSync: '2024-01-16T09:30:00Z',
    syncFrequency: 'Real-time',
    recordsProcessed: 1247,
    errorCount: 0,
    version: 'v1.0',
    endpoint: 'https://graph.microsoft.com/v1.0'
  },
  {
    id: '2',
    name: 'Zoho CRM',
    description: 'Sincronização de leads e oportunidades de vendas',
    provider: 'Zoho',
    category: 'CRM',
    status: 'active',
    type: 'api',
    lastSync: '2024-01-16T08:45:00Z',
    syncFrequency: 'Hourly',
    recordsProcessed: 892,
    errorCount: 2,
    version: 'v2',
    endpoint: 'https://www.zohoapis.com/crm/v2'
  },
  {
    id: '3',
    name: 'Evolution API WhatsApp',
    description: 'Envio de mensagens WhatsApp automatizadas',
    provider: 'Evolution API',
    category: 'Comunicação',
    status: 'active',
    type: 'webhook',
    lastSync: '2024-01-16T10:15:00Z',
    syncFrequency: 'Real-time',
    recordsProcessed: 456,
    errorCount: 1,
    version: 'v1.2',
    endpoint: 'https://api.evolution.com/v1'
  },
  {
    id: '4',
    name: 'SAP Business One',
    description: 'Integração com sistema ERP SAP para dados financeiros',
    provider: 'SAP',
    category: 'ERP',
    status: 'error',
    type: 'sync',
    lastSync: '2024-01-15T14:20:00Z',
    syncFrequency: 'Daily',
    recordsProcessed: 0,
    errorCount: 15,
    version: 'v10.0',
    endpoint: 'https://sap.areluna.com/api'
  },
  {
    id: '5',
    name: 'Sage X3',
    description: 'Sincronização de dados contabilísticos e financeiros',
    provider: 'Sage',
    category: 'Contabilidade',
    status: 'inactive',
    type: 'api',
    lastSync: '2024-01-10T16:30:00Z',
    syncFrequency: 'Weekly',
    recordsProcessed: 2341,
    errorCount: 0,
    version: 'v12',
    endpoint: 'https://sage.areluna.com/api/v12'
  },
  {
    id: '6',
    name: 'Mailchimp',
    description: 'Gestão de campanhas de email marketing',
    provider: 'Mailchimp',
    category: 'Marketing',
    status: 'pending',
    type: 'oauth',
    lastSync: '2024-01-16T07:00:00Z',
    syncFrequency: 'Daily',
    recordsProcessed: 678,
    errorCount: 0,
    version: 'v3.0',
    endpoint: 'https://us1.api.mailchimp.com/3.0'
  }
]

const statusConfig = {
  active: { color: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'Ativo' },
  inactive: { color: 'bg-gray-100 text-gray-800', icon: Clock, label: 'Inativo' },
  error: { color: 'bg-red-100 text-red-800', icon: XCircle, label: 'Erro' },
  pending: { color: 'bg-yellow-100 text-yellow-800', icon: AlertTriangle, label: 'Pendente' }
}

const typeConfig = {
  api: { color: 'bg-blue-100 text-blue-800', icon: Globe, label: 'API REST' },
  webhook: { color: 'bg-purple-100 text-purple-800', icon: Zap, label: 'Webhook' },
  sync: { color: 'bg-green-100 text-green-800', icon: RefreshCw, label: 'Sincronização' },
  oauth: { color: 'bg-orange-100 text-orange-800', icon: LinkIcon, label: 'OAuth' }
}

const categoryIcons = {
  'Produtividade': Calendar,
  'CRM': Users,
  'Comunicação': MessageSquare,
  'ERP': Database,
  'Contabilidade': FileText,
  'Marketing': Mail
}

export default function IntegrationsPage() {
  const [integrations] = useState<Integration[]>(mockIntegrations)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  const filteredIntegrations = integrations.filter(integration => {
    const matchesSearch = integration.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         integration.provider.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || integration.category === categoryFilter
    const matchesStatus = statusFilter === 'all' || integration.status === statusFilter
    const matchesType = typeFilter === 'all' || integration.type === typeFilter
    return matchesSearch && matchesCategory && matchesStatus && matchesType
  })

  const totalIntegrations = integrations.length
  const activeIntegrations = integrations.filter(i => i.status === 'active').length
  const errorIntegrations = integrations.filter(i => i.status === 'error').length
  const totalRecords = integrations.reduce((sum, integration) => sum + integration.recordsProcessed, 0)

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleString('pt-BR')
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Link href="/" className="mr-4">
                <ArrowLeft className="h-6 w-6 text-gray-600 hover:text-gray-900" />
              </Link>
              <Zap className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-gray-900">Integrações</h1>
                <p className="text-sm text-gray-500">Conectores, APIs e sincronizações</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <Activity className="h-4 w-4 mr-2" />
                Monitorizar
              </button>
              <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Nova Integração
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4 mb-8">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Zap className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Integrações</dt>
                    <dd className="text-lg font-medium text-gray-900">{totalIntegrations}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Ativas</dt>
                    <dd className="text-lg font-medium text-gray-900">{activeIntegrations}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <XCircle className="h-6 w-6 text-red-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Com Erros</dt>
                    <dd className="text-lg font-medium text-gray-900">{errorIntegrations}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Database className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Registos Processados</dt>
                    <dd className="text-lg font-medium text-gray-900">{totalRecords.toLocaleString()}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between space-y-4 sm:space-y-0">
              <div className="flex-1 min-w-0">
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Search className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    type="text"
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                    placeholder="Buscar integrações, fornecedores ou descrições..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <select
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                >
                  <option value="all">Todas as Categorias</option>
                  <option value="Produtividade">Produtividade</option>
                  <option value="CRM">CRM</option>
                  <option value="Comunicação">Comunicação</option>
                  <option value="ERP">ERP</option>
                  <option value="Contabilidade">Contabilidade</option>
                  <option value="Marketing">Marketing</option>
                </select>
                <select
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">Todos os Status</option>
                  <option value="active">Ativo</option>
                  <option value="inactive">Inativo</option>
                  <option value="error">Erro</option>
                  <option value="pending">Pendente</option>
                </select>
                <select
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="all">Todos os Tipos</option>
                  <option value="api">API REST</option>
                  <option value="webhook">Webhook</option>
                  <option value="sync">Sincronização</option>
                  <option value="oauth">OAuth</option>
                </select>
                <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtros
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Integrations Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredIntegrations.map((integration) => {
            const StatusIcon = statusConfig[integration.status].icon
            const TypeIcon = typeConfig[integration.type].icon
            const CategoryIcon = categoryIcons[integration.category as keyof typeof categoryIcons] || Globe
            
            return (
              <div key={integration.id} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <CategoryIcon className="h-8 w-8 text-blue-600" />
                      <div className="ml-3">
                        <h3 className="text-lg font-medium text-gray-900">
                          {integration.name}
                        </h3>
                        <p className="text-sm text-gray-500">{integration.provider}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[integration.status].color}`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {statusConfig[integration.status].label}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {integration.description}
                  </p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${typeConfig[integration.type].color}`}>
                      <TypeIcon className="h-3 w-3 mr-1" />
                      {typeConfig[integration.type].label}
                    </span>
                    <span className="text-sm text-gray-500">
                      {integration.category}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Última sincronização:</span>
                      <span className="text-gray-900">{formatDate(integration.lastSync)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Frequência:</span>
                      <span className="text-gray-900">{integration.syncFrequency}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Registos processados:</span>
                      <span className="text-gray-900">{integration.recordsProcessed.toLocaleString()}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Erros:</span>
                      <span className={`font-medium ${integration.errorCount > 0 ? 'text-red-600' : 'text-green-600'}`}>
                        {integration.errorCount}
                      </span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Versão:</span>
                      <span className="text-gray-900">{integration.version}</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                      <Eye className="h-4 w-4 mr-1" />
                      Ver
                    </button>
                    <button className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                      <Settings className="h-4 w-4 mr-1" />
                      Config
                    </button>
                    <button className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                      {integration.status === 'active' ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {filteredIntegrations.length === 0 && (
          <div className="text-center py-12">
            <Zap className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma integração encontrada</h3>
            <p className="mt-1 text-sm text-gray-500">
              Tente ajustar os filtros ou adicionar uma nova integração.
            </p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Globe className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">APIs REST</h3>
                  <p className="text-sm text-gray-500">Conectores de API</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Zap className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Webhooks</h3>
                  <p className="text-sm text-gray-500">Eventos em tempo real</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <RefreshCw className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Sincronizações</h3>
                  <p className="text-sm text-gray-500">Sync de dados</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Activity className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Monitorização</h3>
                  <p className="text-sm text-gray-500">Logs e métricas</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}