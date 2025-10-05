'use client'

import { useState } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  Filter,
  Package,
  Tag,
  DollarSign,
  Barcode,
  Image,
  Edit,
  Trash2,
  Eye,
  Star,
  TrendingUp,
  AlertTriangle,
  CheckCircle,
  Clock,
  ShoppingCart
} from 'lucide-react'
import { formatCurrency, formatNumber, formatDate, formatCompactNumber } from '@/lib/utils'

interface CatalogItem {
  id: string
  sku: string
  name: string
  description: string
  category: string
  price: number
  cost: number
  stock: number
  minStock: number
  status: 'active' | 'inactive' | 'discontinued'
  supplier: string
  brand: string
  weight: number
  dimensions: string
  image: string
  rating: number
  sales: number
  lastUpdated: string
}

const mockCatalogItems: CatalogItem[] = [
  {
    id: '1',
    sku: 'PRD-001',
    name: 'Laptop Dell Inspiron 15',
    description: 'Laptop para uso profissional com processador Intel i7',
    category: 'Informática',
    price: 899.99,
    cost: 650.00,
    stock: 25,
    minStock: 5,
    status: 'active',
    supplier: 'Dell Portugal',
    brand: 'Dell',
    weight: 2.1,
    dimensions: '35.8 x 24.7 x 1.8 cm',
    image: '/images/laptop-dell.jpg',
    rating: 4.5,
    sales: 156,
    lastUpdated: '2024-01-15'
  },
  {
    id: '2',
    sku: 'PRD-002',
    name: 'Cadeira Ergonómica Premium',
    description: 'Cadeira de escritório com suporte lombar ajustável',
    category: 'Mobiliário',
    price: 299.99,
    cost: 180.00,
    stock: 12,
    minStock: 3,
    status: 'active',
    supplier: 'Mobiliário Moderno Lda',
    brand: 'ErgoChair',
    weight: 18.5,
    dimensions: '65 x 65 x 120 cm',
    image: '/images/cadeira-ergonomica.jpg',
    rating: 4.8,
    sales: 89,
    lastUpdated: '2024-01-12'
  },
  {
    id: '3',
    sku: 'PRD-003',
    name: 'Monitor 4K 27 polegadas',
    description: 'Monitor profissional com resolução 4K e calibração de cores',
    category: 'Informática',
    price: 449.99,
    cost: 320.00,
    stock: 8,
    minStock: 2,
    status: 'active',
    supplier: 'Tech Solutions',
    brand: 'Samsung',
    weight: 6.2,
    dimensions: '61.3 x 36.3 x 5.9 cm',
    image: '/images/monitor-4k.jpg',
    rating: 4.7,
    sales: 67,
    lastUpdated: '2024-01-10'
  },
  {
    id: '4',
    sku: 'PRD-004',
    name: 'Impressora Multifunções',
    description: 'Impressora laser com scanner e fax integrados',
    category: 'Informática',
    price: 199.99,
    cost: 140.00,
    stock: 2,
    minStock: 5,
    status: 'active',
    supplier: 'HP Portugal',
    brand: 'HP',
    weight: 12.8,
    dimensions: '42 x 35 x 28 cm',
    image: '/images/impressora-hp.jpg',
    rating: 4.2,
    sales: 134,
    lastUpdated: '2024-01-08'
  },
  {
    id: '5',
    sku: 'PRD-005',
    name: 'Mesa de Reuniões Oval',
    description: 'Mesa de reuniões para 8 pessoas em madeira de carvalho',
    category: 'Mobiliário',
    price: 1299.99,
    cost: 850.00,
    stock: 0,
    minStock: 1,
    status: 'discontinued',
    supplier: 'Madeiras Nobres SA',
    brand: 'ClassicWood',
    weight: 85.0,
    dimensions: '240 x 120 x 75 cm',
    image: '/images/mesa-reunioes.jpg',
    rating: 4.9,
    sales: 23,
    lastUpdated: '2023-12-20'
  }
]

const statusConfig = {
  active: { color: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'Ativo' },
  inactive: { color: 'bg-gray-100 text-gray-800', icon: Clock, label: 'Inativo' },
  discontinued: { color: 'bg-red-100 text-red-800', icon: AlertTriangle, label: 'Descontinuado' }
}

