'use client'

import { useState } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  Filter,
  ShoppingCart,
  Package,
  Truck,
  DollarSign,
  Calendar,
  User,
  Building,
  CheckCircle,
  Clock,
  AlertTriangle,
  FileText,
  Download
} from 'lucide-react'

interface ProcurementRequest {
  id: string
  requestNumber: string
  requester: string
  department: string
  supplier: string
  items: number
  totalValue: number
  status: 'pending' | 'approved' | 'ordered' | 'delivered' | 'rejected'
  priority: 'low' | 'medium' | 'high' | 'urgent'
  requestDate: string
  deliveryDate: string
  category: string
}

const mockRequests: ProcurementRequest[] = [
  {
    id: '1',
    requestNumber: 'PR-2024-001',
    requester: 'João Silva',
    department: 'TI',
    supplier: 'TechSupply Lda',
    items: 5,
    totalValue: 2500.00,
    status: 'approved',
    priority: 'high',
    requestDate: '2024-01-10',
    deliveryDate: '2024-01-20',
    category: 'Equipamentos'
  },
  {
    id: '2',
    requestNumber: 'PR-2024-002',
    requester: 'Maria Santos',
    department: 'Recursos Humanos',
    supplier: 'Office Solutions',
    items: 12,
    totalValue: 850.00,
    status: 'pending',
    priority: 'medium',
    requestDate: '2024-01-12',
    deliveryDate: '2024-01-25',
    category: 'Material Escritório'
  },
  {
    id: '3',
    requestNumber: 'PR-2024-003',
    requester: 'Pedro Costa',
    department: 'Manutenção',
    supplier: 'Industrial Parts',
    items: 8,
    totalValue: 1200.00,
    status: 'delivered',
    priority: 'urgent',
    requestDate: '2024-01-08',
    deliveryDate: '2024-01-15',
    category: 'Peças Reposição'
  },
  {
    id: '4',
    requestNumber: 'PR-2024-004',
    requester: 'Ana Oliveira',
    department: 'Marketing',
    supplier: 'Creative Agency',
    items: 3,
    totalValue: 3500.00,
    status: 'ordered',
    priority: 'low',
    requestDate: '2024-01-14',
    deliveryDate: '2024-02-01',
    category: 'Serviços'
  }
]

const statusConfig = {
  pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock, label: 'Pendente' },
  approved: { color: 'bg-blue-100 text-blue-800', icon: CheckCircle, label: 'Aprovado' },
  ordered: { color: 'bg-purple-100 text-purple-800', icon: ShoppingCart, label: 'Encomendado' },
  delivered: { color: 'bg-green-100 text-green-800', icon: Package, label: 'Entregue' },
  rejected: { color: 'bg-red-100 text-red-800', icon: AlertTriangle, label: 'Rejeitado' }
}

const priorityConfig = {
  low: { color: 'bg-gray-100 text-gray-800', label: 'Baixa' },
  medium: { color: 'bg-blue-100 text-blue-800', label: 'Média' },
  high: { color: 'bg-orange-100 text-orange-800', label: 'Alta' },
  urgent: { color: 'bg-red-100 text-red-800', label: 'Urgente' }
}

export default function ProcurementPage() {
  const [requests] = useState<ProcurementRequest[]>(mockRequests)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [priorityFilter, setPriorityFilter] = useState<string>('all')

  const filteredRequests = requests.filter(request => {
    const matchesSearch = request.requestNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.requester.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.supplier.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         request.department.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || request.status === statusFilter
    const matchesPriority = priorityFilter === 'all' || request.priority === priorityFilter
    return matchesSearch && matchesStatus && matchesPriority
  })

  const totalValue = requests.reduce((sum, request) => sum + request.totalValue, 0)
  const pendingRequests = requests.filter(r => r.status === 'pending').length
  const approvedRequests = requests.filter(r => r.status === 'approved').length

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
              <ShoppingCart className="h-8 w-8 text-purple-600" />
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-gray-900">Procurement</h1>
                <p className="text-sm text-gray-500">Gestão de compras e fornecedores</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </button>
              <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-purple-600 hover:bg-purple-700">
                <Plus className="h-4 w-4 mr-2" />
                Nova Requisição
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
                  <DollarSign className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Valor Total</dt>
                    <dd className="text-lg font-medium text-gray-900">€{totalValue.toLocaleString()}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Clock className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Pendentes</dt>
                    <dd className="text-lg font-medium text-gray-900">{pendingRequests}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CheckCircle className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Aprovados</dt>
                    <dd className="text-lg font-medium text-gray-900">{approvedRequests}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Building className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Fornecedores</dt>
                    <dd className="text-lg font-medium text-gray-900">47</dd>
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
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-purple-500 focus:border-purple-500"
                    placeholder="Buscar requisições, fornecedores ou departamentos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <select
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm rounded-md"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">Todos os Status</option>
                  <option value="pending">Pendente</option>
                  <option value="approved">Aprovado</option>
                  <option value="ordered">Encomendado</option>
                  <option value="delivered">Entregue</option>
                  <option value="rejected">Rejeitado</option>
                </select>
                <select
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-purple-500 focus:border-purple-500 sm:text-sm rounded-md"
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                >
                  <option value="all">Todas as Prioridades</option>
                  <option value="low">Baixa</option>
                  <option value="medium">Média</option>
                  <option value="high">Alta</option>
                  <option value="urgent">Urgente</option>
                </select>
                <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtros
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Requests Table */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {filteredRequests.map((request) => {
              const StatusIcon = statusConfig[request.status].icon
              return (
                <li key={request.id}>
                  <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-purple-100 flex items-center justify-center">
                            <FileText className="h-5 w-5 text-purple-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="flex items-center">
                            <p className="text-sm font-medium text-purple-600 truncate">
                              {request.requestNumber}
                            </p>
                            <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[request.status].color}`}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {statusConfig[request.status].label}
                            </span>
                            <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${priorityConfig[request.priority].color}`}>
                              {priorityConfig[request.priority].label}
                            </span>
                          </div>
                          <div className="flex items-center mt-1">
                            <User className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500 mr-4">
                              {request.requester} • {request.department}
                            </p>
                            <Building className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500">
                              {request.supplier}
                            </p>
                          </div>
                          <div className="flex items-center mt-1">
                            <Package className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500 mr-4">
                              {request.items} itens • {request.category}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-6">
                        <div className="text-right">
                          <p className="text-sm font-medium text-gray-900">
                            €{request.totalValue.toLocaleString()}
                          </p>
                          <div className="flex items-center text-sm text-gray-500">
                            <Calendar className="h-4 w-4 mr-1" />
                            {new Date(request.deliveryDate).toLocaleDateString('pt-BR')}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {filteredRequests.length === 0 && (
          <div className="text-center py-12">
            <ShoppingCart className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma requisição encontrada</h3>
            <p className="mt-1 text-sm text-gray-500">
              Tente ajustar os filtros ou criar uma nova requisição.
            </p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Building className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Fornecedores</h3>
                  <p className="text-sm text-gray-500">Gestão de parceiros</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Package className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Catálogo</h3>
                  <p className="text-sm text-gray-500">Produtos e serviços</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <FileText className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Contratos</h3>
                  <p className="text-sm text-gray-500">Gestão contratual</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DollarSign className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Orçamentos</h3>
                  <p className="text-sm text-gray-500">Controle financeiro</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}