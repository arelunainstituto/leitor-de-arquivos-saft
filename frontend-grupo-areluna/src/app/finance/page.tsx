'use client'

import { useState } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  Filter,
  DollarSign,
  TrendingUp,
  TrendingDown,
  CreditCard,
  Receipt,
  Calendar,
  Building,
  User,
  CheckCircle,
  Clock,
  AlertTriangle,
  Download,
  Eye
} from 'lucide-react'

interface FinancialTransaction {
  id: string
  transactionNumber: string
  type: 'receivable' | 'payable'
  description: string
  company: string
  contact: string
  amount: number
  dueDate: string
  status: 'pending' | 'paid' | 'overdue' | 'cancelled'
  category: string
  paymentMethod?: string
}

const mockTransactions: FinancialTransaction[] = [
  {
    id: '1',
    transactionNumber: 'AR-2024-001',
    type: 'receivable',
    description: 'Serviços de consultoria - Janeiro',
    company: 'Empresa ABC Lda',
    contact: 'João Silva',
    amount: 5500.00,
    dueDate: '2024-01-20',
    status: 'pending',
    category: 'Serviços',
    paymentMethod: 'Transferência'
  },
  {
    id: '2',
    transactionNumber: 'AP-2024-001',
    type: 'payable',
    description: 'Fornecimento de equipamentos',
    company: 'TechSupply Lda',
    contact: 'Maria Santos',
    amount: 2800.00,
    dueDate: '2024-01-25',
    status: 'paid',
    category: 'Equipamentos',
    paymentMethod: 'Multibanco'
  },
  {
    id: '3',
    transactionNumber: 'AR-2024-002',
    type: 'receivable',
    description: 'Licenças de software - Anual',
    company: 'Software Solutions',
    contact: 'Pedro Costa',
    amount: 12000.00,
    dueDate: '2024-01-15',
    status: 'overdue',
    category: 'Software',
    paymentMethod: 'Cheque'
  },
  {
    id: '4',
    transactionNumber: 'AP-2024-002',
    type: 'payable',
    description: 'Aluguer de escritório - Janeiro',
    company: 'Imobiliária Central',
    contact: 'Ana Oliveira',
    amount: 1500.00,
    dueDate: '2024-02-01',
    status: 'pending',
    category: 'Instalações',
    paymentMethod: 'Transferência'
  }
]

const statusConfig = {
  pending: { color: 'bg-yellow-100 text-yellow-800', icon: Clock, label: 'Pendente' },
  paid: { color: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'Pago' },
  overdue: { color: 'bg-red-100 text-red-800', icon: AlertTriangle, label: 'Em Atraso' },
  cancelled: { color: 'bg-gray-100 text-gray-800', icon: AlertTriangle, label: 'Cancelado' }
}

const typeConfig = {
  receivable: { color: 'bg-green-50 text-green-700', icon: TrendingUp, label: 'A Receber' },
  payable: { color: 'bg-red-50 text-red-700', icon: TrendingDown, label: 'A Pagar' }
}

