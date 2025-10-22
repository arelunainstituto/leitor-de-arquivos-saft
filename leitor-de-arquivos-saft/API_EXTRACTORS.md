# 📚 API DE EXTRAÇÃO SAF-T PT - DOCUMENTAÇÃO COMPLETA

## 🎯 Visão Geral

Esta API fornece **extração completa e detalhada** de todos os dados presentes num ficheiro SAF-T PT, conforme a Portaria n.º 321-A/2007 e atualizações.

---

## 📋 ENDPOINTS DISPONÍVEIS

### 1. **Extração Completa**
```
GET /api/saft/:jobId/full-extract
```

Retorna TODOS os dados extraídos do SAF-T PT, incluindo:
- Folha de rosto
- Tabelas mestre (produtos, clientes, fornecedores, impostos, contas)
- Documentos comerciais (faturas, movimentos, documentos de trabalho, pagamentos)
- Contabilidade (lançamentos contabilísticos)
- Inventário (stocks e movimentos)
- Auditoria (utilizadores, logs, integridade)

**Exemplo:**
```bash
curl http://localhost:3000/api/saft/abc123/full-extract
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "header": { ... },
    "masterFiles": { ... },
    "documents": { ... },
    "ledger": { ... },
    "inventory": { ... },
    "audit": { ... },
    "extraction": {
      "timestamp": "2025-10-21T12:00:00.000Z",
      "version": "1.0.0",
      "complete": true,
      "sections": ["header", "masterFiles", "documents", "ledger", "inventory", "audit"]
    }
  }
}
```

---

### 2. **Resumo Executivo**
```
GET /api/saft/:jobId/summary?format=json|text
```

Retorna um resumo consolidado com os principais KPIs.

**Parâmetros:**
- `format` (opcional): `json` ou `text`

**Exemplo:**
```bash
# JSON
curl http://localhost:3000/api/saft/abc123/summary

# Texto formatado
curl http://localhost:3000/api/saft/abc123/summary?format=text
```

**Resposta (JSON):**
```json
{
  "success": true,
  "data": {
    "empresa": {
      "nome": "INSTITUTO ARELUNA",
      "nif": "516562240",
      "morada": "..."
    },
    "periodo": {
      "inicio": "2025-07-01",
      "fim": "2025-07-31",
      "exercicio": "2025"
    },
    "faturacao": {
      "totalFaturas": 150,
      "valorTotal": 75000.50,
      "ivaTotal": 17250.12,
      "valorMedio": 500.00
    },
    ...
  }
}
```

---

### 3. **Folha de Rosto**
```
GET /api/saft/:jobId/header?format=json|text
```

Extrai informações completas da folha de rosto.

**Dados extraídos:**
- Identificação da empresa (nome, NIF, morada, contatos)
- CAE, registo comercial
- Período fiscal
- Software certificado
- Entidade fiscal

**Exemplo:**
```bash
curl http://localhost:3000/api/saft/abc123/header
```

---

### 4. **Tabelas Mestre**
```
GET /api/saft/:jobId/master-files?section=all|products|customers|suppliers|taxes|accounts
```

Extrai tabelas de referência.

**Parâmetros:**
- `section` (opcional):
  - `all` (padrão) - Análise completa
  - `products` - Produtos e serviços
  - `customers` - Clientes
  - `suppliers` - Fornecedores
  - `taxes` - Tabela de impostos
  - `accounts` - Plano de contas contabilísticas

**Exemplos:**
```bash
# Análise completa
curl http://localhost:3000/api/saft/abc123/master-files

# Apenas produtos
curl http://localhost:3000/api/saft/abc123/master-files?section=products

# Apenas clientes
curl http://localhost:3000/api/saft/abc123/master-files?section=customers
```

**Resposta:**
```json
{
  "success": true,
  "section": "customers",
  "data": [
    {
      "customerID": "CUST001",
      "companyName": "Cliente Exemplo",
      "customerTaxID": "123456789",
      "billingAddress": {
        "addressDetail": "Rua Exemplo, 123",
        "city": "Lisboa",
        "postalCode": "1000-001",
        "country": "PT"
      },
      ...
    }
  ]
}
```

---

### 5. **Documentos Comerciais**
```
GET /api/saft/:jobId/documents?type=all|invoices|movements|workDocuments|payments
```

Extrai documentos comerciais.

**Parâmetros:**
- `type` (opcional):
  - `all` (padrão) - Análise completa
  - `invoices` - Faturas
  - `movements` - Movimentos de mercadorias (guias)
  - `workDocuments` - Documentos de trabalho (orçamentos, encomendas)
  - `payments` - Pagamentos e recibos