export default function CatalogPage() {
  const [items] = useState<CatalogItem[]>(mockCatalogItems)
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState<string>('all')
  const [statusFilter, setStatusFilter] = useState<string>('all')

  const filteredItems = items.filter(item => {
    const matchesSearch = item.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.sku.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.description.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.brand.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         item.supplier.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesCategory = categoryFilter === 'all' || item.category === categoryFilter
    const matchesStatus = statusFilter === 'all' || item.status === statusFilter
    return matchesSearch && matchesCategory && matchesStatus
  })

  const totalItems = items.length
  const activeItems = items.filter(i => i.status === 'active').length
  const lowStockItems = items.filter(i => i.stock <= i.minStock).length
  const totalValue = items.reduce((sum, item) => sum + (item.price * item.stock), 0)

  const getStockStatus = (item: CatalogItem) => {
    if (item.stock === 0) return { color: 'text-red-600', label: 'Sem Stock' }
    if (item.stock <= item.minStock) return { color: 'text-yellow-600', label: 'Stock Baixo' }
    return { color: 'text-green-600', label: 'Em Stock' }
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
              <Package className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-gray-900">Catálogo de Produtos</h1>
                <p className="text-sm text-gray-500">Gestão de produtos, preços e inventário</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <Tag className="h-4 w-4 mr-2" />
                Categorias
              </button>
              <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Novo Produto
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
                  <Package className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Produtos</dt>
                    <dd className="text-lg font-medium text-gray-900">{totalItems}</dd>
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
                    <dt className="text-sm font-medium text-gray-500 truncate">Produtos Ativos</dt>
                    <dd className="text-lg font-medium text-gray-900">{activeItems}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <AlertTriangle className="h-6 w-6 text-yellow-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Stock Baixo</dt>
                    <dd className="text-lg font-medium text-gray-900">{lowStockItems}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DollarSign className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Valor Total</dt>
                    <dd className="text-lg font-medium text-gray-900">{formatCurrency(totalValue)}</dd>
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
                    placeholder="Buscar produtos, SKU, marca ou fornecedor..."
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
                  <option value="Informática">Informática</option>
                  <option value="Mobiliário">Mobiliário</option>
                </select>
                <select
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">Todos os Status</option>
                  <option value="active">Ativo</option>
                  <option value="inactive">Inativo</option>
                  <option value="discontinued">Descontinuado</option>
                </select>
                <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtros
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Products Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredItems.map((item) => {
            const StatusIcon = statusConfig[item.status].icon
            const stockStatus = getStockStatus(item)
            const margin = ((item.price - item.cost) / item.price * 100).toFixed(1)
            
            return (
              <div key={item.id} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow">
                <div className="relative">
                  <div className="aspect-w-16 aspect-h-9 bg-gray-200 rounded-t-lg">
                    <div className="flex items-center justify-center h-48">
                      <Image className="h-16 w-16 text-gray-400" />
                    </div>
                  </div>
                  <div className="absolute top-2 right-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[item.status].color}`}>
                      <StatusIcon className="h-3 w-3 mr-1" />
                      {statusConfig[item.status].label}
                    </span>
                  </div>
                  <div className="absolute top-2 left-2">
                    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${stockStatus.color === 'text-red-600' ? 'bg-red-100 text-red-800' : stockStatus.color === 'text-yellow-600' ? 'bg-yellow-100 text-yellow-800' : 'bg-green-100 text-green-800'}`}>
                      {stockStatus.label}
                    </span>
                  </div>
                </div>
                
                <div className="p-6">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-medium text-gray-900 truncate">
                      {item.name}
                    </h3>
                    <div className="flex items-center">
                      <Star className="h-4 w-4 text-yellow-400 fill-current" />
                      <span className="ml-1 text-sm text-gray-600">{item.rating}</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm text-gray-500">SKU: {item.sku}</span>
                    <span className="text-sm text-gray-500">{item.brand}</span>
                  </div>
                  
                  <p className="text-sm text-gray-600 mb-4 line-clamp-2">
                    {item.description}
                  </p>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <p className="text-2xl font-bold text-gray-900">{formatCurrency(item.price)}</p>
                      <p className="text-sm text-gray-500">Custo: {formatCurrency(item.cost)}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm font-medium text-green-600">+{margin}%</p>
                      <p className="text-xs text-gray-500">Margem</p>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between mb-4">
                    <div className="flex items-center">
                      <Package className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-sm text-gray-600">Stock: {item.stock}</span>
                    </div>
                    <div className="flex items-center">
                      <TrendingUp className="h-4 w-4 text-gray-400 mr-1" />
                      <span className="text-sm text-gray-600">{item.sales} vendas</span>
                    </div>
                  </div>
                  
                  <div className="flex items-center justify-between text-xs text-gray-500 mb-4">
                    <span>Categoria: {item.category}</span>
                    <span>Atualizado: {formatDate(item.lastUpdated)}</span>
                  </div>
                  
                  <div className="flex space-x-2">
                    <button className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                      <Eye className="h-4 w-4 mr-1" />
                      Ver
                    </button>
                    <button className="flex-1 inline-flex items-center justify-center px-3 py-2 border border-gray-300 shadow-sm text-sm font-medium rounded-md text-gray-700 bg-white hover:bg-gray-50">
                      <Edit className="h-4 w-4 mr-1" />
                      Editar
                    </button>
                    <button className="inline-flex items-center justify-center px-3 py-2 border border-red-300 shadow-sm text-sm font-medium rounded-md text-red-700 bg-white hover:bg-red-50">
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>

        {filteredItems.length === 0 && (
          <div className="text-center py-12">
            <Package className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum produto encontrado</h3>
            <p className="mt-1 text-sm text-gray-500">
              Tente ajustar os filtros ou adicionar um novo produto.
            </p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Tag className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Categorias</h3>
                  <p className="text-sm text-gray-500">Gestão de categorias</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DollarSign className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Listas de Preços</h3>
                  <p className="text-sm text-gray-500">Gestão de preçários</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Barcode className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Códigos de Barras</h3>
                  <p className="text-sm text-gray-500">Gestão de códigos</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <ShoppingCart className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Fornecedores</h3>
                  <p className="text-sm text-gray-500">Gestão de fornecedores</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}