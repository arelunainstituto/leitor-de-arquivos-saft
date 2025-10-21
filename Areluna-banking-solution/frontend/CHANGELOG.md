# Changelog

Todas as mudanças notáveis neste projeto serão documentadas neste arquivo.

O formato é baseado em [Keep a Changelog](https://keepachangelog.com/pt-BR/1.0.0/),
e este projeto adere ao [Semantic Versioning](https://semver.org/lang/pt-BR/).

## [2.0.0] - 2025-10-21

### 🎉 Refatoração Completa da Interface

#### Adicionado
- **Sistema de UI Components Base**
  - Button com variantes e estados de loading
  - Card, Badge, Skeleton
  - Input, Select, Textarea com validação integrada
  - Label com indicador de campo obrigatório
  - Toast provider para notificações
  - DataTable com pesquisa, filtros e paginação
  - FilterBar para filtros dinâmicos

- **Sistema de Temas**
  - Suporte a light/dark/system
  - Persistência em localStorage
  - ThemeToggle component
  - Animações suaves de transição

- **Layout Principal**
  - Sidebar responsiva com navegação
  - Header com notificações e user menu
  - Mobile-first design
  - Backdrop para mobile sidebar

- **Dashboard Renovado**
  - BalanceCard com saldos consolidados
  - TransactionsCard com transações recentes
  - QuickActions para acesso rápido
  - AlertsCard para notificações
  - Auto-refresh a cada 60s
  - Integração real com Revolut API

- **Página de Pagamentos**
  - Formulário completo com validação IBAN
  - Upload de faturas (PDF/Imagem)
  - Placeholder para OCR parsing
  - Lista de pagamentos recentes
  - Estados visuais (pending, completed, rejected)
  - Integração com useCreateRevolutPayment

- **Página de Transferências**
  - Formulário de transferências internas
  - Validação de IBAN completa
  - Seleção de contas com saldos
  - Resumo da transferência
  - Histórico de transferências
  - Integração com useCreateRevolutTransfer

- **Página de Câmbio**
  - ExchangeRates com cotações em tempo real
  - Auto-refresh a cada 30s
  - ExchangeForm com calculadora
  - Swap currencies button
  - Estimativa de conversão
  - ExchangeHistory com registro de operações
  - Integração com useRevolutRate

- **Funcionalidades Avançadas**
  - Export para CSV, JSON e PDF
  - Utilitários de validação IBAN
  - Formatação e máscara de IBAN
  - Auto-refresh hook configurável
  - DataTable com pesquisa e paginação
  - FilterBar para filtros complexos

- **Hooks e Utilitários**
  - useAutoRefresh para polling
  - useToast para notificações
  - useTheme para gerenciamento de tema
  - Funções de export (CSV, JSON, PDF)
  - Funções de validação IBAN
  - Utilitário cn() para classes CSS

#### Modificado
- **Providers**
  - Adicionado ThemeProvider
  - Adicionado ToastProvider
  - Mantido QueryClientProvider
  - Mantido MSWBoot para dev

- **Layout Root**
  - Adicionado suppressHydrationWarning
  - Adicionado meta theme-color
  - Removido bg-neutral-50 fixo

- **Estrutura de Arquivos**
  - Reorganização de components
  - Separação por feature (dashboard, payments, etc.)
  - Componentes UI isolados
  - Hooks organizados por função

#### Melhorado
- **Performance**
  - Lazy loading de componentes
  - Memoização de cálculos
  - Skeleton loaders durante carregamento
  - Auto-refresh configurável

- **UX/UI**
  - Design moderno e limpo
  - Feedback visual em todas as ações
  - Estados de loading claros
  - Transições suaves
  - Responsividade completa
  - Dark mode support
  - Acessibilidade melhorada

- **DX (Developer Experience)**
  - Tipagem completa com TypeScript
  - Validação com Zod
  - Hooks reutilizáveis
  - Componentes modulares
  - Código bem documentado
  - Estrutura clara e organizada

### 🔧 Técnico

- **TypeScript**: 100% tipado
- **React Query**: Gerenciamento de estado assíncrono
- **React Hook Form**: Formulários performáticos
- **Zod**: Validação de schemas
- **Tailwind CSS**: Estilização utility-first
- **Lucide React**: Ícones consistentes

### 📚 Documentação

- README completo com guias de uso
- Exemplos de código
- Estrutura do projeto documentada
- Boas práticas e padrões
- Roadmap de funcionalidades

### 🐛 Corrigido
- Integração correta dos hooks Revolut
- Validação de IBAN aprimorada
- Estados de loading consistentes
- Responsividade mobile

---

## [1.0.0] - 2024-XX-XX

### Adicionado
- Versão inicial do LunaBotBank
- Estrutura básica Next.js
- Integração inicial com Revolut
- Páginas placeholder

---

Para mais detalhes sobre cada versão, consulte o [README](./README_LBB.md).