export default function FinancePage() {
  const [transactions] = useState<FinancialTransaction[]>(mockTransactions)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [typeFilter, setTypeFilter] = useState<string>('all')

  const filteredTransactions = transactions.filter(transaction => {
    const matchesSearch = transaction.transactionNumber.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.company.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         transaction.contact.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || transaction.status === statusFilter
    const matchesType = typeFilter === 'all' || transaction.type === typeFilter
    return matchesSearch && matchesStatus && matchesType
  })

  const totalReceivables = transactions.filter(t => t.type === 'receivable' && t.status !== 'cancelled').reduce((sum, t) => sum + t.amount, 0)
  const totalPayables = transactions.filter(t => t.type === 'payable' && t.status !== 'cancelled').reduce((sum, t) => sum + t.amount, 0)
  const overdueCount = transactions.filter(t => t.status === 'overdue').length
  const pendingCount = transactions.filter(t => t.status === 'pending').length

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
              <DollarSign className="h-8 w-8 text-green-600" />
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-gray-900">Finanças</h1>
                <p className="text-sm text-gray-500">Gestão financeira e contas a pagar/receber</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <Download className="h-4 w-4 mr-2" />
                Relatório
              </button>
              <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-green-600 hover:bg-green-700">
                <Plus className="h-4 w-4 mr-2" />
                Nova Transação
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
                  <TrendingUp className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">A Receber</dt>
                    <dd className="text-lg font-medium text-gray-900">€{totalReceivables.toLocaleString()}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingDown className="h-6 w-6 text-red-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">A Pagar</dt>
                    <dd className="text-lg font-medium text-gray-900">€{totalPayables.toLocaleString()}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-6 w-6 text-red-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Em Atraso</dt>
                    <dd className="text-lg font-medium text-gray-900">{overdueCount}</dd>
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
                    <dd className="text-lg font-medium text-gray-900">{pendingCount}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Cash Flow Summary */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4 border-b border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">Fluxo de Caixa</h3>
          </div>
          <div className="p-6">
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">
                  €{(totalReceivables - totalPayables).toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">Saldo Líquido</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">
                  €{totalReceivables.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">Total a Receber</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-red-600">
                  €{totalPayables.toLocaleString()}
                </div>
                <div className="text-sm text-gray-500">Total a Pagar</div>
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
                    className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-green-500 focus:border-green-500"
                    placeholder="Buscar transações, empresas ou contactos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <select
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                  value={typeFilter}
                  onChange={(e) => setTypeFilter(e.target.value)}
                >
                  <option value="all">Todos os Tipos</option>
                  <option value="receivable">A Receber</option>
                  <option value="payable">A Pagar</option>
                </select>
                <select
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-green-500 focus:border-green-500 sm:text-sm rounded-md"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">Todos os Status</option>
                  <option value="pending">Pendente</option>
                  <option value="paid">Pago</option>
                  <option value="overdue">Em Atraso</option>
                  <option value="cancelled">Cancelado</option>
                </select>
                <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtros
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Transactions Table */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {filteredTransactions.map((transaction) => {
              const StatusIcon = statusConfig[transaction.status].icon
              const TypeIcon = typeConfig[transaction.type].icon
              return (
                <li key={transaction.id}>
                  <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className={`h-10 w-10 rounded-full flex items-center justify-center ${transaction.type === 'receivable' ? 'bg-green-100' : 'bg-red-100'}`}>
                            <TypeIcon className={`h-5 w-5 ${transaction.type === 'receivable' ? 'text-green-600' : 'text-red-600'}`} />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="flex items-center">
                            <p className="text-sm font-medium text-blue-600 truncate">
                              {transaction.transactionNumber}
                            </p>
                            <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[transaction.status].color}`}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {statusConfig[transaction.status].label}
                            </span>
                            <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${typeConfig[transaction.type].color}`}>
                              <TypeIcon className="h-3 w-3 mr-1" />
                              {typeConfig[transaction.type].label}
                            </span>
                          </div>
                          <p className="text-sm text-gray-900 mt-1">
                            {transaction.description}
                          </p>
                          <div className="flex items-center mt-1">
                            <Building className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500 mr-4">
                              {transaction.company}
                            </p>
                            <User className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500">
                              {transaction.contact}
                            </p>
                          </div>
                          <div className="flex items-center mt-1">
                            <Receipt className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500 mr-4">
                              {transaction.category}
                            </p>
                            {transaction.paymentMethod && (
                              <>
                                <CreditCard className="h-4 w-4 text-gray-400 mr-1" />
                                <p className="text-sm text-gray-500">
                                  {transaction.paymentMethod}
                                </p>
                              </>
                            )}
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-6">
                        <div className="text-right">
                          <p className={`text-lg font-medium ${transaction.type === 'receivable' ? 'text-green-600' : 'text-red-600'}`}>
                            {transaction.type === 'receivable' ? '+' : '-'}€{transaction.amount.toLocaleString()}
                          </p>
                          <div className="flex items-center text-sm text-gray-500">
                            <Calendar className="h-4 w-4 mr-1" />
                            {new Date(transaction.dueDate).toLocaleDateString('pt-BR')}
                          </div>
                        </div>
                        <div className="flex-shrink-0">
                          <button className="text-gray-400 hover:text-gray-600">
                            <Eye className="h-5 w-5" />
                          </button>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {filteredTransactions.length === 0 && (
          <div className="text-center py-12">
            <DollarSign className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma transação encontrada</h3>
            <p className="mt-1 text-sm text-gray-500">
              Tente ajustar os filtros ou criar uma nova transação.
            </p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <TrendingUp className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Faturação</h3>
                  <p className="text-sm text-gray-500">Emitir faturas</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Receipt className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Recibos</h3>
                  <p className="text-sm text-gray-500">Gestão de pagamentos</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <CreditCard className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Bancos</h3>
                  <p className="text-sm text-gray-500">Conciliação bancária</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Download className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Relatórios</h3>
                  <p className="text-sm text-gray-500">Análise financeira</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}