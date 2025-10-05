'use client'

import { useState } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Settings, 
  User, 
  Shield, 
  Bell, 
  Palette, 
  Globe, 
  Database, 
  Key, 
  Mail, 
  Smartphone, 
  Monitor, 
  Save, 
  RefreshCw, 
  Download, 
  Upload, 
  Trash2, 
  Eye, 
  EyeOff, 
  Check, 
  X, 
  AlertTriangle, 
  Info,
  Building,
  Users,
  CreditCard,
  FileText,
  Lock,
  Zap,
  Cloud,
  HardDrive,
  Wifi,
  Activity
} from 'lucide-react'

interface SettingSection {
  id: string
  title: string
  description: string
  icon: any
  category: string
}

const settingSections: SettingSection[] = [
  {
    id: 'profile',
    title: 'Perfil do Utilizador',
    description: 'Gerir informações pessoais e preferências',
    icon: User,
    category: 'account'
  },
  {
    id: 'security',
    title: 'Segurança',
    description: 'Passwords, autenticação e permissões',
    icon: Shield,
    category: 'account'
  },
  {
    id: 'notifications',
    title: 'Notificações',
    description: 'Configurar alertas e comunicações',
    icon: Bell,
    category: 'account'
  },
  {
    id: 'appearance',
    title: 'Aparência',
    description: 'Tema, idioma e personalização',
    icon: Palette,
    category: 'interface'
  },
  {
    id: 'language',
    title: 'Idioma e Região',
    description: 'Configurações de localização',
    icon: Globe,
    category: 'interface'
  },
  {
    id: 'display',
    title: 'Visualização',
    description: 'Layout, densidade e preferências de UI',
    icon: Monitor,
    category: 'interface'
  },
  {
    id: 'company',
    title: 'Empresa',
    description: 'Informações da organização',
    icon: Building,
    category: 'organization'
  },
  {
    id: 'users',
    title: 'Utilizadores',
    description: 'Gestão de contas e permissões',
    icon: Users,
    category: 'organization'
  },
  {
    id: 'billing',
    title: 'Faturação',
    description: 'Planos, pagamentos e faturas',
    icon: CreditCard,
    category: 'organization'
  },
  {
    id: 'database',
    title: 'Base de Dados',
    description: 'Configurações de conexão e backup',
    icon: Database,
    category: 'system'
  },
  {
    id: 'integrations',
    title: 'Integrações',
    description: 'APIs, webhooks e conectores',
    icon: Zap,
    category: 'system'
  },
  {
    id: 'storage',
    title: 'Armazenamento',
    description: 'Gestão de ficheiros e espaço',
    icon: HardDrive,
    category: 'system'
  },
  {
    id: 'network',
    title: 'Rede',
    description: 'Configurações de conectividade',
    icon: Wifi,
    category: 'system'
  },
  {
    id: 'monitoring',
    title: 'Monitorização',
    description: 'Logs, métricas e performance',
    icon: Activity,
    category: 'system'
  },
  {
    id: 'backup',
    title: 'Backup e Recuperação',
    description: 'Políticas de backup e restore',
    icon: Cloud,
    category: 'system'
  }
]

const categories = [
  { id: 'account', name: 'Conta', icon: User },
  { id: 'interface', name: 'Interface', icon: Palette },
  { id: 'organization', name: 'Organização', icon: Building },
  { id: 'system', name: 'Sistema', icon: Settings }
]

