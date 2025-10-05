'use client'

import { useState } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  Filter,
  BarChart3,
  PieChart,
  TrendingUp,
  TrendingDown,
  Download,
  Calendar,
  FileText,
  DollarSign,
  Users,
  Package,
  Truck,
  Building,
  Clock,
  Eye,
  Share,
  RefreshCw,
  Settings
} from 'lucide-react'

interface Report {
  id: string
  name: string
  description: string
  category: string
  type: 'chart' | 'table' | 'dashboard'
  frequency: 'daily' | 'weekly' | 'monthly' | 'quarterly' | 'yearly'
  lastRun: string
  status: 'ready' | 'running' | 'error'
  size: string
  views: number
  author: string
}

const mockReports: Report[] = [
  {
    id: '1',
    name: 'Vendas por Mês',
    description: 'Análise mensal das vendas por empresa do grupo',
    category: 'Financeiro',
    type: 'chart',
    frequency: 'monthly',
    lastRun: '2024-01-15T10:30:00Z',
    status: 'ready',
    size: '2.3 MB',
    views: 245,
    author: 'Ana Silva'
  },
  {
    id: '2',
    name: 'Relatório de Stock',
    description: 'Inventário atual e movimentações de stock',
    category: 'Logística',
    type: 'table',
    frequency: 'daily',
    lastRun: '2024-01-16T08:00:00Z',
    status: 'ready',
    size: '1.8 MB',
    views: 189,
    author: 'João Costa'
  },
  {
    id: '3',
    name: 'Dashboard Executivo',
    description: 'Visão geral dos KPIs principais do grupo',
    category: 'Executivo',
    type: 'dashboard',
    frequency: 'daily',
    lastRun: '2024-01-16T09:15:00Z',
    status: 'ready',
    size: '5.1 MB',
    views: 567,
    author: 'Pedro Santos'
  },
  {
    id: '4',
    name: 'Análise de Fornecedores',
    description: 'Performance e avaliação de fornecedores',
    category: 'Procurement',
    type: 'chart',
    frequency: 'quarterly',
    lastRun: '2024-01-01T12:00:00Z',
    status: 'ready',
    size: '3.2 MB',
    views: 78,
    author: 'Maria Oliveira'
  },
  {
    id: '5',
    name: 'Relatório de RH',
    description: 'Métricas de recursos humanos e performance',
    category: 'Recursos Humanos',
    type: 'table',
    frequency: 'monthly',
    lastRun: '2024-01-16T07:45:00Z',
    status: 'running',
    size: '1.5 MB',
    views: 134,
    author: 'Carlos Ferreira'
  },
  {
    id: '6',
    name: 'Análise Intercompany',
    description: 'Transações entre empresas do grupo',
    category: 'Financeiro',
    type: 'dashboard',
    frequency: 'weekly',
    lastRun: '2024-01-15T16:20:00Z',
    status: 'error',
    size: '2.7 MB',
    views: 92,
    author: 'Sofia Pereira'
  }
]

const statusConfig = {
  ready: { color: 'bg-green-100 text-green-800', icon: FileText, label: 'Pronto' },
  running: { color: 'bg-blue-100 text-blue-800', icon: RefreshCw, label: 'Executando' },
  error: { color: 'bg-red-100 text-red-800', icon: TrendingDown, label: 'Erro' }
}

const typeConfig = {
  chart: { color: 'bg-purple-100 text-purple-800', icon: BarChart3, label: 'Gráfico' },
  table: { color: 'bg-blue-100 text-blue-800', icon: FileText, label: 'Tabela' },
  dashboard: { color: 'bg-green-100 text-green-800', icon: PieChart, label: 'Dashboard' }
}

