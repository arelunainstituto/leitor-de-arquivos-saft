'use client'

import { useState } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  Building2,
  MapPin,
  Users,
  Phone,
  Mail,
  Globe,
  Calendar
} from 'lucide-react'

interface Company {
  id: string
  name: string
  type: string
  address: string
  phone: string
  email: string
  website: string
  employees: number
  founded: string
  status: 'active' | 'inactive'
  logo: string
}

const companies: Company[] = [
  {
    id: '1',
    name: 'Vespasian Ventures',
    type: 'Holding',
    address: 'Lisboa, Portugal',
    phone: '+351 21 123 4567',
    email: 'info@vespasianventures.com',
    website: 'www.vespasianventures.com',
    employees: 15,
    founded: '2020',
    status: 'active',
    logo: '🏢'
  },
  {
    id: '2',
    name: 'Instituto AreLuna',
    type: 'Clínica Médica',
    address: 'Porto, Portugal',
    phone: '+351 22 987 6543',
    email: 'contato@institutoareluna.pt',
    website: 'www.institutoareluna.pt',
    employees: 45,
    founded: '2021',
    status: 'active',
    logo: '🏥'
  },
  {
    id: '3',
    name: 'ProStoral',
    type: 'Dispositivos Médicos',
    address: 'Coimbra, Portugal',
    phone: '+351 23 456 7890',
    email: 'vendas@prostoral.pt',
    website: 'www.prostoral.pt',
    employees: 32,
    founded: '2021',
    status: 'active',
    logo: '🦷'
  },
  {
    id: '4',
    name: 'Pinklegion',
    type: 'Comércio de Veículos',
    address: 'Braga, Portugal',
    phone: '+351 25 321 9876',
    email: 'info@pinklegion.pt',
    website: 'www.pinklegion.pt',
    employees: 28,
    founded: '2022',
    status: 'active',
    logo: '🚗'
  },
  {
    id: '5',
    name: 'Nuvens Autóctones',
    type: 'Logística e Transporte',
    address: 'Aveiro, Portugal',
    phone: '+351 23 654 3210',
    email: 'operacoes@nuvensautoctones.pt',
    website: 'www.nuvensautoctones.pt',
    employees: 67,
    founded: '2022',
    status: 'active',
    logo: '🚛'
  },
  {
    id: '6',
    name: 'Papagaio Fotogénico',
    type: 'Marketing Digital',
    address: 'Faro, Portugal',
    phone: '+351 28 147 2580',
    email: 'criativo@papagaiofotogenico.pt',
    website: 'www.papagaiofotogenico.pt',
    employees: 18,
    founded: '2023',
    status: 'active',
    logo: '📸'
  }
]

export default function CompaniesPage() {
  const [searchTerm, setSearchTerm] = useState('')

  const filteredCompanies = companies.filter(company =>
    company.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.type.toLowerCase().includes(searchTerm.toLowerCase()) ||
    company.address.toLowerCase().includes(searchTerm.toLowerCase())
  )

  const totalEmployees = companies.reduce((sum, company) => sum + company.employees, 0)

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
              <Building2 className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-gray-900">Empresas do Grupo</h1>
                <p className="text-sm text-gray-500">Gestão das empresas do Grupo AreLuna</p>
              </div>
            </div>
            <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
              <Plus className="h-4 w-4 mr-2" />
              Nova Empresa
            </button>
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
                  <Building2 className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Empresas</dt>
                    <dd className="text-lg font-medium text-gray-900">{companies.length}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Users className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Total Funcionários</dt>
                    <dd className="text-lg font-medium text-gray-900">{totalEmployees}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <MapPin className="h-6 w-6 text-purple-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Cidades</dt>
                    <dd className="text-lg font-medium text-gray-900">6</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Calendar className="h-6 w-6 text-orange-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Fundação</dt>
                    <dd className="text-lg font-medium text-gray-900">2020-2023</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Search */}
        <div className="bg-white shadow rounded-lg mb-6">
          <div className="px-6 py-4">
            <div className="relative">
              <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                <Search className="h-5 w-5 text-gray-400" />
              </div>
              <input
                type="text"
                className="block w-full pl-10 pr-3 py-2 border border-gray-300 rounded-md leading-5 bg-white placeholder-gray-500 focus:outline-none focus:placeholder-gray-400 focus:ring-1 focus:ring-blue-500 focus:border-blue-500"
                placeholder="Buscar empresas..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Companies Grid */}
        <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {filteredCompanies.map((company) => (
            <div key={company.id} className="bg-white overflow-hidden shadow rounded-lg hover:shadow-md transition-shadow">
              <div className="p-6">
                <div className="flex items-center">
                  <div className="flex-shrink-0">
                    <div className="h-12 w-12 rounded-lg bg-gray-100 flex items-center justify-center text-2xl">
                      {company.logo}
                    </div>
                  </div>
                  <div className="ml-4">
                    <h3 className="text-lg font-medium text-gray-900">{company.name}</h3>
                    <p className="text-sm text-gray-500">{company.type}</p>
                  </div>
                </div>
                
                <div className="mt-6 space-y-3">
                  <div className="flex items-center text-sm text-gray-500">
                    <MapPin className="h-4 w-4 mr-2" />
                    {company.address}
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Phone className="h-4 w-4 mr-2" />
                    {company.phone}
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Mail className="h-4 w-4 mr-2" />
                    {company.email}
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Globe className="h-4 w-4 mr-2" />
                    {company.website}
                  </div>
                </div>

                <div className="mt-6 flex items-center justify-between">
                  <div className="flex items-center text-sm text-gray-500">
                    <Users className="h-4 w-4 mr-1" />
                    {company.employees} funcionários
                  </div>
                  <div className="flex items-center text-sm text-gray-500">
                    <Calendar className="h-4 w-4 mr-1" />
                    Fundada em {company.founded}
                  </div>
                </div>

                <div className="mt-6">
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800">
                    Ativa
                  </span>
                </div>
              </div>
            </div>
          ))}
        </div>

        {filteredCompanies.length === 0 && (
          <div className="text-center py-12">
            <Building2 className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhuma empresa encontrada</h3>
            <p className="mt-1 text-sm text-gray-500">
              Tente ajustar o termo de busca.
            </p>
          </div>
        )}
      </main>
    </div>
  )
}