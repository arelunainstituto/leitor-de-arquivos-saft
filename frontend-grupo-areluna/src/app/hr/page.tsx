'use client'

import { useState } from 'react'
import Link from 'next/link'
import { 
  ArrowLeft, 
  Plus, 
  Search, 
  Filter,
  Users,
  User,
  Building,
  Calendar,
  Mail,
  Phone,
  MapPin,
  Briefcase,
  Clock,
  CheckCircle,
  AlertTriangle,
  Award,
  DollarSign
} from 'lucide-react'

interface Employee {
  id: string
  employeeId: string
  name: string
  email: string
  phone: string
  department: string
  position: string
  status: 'active' | 'inactive' | 'vacation' | 'sick_leave'
  startDate: string
  salary: number
  location: string
  manager: string
}

const mockEmployees: Employee[] = [
  {
    id: '1',
    employeeId: 'EMP-001',
    name: 'João Silva',
    email: 'joao.silva@areluna.com',
    phone: '+351 912 345 678',
    department: 'Tecnologia',
    position: 'Desenvolvedor Senior',
    status: 'active',
    startDate: '2022-03-15',
    salary: 45000,
    location: 'Lisboa',
    manager: 'Pedro Costa'
  },
  {
    id: '2',
    employeeId: 'EMP-002',
    name: 'Maria Santos',
    email: 'maria.santos@areluna.com',
    phone: '+351 923 456 789',
    department: 'Recursos Humanos',
    position: 'Gestora de RH',
    status: 'vacation',
    startDate: '2021-08-20',
    salary: 38000,
    location: 'Porto',
    manager: 'Ana Oliveira'
  },
  {
    id: '3',
    employeeId: 'EMP-003',
    name: 'Pedro Costa',
    email: 'pedro.costa@areluna.com',
    phone: '+351 934 567 890',
    department: 'Tecnologia',
    position: 'CTO',
    status: 'active',
    startDate: '2020-01-10',
    salary: 65000,
    location: 'Lisboa',
    manager: 'CEO'
  },
  {
    id: '4',
    employeeId: 'EMP-004',
    name: 'Ana Oliveira',
    email: 'ana.oliveira@areluna.com',
    phone: '+351 945 678 901',
    department: 'Finanças',
    position: 'Diretora Financeira',
    status: 'active',
    startDate: '2021-05-12',
    salary: 55000,
    location: 'Coimbra',
    manager: 'CEO'
  },
  {
    id: '5',
    employeeId: 'EMP-005',
    name: 'Carlos Ferreira',
    email: 'carlos.ferreira@areluna.com',
    phone: '+351 956 789 012',
    department: 'Marketing',
    position: 'Designer Gráfico',
    status: 'sick_leave',
    startDate: '2023-02-01',
    salary: 32000,
    location: 'Braga',
    manager: 'Sofia Pereira'
  }
]

const statusConfig = {
  active: { color: 'bg-green-100 text-green-800', icon: CheckCircle, label: 'Ativo' },
  inactive: { color: 'bg-gray-100 text-gray-800', icon: AlertTriangle, label: 'Inativo' },
  vacation: { color: 'bg-blue-100 text-blue-800', icon: Calendar, label: 'Férias' },
  sick_leave: { color: 'bg-yellow-100 text-yellow-800', icon: Clock, label: 'Baixa Médica' }
}