export default function ReportsPage() {
  const [reports] = useState<Report[]>(mockReports)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filteredReports = reports.filter(report => {
    const matchesSearch = report.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         report.author.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || report.category === categoryFilter
    const matchesType = typeFilter === 'all' || report.type === typeFilter
    const matchesStatus = statusFilter === 'all' || report.status === statusFilter
    return matchesSearch && matchesCategory && matchesType && matchesStatus
  })

  const totalReports = reports.length
  const readyReports = reports.filter(r => r.status === 'ready').length
  const runningReports = reports.filter(r => r.status === 'running').length
  const totalViews = reports.reduce((sum, report) => sum + report.views, 0)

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
              <BarChart3 className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-gray-900">Relatórios e Análises</h1>
                <p className="text-sm text-gray-500">Dashboards, gráficos e relatórios executivos</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <Settings className="h-4 w-4 mr-2" />
                Configurar
              </button>
              <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Novo Relatório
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
                  <FileText className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Relatórios</dt>
                    <dd className="text-lg font-medium text-gray-900">{totalReports}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Prontos</dt>
                    <dd className="text-lg font-medium text-gray-900">{readyReports}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <RefreshCw className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Executando</dt>
                    <dd className="text-lg font-medium text-gray-900">{runningReports}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Eye className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Visualizações</dt>
                    <dd className="text-lg font-medium text-gray-900">{totalViews.toLocaleString()}</dd>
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
                    placeholder="Buscar relatórios, descrições ou autores..."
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
                  <option value="Financeiro">Financeiro</option>
                  <option value="Logística">Logística</option>
                  <option value="Executivo">Executivo</option>
                  <option value="Procurement">Procurement</option>
                  <option value="Recursos Humanos">Recursos Humanos</option>
                </select>
                <select
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="all">Todos os Tipos</option>
                  <option value="chart">Gráfico</option>
                  <option value="table">Tabela</option>
                  <option value="dashboard">Dashboard</option>
                </select>
                <select
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">Todos os Status</option>
                  <option value="ready">Pronto</option>
                  <option value="running">Executando</option>
                  <option value="error">Erro</option>
                </select>
                <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtros
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Reports Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredReports.map((report) => {
            const StatusIcon = statusConfig[report.status].icon
            const TypeIcon = typeConfig[report.type].icon
            
            return (
              <div key={report.id} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow">
                <div className="p-6">
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <TypeIcon className="h-8 w-8 text-blue-600" />
                      <div className="ml-3">
                        <h3 className="text-lg font-medium text-gray-900">
                          {report.name}
                        </h3>
                        <p className="text-sm text-gray-500">{report.category}</p>
                      </div>
                    </div>
                    <div className="flex space-x-2">
                      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[report.status].color}`}>
                        <StatusIcon className="h-3 w-3 mr-1" />
                        {statusConfig[report.status].label}
                      </span>
                    </div>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {report.description}
                  </p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${typeConfig[report.type].color}`}>
                      <TypeIcon className="h-3 w-3 mr-1" />
                      {typeConfig[report.type].label}
                    </span>
                    <span className="text-sm text-gray-500 capitalize">
                      {report.frequency === 'daily' ? 'Diário' :
                       report.frequency === 'weekly' ? 'Semanal' :
                       report.frequency === 'monthly' ? 'Mensal' :
                       report.frequency === 'quarterly' ? 'Trimestral' : 'Anual'}
                    </span>
                  </div>
                  
                  <div className="space-y-2 mb-4">
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Última execução:</span>
                      <span className="text-gray-900">{formatDate(report.lastRun)}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Tamanho:</span>
                      <span className="text-gray-900">{report.size}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Visualizações:</span>
                      <span className="text-gray-900">{report.views}</span>
                    </div>
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-500">Autor:</span>
                      <span className="text-gray-900">{report.author}</span>
                    </div>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                      <Eye className="h-4 w-4 mr-1" />
                      Ver
                    </button>
                    <button className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                      <Download className="h-4 w-4 mr-1" />
                      Download
                    </button>
                    <button className="inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                      <Share className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {filteredReports.length === 0 && (
          <div className="text-center py-12">
            <BarChart3 className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum relatório encontrado</h3>
            <p className="mt-1 text-sm text-gray-500">
              Tente ajustar os filtros ou criar um novo relatório.
            </p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Financeiro</h3>
                  <p className="text-sm text-gray-500">Relatórios financeiros</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Recursos Humanos</h3>
                  <p className="text-sm text-gray-500">Métricas de RH</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Package className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Inventário</h3>
                  <p className="text-sm text-gray-500">Relatórios de stock</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Truck className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Logística</h3>
                  <p className="text-sm text-gray-500">Análises de transporte</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}