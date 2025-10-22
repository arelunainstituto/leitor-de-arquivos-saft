# Interface Modal - SAF-T Import System

## 📋 Resumo

Nova interface limpa e profissional com **log oculto** (apenas console) e todas as informações do SAF-T organizadas em **modais interativos**.

## ✨ Características

### 1. Design Limpo
- ✅ Sem painel de debug visível
- ✅ Interface minimalista e moderna
- ✅ Tema escuro com dourado (Areluna Gold)
- ✅ Animações suaves

### 2. Log Oculto
- ✅ Todo log está no **console do browser** (F12)
- ✅ Não aparece na interface para o utilizador
- ✅ Útil para debug técnico sem poluir a UI

### 3. Estrutura da Interface

#### Upload Section
- Zona de drag & drop
- Informação automática (empresa/período extraídos do arquivo)
- Botão de processar

#### KPIs Clicáveis (4 Cards)
1. **Total de Faturas** → Abre modal com tabela de faturas
2. **Clientes** → Abre modal com tabela de clientes
3. **Produtos** → Abre modal com tabela de produtos/serviços
4. **Impostos** → Abre modal com tabela de impostos

#### Card de Empresa
- Informações básicas (nome, NIF, período)
- Botão "Ver Detalhes" → Abre modal completo da empresa

#### Card de Estatísticas
- 5 métricas: Documentos, Linhas, IVA Total, Tempo, Avisos

### 4. Modais Disponíveis

#### 📄 Modal de Empresa
- **Secção "Informações Básicas"**: Nome, NIF, Ano Fiscal
- **Secção "Morada"**: Rua, CP, Cidade, País

#### 🧾 Modal de Faturas
- Tabela com: Nº Fatura, Data, Cliente, Líquido, IVA, Total, Linhas
- Limite: Primeiras 100 faturas
- Total de registos no topo

#### 👥 Modal de Clientes
- Tabela com: Código, Nome, NIF, Cidade, País
- Limite: Primeiros 100 clientes
- Total de registos no topo

#### 📦 Modal de Produtos
- Tabela com: Código, Descrição, Tipo (Produto/Serviço), Unidade
- Badge colorido por tipo
- Limite: Primeiros 100 produtos
- Total de registos no topo

#### 💰 Modal de Impostos
- Tabela com: Tipo, Código, Descrição, Taxa (%), País/Região
- Todos os impostos (geralmente < 20)

### 5. Funcionalidades dos Modais

✅ **Abrir/Fechar**
- Clique no KPI card ou botão "Ver Detalhes"
- Fechar: Botão X, tecla ESC, clique fora do modal

✅ **Scroll Interno**
- Altura máxima: 90vh
- Scroll automático para listas longas

✅ **Animações**
- Fade-in ao abrir
- Backdrop blur

✅ **Responsivo**
- Largura: 90vw (max-width por modal)
- Adaptável a mobile/tablet/desktop

## 🎨 Design System

### Cores
- **Background**: `#0f172a` (dark-bg)
- **Cards**: `#1e293b` (card-bg)
- **Dourado**: `#D4AF37` (areluna-gold)
- **Dourado Claro**: `#E6C757`

### Badges
- **Sucesso**: Verde (`#10b981`)
- **Warning**: Amarelo (`#f59e0b`)
- **Erro**: Vermelho (`#ef4444`)
- **Info**: Azul (`#3b82f6`)

### Tipografia
- **Headings**: Bold, tamanhos 2xl/xl/lg
- **Body**: Regular, tamanho base/sm
- **Mono**: Códigos e valores numéricos

## 🔧 Como Utilizar

### 1. Fazer Upload
```
1. Arrastar arquivo SAF-T para a zona dourada
   OU
2. Clicar na zona dourada para selecionar arquivo
3. Clicar em "Processar Arquivo SAF-T"
4. Aguardar processamento (~0.2s)
```

### 2. Ver Resultados
```
Após processamento:
- 4 KPIs aparecem automaticamente
- Card de empresa com dados básicos
- Card de estatísticas com 5 métricas
```

### 3. Explorar Dados
```
Clicar em qualquer KPI card:
→ Abre modal com tabela completa
→ Scroll para ver todos os registos
→ ESC ou X para fechar
```

### 4. Ver Detalhes da Empresa
```
Clicar em "Ver Detalhes" no card de empresa:
→ Abre modal com informações completas
→ Morada, contactos, dados fiscais
```

## 📊 Dados Apresentados

### Por Modal

#### Faturas (Invoices)
- InvoiceNo, InvoiceDate, CustomerID
- NetTotal, TaxPayable, GrossTotal
- lineCount (nº linhas por fatura)

#### Clientes (Customers)
- CustomerID, CompanyName, CustomerTaxID
- City, Country

#### Produtos (Products)
- ProductCode, ProductDescription
- ProductType (P/S), UnitOfMeasure

#### Impostos (Taxes)
- TaxType, TaxCode, Description
- TaxPercentage, TaxCountryRegion

#### Empresa (Company)
- CompanyName, TaxRegistrationNumber, FiscalYear
- Address: StreetName, BuildingNumber, PostalCode, City, Country

## 🐛 Debug (Console)

Todo o log está disponível no console do browser (F12):

```javascript
// Ver log completo
console.log // Timestamps automáticos

// Estrutura do log
[HH:MM:SS] Mensagem { dados }

// Exemplos
[15:23:45] File selected { name: '...', size: 3774549 }
[15:23:46] API Response { success: true, data: {...} }
[15:23:47] Data loaded { summary: {...}, header: {...} }
```

## 📁 Arquivos

- **HTML**: `public/index.html` (e `index-modal.html` - backup)
- **JavaScript**: `public/js/app-v2.js` (e `app-modal.js` - backup)

## 🚀 Status

✅ **Implementado e Funcional**
- Interface limpa sem debug panel
- Log oculto (console only)
- 5 modais com dados completos
- KPIs clicáveis
- Tabelas formatadas
- Animações e transições
- Responsivo
- Formatação de valores (€, datas)
- Paginação (primeiros 100 por tabela)

## 📝 Notas

1. **Modo Desenvolvimento**: Dados em memória (perdidos ao reiniciar servidor)
2. **Paginação**: Primeiras 100 linhas por modal (para performance)
3. **Performance**: Modals só carregam dados ao abrir (lazy loading)
4. **Acessibilidade**: ESC fecha modais, foco gerenciado
5. **Console**: F12 para ver logs técnicos

## 🎯 Próximos Passos (Opcionais)

- [ ] Adicionar busca nas tabelas dos modais
- [ ] Adicionar filtros por coluna
- [ ] Adicionar exportação CSV por modal
- [ ] Adicionar paginação completa (100+ registos)
- [ ] Adicionar drill-down (Cliente → Faturas do cliente)
- [ ] Adicionar detalhe de linha de fatura
- [ ] Persistência em database (Supabase)

---

**Criado em**: 21 de Outubro de 2025  
**Versão**: 1.0.0  
**Autor**: SAF-T Import System Team

