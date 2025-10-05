import Link from 'next/link'
import { 
  FileSearch, BarChart3, Users, Settings, Building2, Package, 
  Truck, Calendar, ShoppingCart, CreditCard, UserCheck, 
  Stethoscope, MessageSquare, FileText, TrendingUp, Shield,
  Clock, Bell, Activity
} from 'lucide-react'

export default function Home() {
  const stats = [
    { name: 'Pedidos Intercompany', value: '12', change: '+4.75%', changeType: 'positive' },
    { name: 'Solicitações Logística', value: '8', change: '+54.02%', changeType: 'positive' },
    { name: 'Consultas Clínicas', value: '24', change: '-1.39%', changeType: 'negative' },
    { name: 'Fornecedores Ativos', value: '156', change: '+10.18%', changeType: 'positive' },
    { name: 'Usuários Online', value: '47', change: '+12.5%', changeType: 'positive' },
    { name: 'Transações Hoje', value: '2.4k', change: '+8.2%', changeType: 'positive' },
  ]

  const coreModules = [
    {
      name: 'Pedidos Intercompany',
      description: 'Gerenciar pedidos entre empresas do grupo',
      href: '/intercompany',
      icon: Building2,
      color: 'bg-blue-500',
      badge: '12 ativos'
    },
    {
      name: 'Empresas do Grupo',
      description: 'Vespasian, AreLuna, Pinklegion, ProStoral, Nuvens, Papagaio',
      href: '/companies',
      icon: Building2,
      color: 'bg-green-500',
      badge: '6 empresas'
    },
    {
      name: 'Logística & Frota',
      description: 'Gestão de veículos, manutenção e entregas',
      href: '/logistics',
      icon: Truck,
      color: 'bg-indigo-500',
      badge: '8 veículos'
    },
    {
      name: 'Clínica AreLuna',
      description: 'Agendamentos, consultas e gestão clínica',
      href: '/clinic',
      icon: Stethoscope,
      color: 'bg-red-500',
      badge: '24 consultas'
    }
  ]

  const businessModules = [
    {
      name: 'Procurement',
      description: 'Solicitações de compra e fornecedores',
      href: '/procurement',
      icon: ShoppingCart,
      color: 'bg-purple-500',
      badge: 'Novo'
    },
    {
      name: 'Financeiro',
      description: 'Contas a pagar, receber e fluxo de caixa',
      href: '/finance',
      icon: CreditCard,
      color: 'bg-emerald-500',
      badge: 'R$ 2.4M'
    },
    {
      name: 'Recursos Humanos',
      description: 'Gestão de colaboradores e departamentos',
      href: '/hr',
      icon: Users,
      color: 'bg-cyan-500',
      badge: '156 pessoas'
    },
    {
      name: 'Catálogo & Preços',
      description: 'Produtos, serviços e tabelas de preço',
      href: '/catalog',
      icon: Package,
      color: 'bg-amber-500',
      badge: '2.1k itens'
    }
  ]

  const systemModules = [
    {
      name: '2 Logs - Acesso Direto',
      description: 'Visualizar logs do sistema sem autenticação',
      href: '/logs',
      icon: FileSearch,
      color: 'bg-orange-500',
      badge: 'Direto'
    },
    {
      name: 'Relatórios & BI',
      description: 'Dashboards, análises e exportações',
      href: '/reports',
      icon: BarChart3,
      color: 'bg-violet-500',
      badge: 'Analytics'
    },
    {
      name: 'Integrações',
      description: 'Microsoft Graph, Zoho CRM, Evolution API',
      href: '/integrations',
      icon: MessageSquare,
      color: 'bg-teal-500',
      badge: '3 ativas'
    },
    {
      name: 'Configurações',
      description: 'Sistema, usuários e permissões',
      href: '/settings',
      icon: Settings,
      color: 'bg-gray-500',
      badge: 'Admin'
    }
  ]

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex justify-between items-center py-6">
            <div className="flex items-center">
              <Package className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-gray-900">ERP Grupo AreLuna</h1>
                <p className="text-sm text-gray-500">Sistema Integrado de Gestão Empresarial</p>
              </div>
            </div>
            <div className="flex items-center space-x-4">
              <div className="flex items-center space-x-2">
                <Activity className="h-5 w-5 text-green-500" />
                <span className="text-sm text-gray-600">Sistema Online</span>
              </div>
              <div className="flex items-center space-x-2">
                <Clock className="h-5 w-5 text-blue-500" />
                <span className="text-sm text-gray-600">{new Date().toLocaleTimeString('pt-BR')}</span>
              </div>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Welcome Section */}
        <div className="mb-8">
          <h2 className="text-3xl font-bold text-gray-900 mb-2">
            Bem-vindo ao ERP Grupo AreLuna
          </h2>
          <p className="text-lg text-gray-600">
            Sistema ERP integrado que revolucionou nossa gestão empresarial, proporcionando visibilidade completa e controle total dos processos de todas as empresas do grupo.
          </p>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-6 mb-8">
          {stats.map((item) => (
            <div key={item.name} className="bg-white overflow-hidden shadow rounded-lg">
              <div className="p-5">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <TrendingUp className="h-6 w-6 text-gray-400" />
                  </div>
                  <div className="ml-5 w-0 flex-1">
                    <dl>
                      <dt className="text-sm font-medium text-gray-500 truncate">{item.name}</dt>
                      <dd>
                        <div className="text-lg font-medium text-gray-900">{item.value}</div>
                      </dd>
                    </dl>
                  </div>
                </div>
              </div>
              <div className="bg-gray-50 px-5 py-3">
                <div className="text-sm">
                  <span
                    className={`font-medium ${
                      item.changeType === 'positive' ? 'text-green-600' : 'text-red-600'
                    }`}
                  >
                    {item.change}
                  </span>
                  <span className="text-gray-500"> desde o último mês</span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* Core Modules */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Building2 className="h-6 w-6 mr-2 text-blue-600" />
            Módulos Principais
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {coreModules.map((module) => (
              <Link
                key={module.name}
                href={module.href}
                className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-blue-500 rounded-lg shadow hover:shadow-md transition-all duration-200 hover:scale-105"
              >
                <div className="flex items-center justify-between">
                  <span className={`rounded-lg inline-flex p-3 ${module.color} text-white`}>
                    <module.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {module.badge}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    <span className="absolute inset-0" aria-hidden="true" />
                    {module.name}
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">{module.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Business Modules */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <BarChart3 className="h-6 w-6 mr-2 text-purple-600" />
            Módulos de Negócio
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {businessModules.map((module) => (
              <Link
                key={module.name}
                href={module.href}
                className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-purple-500 rounded-lg shadow hover:shadow-md transition-all duration-200 hover:scale-105"
              >
                <div className="flex items-center justify-between">
                  <span className={`rounded-lg inline-flex p-3 ${module.color} text-white`}>
                    <module.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {module.badge}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    <span className="absolute inset-0" aria-hidden="true" />
                    {module.name}
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">{module.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* System Modules */}
        <div className="mb-8">
          <h3 className="text-xl font-semibold text-gray-900 mb-4 flex items-center">
            <Settings className="h-6 w-6 mr-2 text-gray-600" />
            Sistema & Administração
          </h3>
          <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {systemModules.map((module) => (
              <Link
                key={module.name}
                href={module.href}
                className="relative group bg-white p-6 focus-within:ring-2 focus-within:ring-inset focus-within:ring-gray-500 rounded-lg shadow hover:shadow-md transition-all duration-200 hover:scale-105"
              >
                <div className="flex items-center justify-between">
                  <span className={`rounded-lg inline-flex p-3 ${module.color} text-white`}>
                    <module.icon className="h-6 w-6" aria-hidden="true" />
                  </span>
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-gray-800">
                    {module.badge}
                  </span>
                </div>
                <div className="mt-4">
                  <h3 className="text-lg font-medium text-gray-900">
                    <span className="absolute inset-0" aria-hidden="true" />
                    {module.name}
                  </h3>
                  <p className="mt-2 text-sm text-gray-500">{module.description}</p>
                </div>
              </Link>
            ))}
          </div>
        </div>

        {/* Quick Stats Footer */}
        <div className="bg-white rounded-lg shadow p-6">
          <div className="flex items-center justify-between">
            <div>
              <h4 className="text-lg font-medium text-gray-900">Status do Sistema</h4>
              <p className="text-sm text-gray-500">Última atualização: {new Date().toLocaleString('pt-BR')}</p>
            </div>
            <div className="flex items-center space-x-6">
              <div className="text-center">
                <div className="text-2xl font-bold text-green-600">99.9%</div>
                <div className="text-sm text-gray-500">Uptime</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-blue-600">47</div>
                <div className="text-sm text-gray-500">Usuários Online</div>
              </div>
              <div className="text-center">
                <div className="text-2xl font-bold text-purple-600">6</div>
                <div className="text-sm text-gray-500">Empresas Ativas</div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}