export default function HRPage() {
  const [employees] = useState<Employee[]>(mockEmployees)
  const [searchTerm, setSearchTerm] = useState('')
  const [statusFilter, setStatusFilter] = useState<string>('all')
  const [departmentFilter, setDepartmentFilter] = useState<string>('all')

  const filteredEmployees = employees.filter(employee => {
    const matchesSearch = employee.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.email.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.employeeId.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.department.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         employee.position.toLowerCase().includes(searchTerm.toLowerCase())
    const matchesStatus = statusFilter === 'all' || employee.status === statusFilter
    const matchesDepartment = departmentFilter === 'all' || employee.department === departmentFilter
    return matchesSearch && matchesStatus && matchesDepartment
  })

  const totalEmployees = employees.length
  const activeEmployees = employees.filter(e => e.status === 'active').length
  const onVacation = employees.filter(e => e.status === 'vacation').length
  const departments = [...new Set(employees.map(e => e.department))].length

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
              <Users className="h-8 w-8 text-blue-600" />
              <div className="ml-4">
                <h1 className="text-2xl font-bold text-gray-900">Recursos Humanos</h1>
                <p className="text-sm text-gray-500">Gestão de funcionários e departamentos</p>
              </div>
            </div>
            <div className="flex space-x-3">
              <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                <Award className="h-4 w-4 mr-2" />
                Avaliações
              </button>
              <button className="inline-flex items-center px-4 py-2 border border-transparent text-sm font-medium rounded-md text-white bg-blue-600 hover:bg-blue-700">
                <Plus className="h-4 w-4 mr-2" />
                Novo Funcionário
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
                  <Users className="h-6 w-6 text-blue-600" />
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
                  <CheckCircle className="h-6 w-6 text-green-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Ativos</dt>
                    <dd className="text-lg font-medium text-gray-900">{activeEmployees}</dd>
                  </dl>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Calendar className="h-6 w-6 text-blue-600" />
                </div>
                <div className="ml-5 w-0 flex-1">
                  <dl>
                    <dt className="text-sm font-medium text-gray-500 truncate">Em Férias</dt>
                    <dd className="text-lg font-medium text-gray-900">{onVacation}</dd>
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
                    <dt className="text-sm font-medium text-gray-500 truncate">Departamentos</dt>
                    <dd className="text-lg font-medium text-gray-900">{departments}</dd>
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
                    placeholder="Buscar funcionários, departamentos ou cargos..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                  />
                </div>
              </div>
              <div className="flex items-center space-x-4">
                <select
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                >
                  <option value="all">Todos os Status</option>
                  <option value="active">Ativo</option>
                  <option value="inactive">Inativo</option>
                  <option value="vacation">Férias</option>
                  <option value="sick_leave">Baixa Médica</option>
                </select>
                <select
                  className="block w-full pl-3 pr-10 py-2 text-base border border-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500 sm:text-sm rounded-md"
                  value={departmentFilter}
                  onChange={(e) => setDepartmentFilter(e.target.value)}
                >
                  <option value="all">Todos os Departamentos</option>
                  <option value="Tecnologia">Tecnologia</option>
                  <option value="Recursos Humanos">Recursos Humanos</option>
                  <option value="Finanças">Finanças</option>
                  <option value="Marketing">Marketing</option>
                </select>
                <button className="inline-flex items-center px-4 py-2 border border-gray-300 rounded-md shadow-sm text-sm font-medium text-gray-700 bg-white hover:bg-gray-50">
                  <Filter className="h-4 w-4 mr-2" />
                  Filtros
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Employees Table */}
        <div className="bg-white shadow overflow-hidden sm:rounded-md">
          <ul className="divide-y divide-gray-200">
            {filteredEmployees.map((employee) => {
              const StatusIcon = statusConfig[employee.status].icon
              return (
                <li key={employee.id}>
                  <div className="px-4 py-4 sm:px-6 hover:bg-gray-50">
                    <div className="flex items-center justify-between">
                      <div className="flex items-center">
                        <div className="flex-shrink-0">
                          <div className="h-10 w-10 rounded-full bg-blue-100 flex items-center justify-center">
                            <User className="h-5 w-5 text-blue-600" />
                          </div>
                        </div>
                        <div className="ml-4">
                          <div className="flex items-center">
                            <p className="text-sm font-medium text-blue-600 truncate">
                              {employee.name}
                            </p>
                            <span className="ml-2 text-sm text-gray-500">
                              ({employee.employeeId})
                            </span>
                            <span className={`ml-2 inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${statusConfig[employee.status].color}`}>
                              <StatusIcon className="h-3 w-3 mr-1" />
                              {statusConfig[employee.status].label}
                            </span>
                          </div>
                          <div className="flex items-center mt-1">
                            <Briefcase className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500 mr-4">
                              {employee.position}
                            </p>
                            <Building className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500">
                              {employee.department}
                            </p>
                          </div>
                          <div className="flex items-center mt-1">
                            <Mail className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500 mr-4">
                              {employee.email}
                            </p>
                            <Phone className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500 mr-4">
                              {employee.phone}
                            </p>
                            <MapPin className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500">
                              {employee.location}
                            </p>
                          </div>
                          <div className="flex items-center mt-1">
                            <User className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500 mr-4">
                              Gestor: {employee.manager}
                            </p>
                            <Calendar className="h-4 w-4 text-gray-400 mr-1" />
                            <p className="text-sm text-gray-500">
                              Início: {new Date(employee.startDate).toLocaleDateString('pt-BR')}
                            </p>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center space-x-6">
                        <div className="text-right">
                          <div className="flex items-center text-sm font-medium text-gray-900">
                            <DollarSign className="h-4 w-4 mr-1" />
                            €{employee.salary.toLocaleString()}
                          </div>
                          <p className="text-sm text-gray-500">
                            Salário anual
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        </div>

        {filteredEmployees.length === 0 && (
          <div className="text-center py-12">
            <Users className="mx-auto h-12 w-12 text-gray-400" />
            <h3 className="mt-2 text-sm font-medium text-gray-900">Nenhum funcionário encontrado</h3>
            <p className="mt-1 text-sm text-gray-500">
              Tente ajustar os filtros ou adicionar um novo funcionário.
            </p>
          </div>
        )}

        {/* Quick Actions */}
        <div className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Calendar className="h-8 w-8 text-blue-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Férias</h3>
                  <p className="text-sm text-gray-500">Gestão de ausências</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Award className="h-8 w-8 text-green-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Avaliações</h3>
                  <p className="text-sm text-gray-500">Performance reviews</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <DollarSign className="h-8 w-8 text-purple-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Folha Pagamento</h3>
                  <p className="text-sm text-gray-500">Processamento salarial</p>
                </div>
              </div>
            </div>
          </div>

          <div className="bg-white overflow-hidden shadow rounded-lg">
            <div className="p-5">
              <div className="flex items-center">
                <div className="flex-shrink-0">
                  <Briefcase className="h-8 w-8 text-orange-600" />
                </div>
                <div className="ml-5">
                  <h3 className="text-lg font-medium text-gray-900">Recrutamento</h3>
                  <p className="text-sm text-gray-500">Novas contratações</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  )
}