export default function SettingsPage() {
  const [activeCategory, setActiveCategory] = useState('account')
  const [activeSection, setActiveSection] = useState<string | null>(null)
  const [showPassword, setShowPassword] = useState(false)
  const [isDarkMode, setIsDarkMode] = useState(false)
  const [language, setLanguage] = useState('pt-BR')
  const [notifications, setNotifications] = useState({
    email: true,
    push: true,
    sms: false,
    desktop: true
  })

  const filteredSections = settingSections.filter(section => section.category === activeCategory)

  const handleSave = () => {
    // Simulate save action
    alert('Configurações guardadas com sucesso!')
  }

  const handleReset = () => {
    // Simulate reset action
    if (confirm('Tem a certeza que deseja repor as configurações padrão?')) {
      alert('Configurações repostas!')
    }
  }

  const handleExport = () => {
    // Simulate export action
    alert('Configurações exportadas!')
  }

  const handleImport = () => {
    // Simulate import action
    const input = document.createElement('input')
    input.type = 'file'
    input.accept = '.json'
    input.onchange = () => {
      alert('Configurações importadas!')
    }
    input.click()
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
              <Settings className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-gray-900">Configurações</h1>
                <p className="text-sm text-gray-500">Gerir preferências e configurações do sistema</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button 
                onClick={handleReset}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <RefreshCw className="h-4 w-4 mr-2" />
                Repor
              </button>
              <button 
                onClick={handleExport}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <Download className="h-4 w-4 mr-2" />
                Exportar
              </button>
              <button 
                onClick={handleImport}
                className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50"
              >
                <Upload className="h-4 w-4 mr-2" />
                Importar
              </button>
              <button 
                onClick={handleSave}
                className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700"
              >
                <Save className="h-4 w-4 mr-2" />
                Guardar
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="flex">
          {/* Sidebar */}
          <div className="w-64 flex-shrink-0 mr-8">
            <nav className="space-y-1">
              {categories.map((category) => {
                const Icon = category.icon
                return (
                  <button
                    key={category.id}
                    onClick={() => {
                      setActiveCategory(category.id)
                      setActiveSection(null)
                    }}
                    className={`w-full flex items-center px-3 py-2 text-sm font-medium rounded-md ${
                      activeCategory === category.id
                        ? 'bg-blue-100 text-blue-700'
                        : 'text-gray-600 hover:bg-gray-50 hover:text-gray-900'
                    }`}
                  >
                    <Icon className="h-5 w-5 mr-3" />
                    {category.name}
                  </button>
                )
              })}
            </nav>
          </div>

          {/* Content */}
          <div className="flex-1">
            {!activeSection ? (
              /* Category Overview */
              <div>
                <div className="mb-6">
                  <h2 className="text-xl font-semibold text-gray-900">
                    {categories.find(c => c.id === activeCategory)?.name}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    Configurações relacionadas com {categories.find(c => c.id === activeCategory)?.name.toLowerCase()}
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  {filteredSections.map((section) => {
                    const Icon = section.icon
                    return (
                      <div
                        key={section.id}
                        onClick={() => setActiveSection(section.id)}
                        className="bg-white p-6 rounded-lg shadow hover:shadow-md transition-shadow cursor-pointer border border-gray-200 hover:border-blue-300"
                      >
                        <div className="flex items-center mb-3">
                          <Icon className="h-6 w-6 text-blue-600" />
                          <h3 className="ml-3 text-lg font-medium text-gray-900">
                            {section.title}
                          </h3>
                        </div>
                        <p className="text-sm text-gray-500">
                          {section.description}
                        </p>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              /* Section Detail */
              <div>
                <div className="mb-6">
                  <button
                    onClick={() => setActiveSection(null)}
                    className="flex items-center text-sm text-gray-500 hover:text-gray-700 mb-2"
                  >
                    <ArrowLeft className="h-4 w-4 mr-1" />
                    Voltar
                  </button>
                  <h2 className="text-xl font-semibold text-gray-900">
                    {settingSections.find(s => s.id === activeSection)?.title}
                  </h2>
                  <p className="text-sm text-gray-500 mt-1">
                    {settingSections.find(s => s.id === activeSection)?.description}
                  </p>
                </div>

                {/* Dynamic content based on active section */}
                <div className="bg-white shadow rounded-lg">
                  <div className="px-6 py-4">
                    {activeSection === 'profile' && (
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Nome completo</label>
                          <input
                            type="text"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            defaultValue="Leonardo Saraiva"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Email</label>
                          <input
                            type="email"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            defaultValue="leonardo@areluna.com"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Cargo</label>
                          <input
                            type="text"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            defaultValue="CEO"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Telefone</label>
                          <input
                            type="tel"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            defaultValue="+351 912 345 678"
                          />
                        </div>
                      </div>
                    )}

                    {activeSection === 'security' && (
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Password atual</label>
                          <div className="mt-1 relative">
                            <input
                              type={showPassword ? "text" : "password"}
                              className="block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 pr-10 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            />
                            <button
                              type="button"
                              className="absolute inset-y-0 right-0 pr-3 flex items-center"
                              onClick={() => setShowPassword(!showPassword)}
                            >
                              {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Nova password</label>
                          <input
                            type="password"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Confirmar nova password</label>
                          <input
                            type="password"
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                          />
                        </div>
                        <div className="flex items-center">
                          <input
                            id="two-factor"
                            type="checkbox"
                            className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
                          />
                          <label htmlFor="two-factor" className="ml-2 block text-sm text-gray-900">
                            Ativar autenticação de dois fatores
                          </label>
                        </div>
                      </div>
                    )}

                    {activeSection === 'notifications' && (
                      <div className="space-y-6">
                        <div>
                          <h3 className="text-lg font-medium text-gray-900 mb-4">Preferências de notificação</h3>
                          <div className="space-y-4">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <Mail className="h-5 w-5 text-gray-400 mr-3" />
                                <div>
                                  <p className="text-sm font-medium text-gray-900">Notificações por email</p>
                                  <p className="text-sm text-gray-500">Receber alertas por email</p>
                                </div>
                              </div>
                              <button
                                onClick={() => setNotifications({...notifications, email: !notifications.email})}
                                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                                  notifications.email ? 'bg-blue-600' : 'bg-gray-200'
                                }`}
                              >
                                <span
                                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                    notifications.email ? 'translate-x-5' : 'translate-x-0'
                                  }`}
                                />
                              </button>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <Bell className="h-5 w-5 text-gray-400 mr-3" />
                                <div>
                                  <p className="text-sm font-medium text-gray-900">Notificações push</p>
                                  <p className="text-sm text-gray-500">Receber notificações no browser</p>
                                </div>
                              </div>
                              <button
                                onClick={() => setNotifications({...notifications, push: !notifications.push})}
                                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                                  notifications.push ? 'bg-blue-600' : 'bg-gray-200'
                                }`}
                              >
                                <span
                                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                    notifications.push ? 'translate-x-5' : 'translate-x-0'
                                  }`}
                                />
                              </button>
                            </div>
                            <div className="flex items-center justify-between">
                              <div className="flex items-center">
                                <Smartphone className="h-5 w-5 text-gray-400 mr-3" />
                                <div>
                                  <p className="text-sm font-medium text-gray-900">SMS</p>
                                  <p className="text-sm text-gray-500">Receber alertas por SMS</p>
                                </div>
                              </div>
                              <button
                                onClick={() => setNotifications({...notifications, sms: !notifications.sms})}
                                className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                                  notifications.sms ? 'bg-blue-600' : 'bg-gray-200'
                                }`}
                              >
                                <span
                                  className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                    notifications.sms ? 'translate-x-5' : 'translate-x-0'
                                  }`}
                                />
                              </button>
                            </div>
                          </div>
                        </div>
                      </div>
                    )}

                    {activeSection === 'appearance' && (
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700 mb-3">Tema</label>
                          <div className="flex items-center justify-between">
                            <div className="flex items-center">
                              <Palette className="h-5 w-5 text-gray-400 mr-3" />
                              <div>
                                <p className="text-sm font-medium text-gray-900">Modo escuro</p>
                                <p className="text-sm text-gray-500">Usar tema escuro na interface</p>
                              </div>
                            </div>
                            <button
                              onClick={() => setIsDarkMode(!isDarkMode)}
                              className={`relative inline-flex h-6 w-11 flex-shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out focus:outline-none focus:ring-2 focus:ring-blue-500 focus:ring-offset-2 ${
                                isDarkMode ? 'bg-blue-600' : 'bg-gray-200'
                              }`}
                            >
                              <span
                                className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                                  isDarkMode ? 'translate-x-5' : 'translate-x-0'
                                }`}
                              />
                            </button>
                          </div>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Densidade da interface</label>
                          <select className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                            <option value="comfortable">Confortável</option>
                            <option value="compact">Compacta</option>
                            <option value="spacious">Espaçosa</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {activeSection === 'language' && (
                      <div className="space-y-6">
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Idioma</label>
                          <select 
                            className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                            value={language}
                            onChange={(e) => setLanguage(e.target.value)}
                          >
                            <option value="pt-BR">Português (Brasil)</option>
                            <option value="pt-PT">Português (Portugal)</option>
                            <option value="en-US">English (US)</option>
                            <option value="es-ES">Español</option>
                            <option value="fr-FR">Français</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Fuso horário</label>
                          <select className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                            <option value="Europe/Lisbon">Europa/Lisboa (GMT+0)</option>
                            <option value="America/Sao_Paulo">América/São Paulo (GMT-3)</option>
                            <option value="Europe/London">Europa/Londres (GMT+0)</option>
                            <option value="America/New_York">América/Nova York (GMT-5)</option>
                          </select>
                        </div>
                        <div>
                          <label className="block text-sm font-medium text-gray-700">Formato de data</label>
                          <select className="mt-1 block w-full border border-gray-300 rounded-md shadow-sm py-2 px-3 focus:outline-none focus:ring-blue-500 focus:border-blue-500">
                            <option value="DD/MM/YYYY">DD/MM/YYYY</option>
                            <option value="MM/DD/YYYY">MM/DD/YYYY</option>
                            <option value="YYYY-MM-DD">YYYY-MM-DD</option>
                          </select>
                        </div>
                      </div>
                    )}

                    {/* Default content for other sections */}
                    {!['profile', 'security', 'notifications', 'appearance', 'language'].includes(activeSection) && (
                      <div className="text-center py-12">
                        <Settings className="mx-auto h-12 w-12 text-gray-400" />
                        <h3 className="mt-2 text-sm font-medium text-gray-900">
                          Configurações de {settingSections.find(s => s.id === activeSection)?.title}
                        </h3>
                        <p className="mt-1 text-sm text-gray-500">
                          Esta secção está em desenvolvimento.
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}