**Exemplos:**
```bash
# Análise completa
curl http://localhost:3000/api/saft/abc123/documents

# Apenas faturas
curl http://localhost:3000/api/saft/abc123/documents?type=invoices

# Apenas pagamentos
curl http://localhost:3000/api/saft/abc123/documents?type=payments
```

**Resposta (análise completa):**
```json
{
  "success": true,
  "type": "all",
  "data": {
    "invoices": {
      "total": 150,
      "byType": {
        "FT": 120,
        "FS": 20,
        "NC": 10
      },
      "totalValue": 75000.50,
      "totalTax": 17250.12,
      "averageValue": 500.00
    },
    "movements": { ... },
    "workDocuments": { ... },
    "payments": { ... }
  }
}
```

---

### 6. **Contabilidade**
```
GET /api/saft/:jobId/ledger?format=json|text
```

Extrai movimentos contabilísticos (General Ledger).

**Dados extraídos:**
- Diários contabilísticos
- Lançamentos e transações
- Saldos por conta
- Verificação de balanceamento

**Exemplo:**
```bash
curl http://localhost:3000/api/saft/abc123/ledger
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "journals": {
      "total": 5,
      "list": [
        {
          "journalID": "VENDA",
          "description": "Diário de Vendas",
          "transactions": 150,
          "debit": 92250.62,
          "credit": 92250.62,
          "balance": 0.00
        },
        ...
      ]
    },
    "totals": {
      "totalDebit": 500000.00,
      "totalCredit": 500000.00,
      "difference": 0.00,
      "balanced": true
    }
  }
}
```

---

### 7. **Inventário**
```
GET /api/saft/:jobId/inventory?format=json|text
```

Extrai stocks físicos e movimentos de inventário.

**Dados extraídos:**
- Stocks físicos por produto
- Valorizações
- Movimentos de entrada/saída
- Análise por armazém

**Exemplo:**
```bash
curl http://localhost:3000/api/saft/abc123/inventory
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "physicalStock": {
      "total": 250,
      "totalValue": 125000.00,
      "zeroStock": 15,
      "negativeStock": 2,
      "topProducts": [...]
    },
    "movements": {
      "total": 500,
      "byType": {
        "E": 200,
        "S": 280,
        "T": 20
      }
    }
  }
}
```

---

### 8. **Auditoria**
```
GET /api/saft/:jobId/audit?format=json|text
```

Extrai dados de auditoria e verificação de integridade.

**Dados extraídos:**
- Utilizadores do sistema
- Fontes de dados
- Códigos de IVA utilizados
- Verificação de integridade (hashes, sequências, datas)
- Score de integridade (0-100)

**Exemplo:**
```bash
curl http://localhost:3000/api/saft/abc123/audit
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "users": {
      "total": 3,
      "mostActive": [...]
    },
    "integrity": {
      "passed": true,
      "score": 95,
      "issues": []
    },
    "activity": {
      "totalDocuments": 150,
      "totalTransactions": 350
    }
  }
}
```

---

### 9. **Exportação**
```
GET /api/saft/:jobId/export?format=json|csv|text&pretty=true|false
```

Exporta dados completos em diferentes formatos.

**Parâmetros:**
- `format` (obrigatório): `json`, `csv`, ou `text`
- `pretty` (opcional, apenas JSON): `true` ou `false`

**Exemplos:**
```bash
# Exportar JSON completo (formatado)
curl http://localhost:3000/api/saft/abc123/export?format=json&pretty=true > saft-complete.json

# Exportar CSV resumido
curl http://localhost:3000/api/saft/abc123/export?format=csv > saft-summary.csv

# Exportar relatório em texto
curl http://localhost:3000/api/saft/abc123/export?format=text > saft-report.txt
```

**Formatos de Saída:**

#### JSON
Estrutura completa com todos os dados extraídos.

#### CSV
Tabela resumida com principais métricas:
```csv
Secção,Métrica,Valor
Empresa,Nome,INSTITUTO ARELUNA
Empresa,NIF,516562240
Faturação,Total Faturas,150
Faturação,Valor Total,75000.50
...
```

#### TEXT
Relatório completo formatado em texto, incluindo:
- Resumo executivo
- Folha de rosto
- Contabilidade
- Inventário
- Auditoria
- Estatísticas adicionais

---

## 🔑 ESTRUTURA DE DADOS

### CompleteSAFTData

```typescript
{
  header: AuditFileInfo;                   // Folha de rosto
  masterFiles: MasterFilesAnalysis & {     // Tabelas mestre
    raw: {
      products: Product[];
      customers: Customer[];
      suppliers: Supplier[];
      taxes: TaxTableEntry[];
      accounts: GeneralLedgerAccount[];
    }
  };
  documents: DocumentsAnalysis & {         // Documentos comerciais
    raw: {
      invoices: Invoice[];
      movements: MovementOfGoods[];
      workDocuments: WorkDocument[];
      payments: Payment[];
    }
  };
  ledger: LedgerAnalysis & {              // Contabilidade
    raw: {
      journals: Journal[];
    }
  };
  inventory: InventoryAnalysis & {         // Inventário
    raw: {
      physicalStock: PhysicalStock[];
      movements: StockMovement[];
    }
  };
  audit: AuditAnalysis & {                 // Auditoria
    raw: {
      users: User[];
      sources: SourceDocument[];
      taxCodes: MovementTaxCode[];
    }
  };
  extraction: {
    timestamp: string;
    version: string;
    complete: boolean;
    sections: string[];
  };
}
```

---

## 📊 CASOS DE USO

### 1. Dashboard de Gestão
```bash
# Obter resumo executivo para dashboard
curl http://localhost:3000/api/saft/abc123/summary
```

### 2. Análise de Clientes
```bash
# Obter lista completa de clientes
curl http://localhost:3000/api/saft/abc123/master-files?section=customers
```

### 3. Relatório Fiscal
```bash
# Exportar relatório completo
curl http://localhost:3000/api/saft/abc123/export?format=text > relatorio-fiscal.txt
```

### 4. Auditoria Interna
```bash
# Verificar integridade do ficheiro
curl http://localhost:3000/api/saft/abc123/audit
```

### 5. Análise de Inventário
```bash
# Obter análise completa de stocks
curl http://localhost:3000/api/saft/abc123/inventory
```

### 6. Validação Contabilística
```bash
# Verificar balanceamento contabilístico
curl http://localhost:3000/api/saft/abc123/ledger
```

### 7. Integração com ERP
```bash
# Obter dados completos em JSON para integração
curl http://localhost:3000/api/saft/abc123/full-extract > saft-data.json
```

---

## 🔄 WORKFLOW COMPLETO

```bash
# 1. Upload do ficheiro SAF-T
curl -X POST http://localhost:3000/api/saft/import \
  -F "file=@SAFTPT1_04_01_516562240_20250701_20250731.xml"

# Resposta: { "success": true, "data": { "jobId": "abc123", ... } }

# 2. Obter resumo executivo
curl http://localhost:3000/api/saft/abc123/summary

# 3. Extrair seções específicas
curl http://localhost:3000/api/saft/abc123/master-files?section=customers
curl http://localhost:3000/api/saft/abc123/documents?type=invoices
curl http://localhost:3000/api/saft/abc123/inventory

# 4. Exportar dados completos
curl http://localhost:3000/api/saft/abc123/export?format=json > dados-completos.json
```

---

## ⚡ PERFORMANCE

- **Extração completa:** ~2-5 segundos para ficheiros até 50MB
- **Extração parcial:** ~500ms-1s por seção
- **Exportação:** ~1-3 segundos dependendo do formato

---

## 📝 NOTAS IMPORTANTES

1. **JobId**: Obtenha o `jobId` após fazer upload do ficheiro SAF-T
2. **Dados Parseados**: Os endpoints só funcionam após o ficheiro ter sido processado
3. **Formatos**: Use `?format=text` para visualização rápida e legível
4. **Integração**: Use `?format=json` para integração com outros sistemas
5. **Exportação CSV**: Ideal para análise em Excel/LibreOffice

---

## 🔗 ENDPOINTS ORIGINAIS (mantidos)

```
POST   /api/saft/import           - Upload e processamento
GET    /api/saft/import/:jobId    - Status do processamento
GET    /api/saft/jobs             - Lista de jobs
POST   /api/saft/reprocess/:jobId - Reprocessar ficheiro
DELETE /api/saft/jobs/:jobId      - Apagar job
GET    /api/saft/reports/:jobId   - Relatório (formato antigo)
```

---

## ✅ CONFORMIDADE

Todos os extractors seguem rigorosamente:
- **Portaria n.º 321-A/2007** (estrutura SAF-T PT)
- **Alterações posteriores** (ATCUD, novos campos)
- **Normas AT** (Autoridade Tributária e Aduaneira)
- **Sistema de Normalização Contabilística (SNC)**

---

## 📞 SUPORTE

Para questões ou problemas:
- Verificar logs do servidor: `tail -f logs/combined.log`
- Endpoint de health: `GET /health`
- Documentação do parser: `docs/ARCHITECTURE.md`


