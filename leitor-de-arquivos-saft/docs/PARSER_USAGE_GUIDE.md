# Guia de Uso - Parser SAFT-PT

## 🎯 Objetivo

Este guia mostra como usar o parser SAFT-PT já implementado neste projeto para extrair dados de arquivos SAF-T (Standard Audit File for Tax purposes) portugueses.

---

## 🚀 Início Rápido

### 1. Iniciar o Servidor

```bash
# Opção A: Porta livre automática
bash start-free-port.sh

# Opção B: Porta específica
PORT=3000 npm run dev

# Opção C: Produção
npm start
```

### 2. Testar Upload (Via Web)

1. Abra o navegador em `http://localhost:3000`
2. Arraste seu arquivo SAF-T (.xml ou .zip)
3. Clique em "Processar Arquivo SAF-T"
4. Veja os resultados em tempo real

### 3. Testar Upload (Via cURL)

```bash
# Upload e processamento
curl -X POST http://localhost:3000/api/saft/import \
  -F "file=@SAFTPT1_04_01_516562240_20250701_20250731.xml" \
  | jq '.'

# Resposta
{
  "success": true,
  "data": {
    "jobId": "saft_INST_2025-07_1734789123456",
    "filename": "SAFTPT1_04_01_516562240_20250701_20250731.xml",
    "companyCode": "INST",
    "companyName": "INSTITUTO ARELUNA...",
    "periodLabel": "2025-07",
    "status": "completed",
    "stats": {
      "totalInvoices": 588,
      "totalLines": 1412,
      "totalVATAmount": 4041.60,
      "processingTime": 0.22,
      "fileSize": 3774549,
      "errors": 0,
      "warnings": 235
    }
  }
}
```

---

## 📊 API Endpoints

### 1. Upload e Processamento

```bash
POST /api/saft/import
Content-Type: multipart/form-data

# Campos:
# - file: Arquivo SAF-T (.xml ou .zip) [obrigatório]
```

**Exemplo:**
```bash
curl -X POST http://localhost:3000/api/saft/import \
  -F "file=@arquivo-saft.xml"
```

### 2. Obter Dados Completos

```bash
GET /api/saft/:jobId/full-extract
```

**Exemplo:**
```bash
JOB_ID="saft_INST_2025-07_1734789123456"
curl http://localhost:3000/api/saft/$JOB_ID/full-extract | jq '.'
```

**Resposta:**
```json
{
  "success": true,
  "data": {
    "header": {
      "companyName": "INSTITUTO ARELUNA...",
      "taxNumber": "516562240",
      "fiscalYear": "2025",
      "startDate": "2025-07-01",
      "endDate": "2025-07-31"
    },
    "masterFiles": {
      "totalCustomers": 412,
      "totalSuppliers": 0,
      "totalProducts": 56,
      "totalTaxes": 4,
      "totalAccounts": 0
    },
    "documents": {
      "salesInvoices": 588,
      "movements": 0,
      "workDocuments": 0,
      "payments": 0
    },
    "summary": {
      "totalInvoices": 588,
      "totalVAT": 4041.60,
      "averageInvoiceValue": 1234.56
    }
  }
}
```

### 3. Extrair Cabeçalho

```bash
GET /api/saft/:jobId/header
```

**Exemplo:**
```bash
curl http://localhost:3000/api/saft/$JOB_ID/header | jq '.data'
```

**Resposta:**
```json
{
  "AuditFileVersion": "1.04_01",
  "CompanyID": "516562240",
  "TaxRegistrationNumber": "516562240",
  "CompanyName": "INSTITUTO ARELUNA...",
  "CompanyAddress": {
    "AddressDetail": "RUA JULIO DINIS, 194 R/C",
    "City": "PORTO",
    "PostalCode": "4050-024",
    "Country": "PT"
  },
  "FiscalYear": "2025",
  "StartDate": "2025-07-01",
  "EndDate": "2025-07-31",
  "CurrencyCode": "EUR",
  "ProductID": "VEGA SOFTWARE/VEGA PLUS",
  "ProductVersion": "10.10"
}
```

### 4. Extrair Master Files (Clientes, Produtos, Impostos)

```bash
GET /api/saft/:jobId/master-files
```

**Exemplo:**
```bash
curl http://localhost:3000/api/saft/$JOB_ID/master-files | jq '.data'
```

**Resposta:**
```json
{
  "customers": [{
    "CustomerID": "U8131",
    "CustomerTaxID": "999999990",
    "CompanyName": "CÉLIO GONÇALVES DE SÁ",
    "BillingAddress": {
      "AddressDetail": "200 eye road",
      "City": "PETERBOROUGH",
      "PostalCode": "PE14S-H",
      "Country": "PT"
    },
    "Email": "CELIOGONCALVES911@GMAIL.COM"
  }],
  "suppliers": [],
  "products": [{
    "ProductCode": "LIVRE-AD",
    "ProductDescription": "ADIANTAMENTO",
    "ProductType": "S",
    "UOMStandard": "UN"
  }],
  "taxes": [{
    "TaxType": "IVA",
    "TaxCode": "ISE",
    "TaxPercentage": 0,
    "Description": "Isento"
  }, {
    "TaxType": "IVA",
    "TaxCode": "NOR",
    "TaxPercentage": 23,
    "Description": "Normal"
  }],
  "accounts": [],
  "totalCustomers": 412,
  "totalSuppliers": 0,
  "totalProducts": 56,
  "totalTaxes": 4,
  "totalAccounts": 0
}
```

### 5. Extrair Documentos (Faturas, Pagamentos)

```bash
GET /api/saft/:jobId/documents
```

**Exemplo:**
```bash
curl http://localhost:3000/api/saft/$JOB_ID/documents | jq '.data.summary'
```

**Resposta:**
```json
{
  "salesInvoices": [
    {
      "InvoiceNo": "AD P/4333",
      "ATCUD": "JFZS7XGV-4333",
      "InvoiceDate": "2025-07-01",
      "InvoiceType": "FT",
      "CustomerID": "U8131",
      "Line": [
        {
          "LineNumber": 1,
          "ProductCode": "LIVRE-AD",
          "ProductDescription": "ADIANTAMENTO",
          "Quantity": 1,
          "UnitPrice": 2800.00,
          "CreditAmount": 2800.00,
          "Tax": {
            "TaxType": "IVA",
            "TaxCode": "ISE",
            "TaxPercentage": 0
          },
          "TaxExemptionCode": "M07"
        }
      ],
      "DocumentTotals": {
        "TaxPayable": 0.00,
        "NetTotal": 2800.00,
        "GrossTotal": 2800.00
      }
    }
  ],
  "summary": {
    "totalInvoices": 588,
    "totalLines": 1412,
    "totalNetAmount": 250000.00,
    "totalVATAmount": 4041.60,
    "totalGrossAmount": 254041.60
  }
}
```

### 6. Extrair Resumo de IVA

```bash
GET /api/saft/:jobId/vat-summary
```

**Exemplo:**
```bash
curl http://localhost:3000/api/saft/$JOB_ID/documents | jq '.data.vatAnalysis'
```

**Resposta:**
```json
{
  "totalVAT": 4041.60,
  "byRate": {
    "23%": 3500.00,
    "13%": 300.00,
    "6%": 100.00,
    "0% (Isento)": 141.60
  },
  "byExemptionCode": {
    "M07": {
      "count": 15,
      "description": "IVA - Operações isentas ao abrigo do artigo 14.º do CIVA",
      "netAmount": 5000.00
    },
    "M16": {
      "count": 8,
      "description": "IVA - Prestação de serviços de saúde ao abrigo do artigo 9.º do CIVA",
      "netAmount": 3000.00
    }
  }
}
```

### 7. Export de Dados

```bash
GET /api/saft/:jobId/export?format=json|csv|txt
```

**Exemplos:**
```bash
# Export JSON completo
curl "http://localhost:3000/api/saft/$JOB_ID/export?format=json" \
  > dados-saft.json

# Export CSV (faturas)
curl "http://localhost:3000/api/saft/$JOB_ID/export?format=csv" \
  > faturas.csv

# Export texto legível
curl "http://localhost:3000/api/saft/$JOB_ID/export?format=txt" \
  > relatorio.txt
```

### 8. Listar Jobs

```bash
GET /api/saft/jobs
```

**Exemplo:**
```bash
curl http://localhost:3000/api/saft/jobs | jq '.'
```

**Resposta:**
```json
{
  "success": true,
  "data": [
    {
      "jobId": "saft_INST_2025-07_1734789123456",
      "filename": "SAFTPT1_04_01_516562240_20250701_20250731.xml",
      "companyCode": "INST",
      "companyName": "INSTITUTO ARELUNA...",
      "periodLabel": "2025-07",
      "status": "completed",
      "createdAt": "2025-10-21T13:35:23.456Z",
      "completedAt": "2025-10-21T13:35:23.678Z"
    }
  ]
}
```

---

## 🔧 Uso Programático (TypeScript)

### Exemplo 1: Parser Básico

```typescript
import { SAFTParser } from './src/parsers/saft-parser.js';

async function parseFile() {
  const parser = new SAFTParser({
    validateStructure: true,
    extractCustomers: true,
    extractInvoices: true,
    companyCode: 'INST',
    periodLabel: '2025-07'
  });
  
  const result = await parser.parseFile(
    './SAFTPT1_04_01_516562240_20250701_20250731.xml'
  );
  
  console.log('=== CABEÇALHO ===');
  console.log(`Empresa: ${result.header.CompanyName}`);
  console.log(`NIF: ${result.header.TaxRegistrationNumber}`);
  console.log(`Período: ${result.header.StartDate} a ${result.header.EndDate}`);
  
  console.log('\n=== ESTATÍSTICAS ===');
  console.log(`Total de Faturas: ${result.stats.totalInvoices}`);
  console.log(`Total de Linhas: ${result.stats.totalLines}`);
  console.log(`Total de IVA: €${result.stats.totalVATAmount.toFixed(2)}`);
  console.log(`Tempo de Processamento: ${result.stats.processingTime}s`);
  
  console.log('\n=== VALIDAÇÃO ===');
  console.log(`Erros: ${result.errors?.length || 0}`);
  console.log(`Avisos: ${result.warnings?.length || 0}`);
  
  if (result.errors && result.errors.length > 0) {
    console.log('\n=== ERROS CRÍTICOS ===');
    result.errors.slice(0, 5).forEach(err => {
      console.log(`- ${err.message} (${err.field})`);
    });
  }
}

parseFile().catch(console.error);
```

### Exemplo 2: Análise de IVA

```typescript
import { extractVATSummary } from './extractors/vat-extractor.js';
import { SAFTParser } from './src/parsers/saft-parser.js';

async function analyzeVAT() {
  const parser = new SAFTParser();
  const result = await parser.parseFile('./arquivo-saft.xml');
  
  const vatSummary = extractVATSummary(result);
  
  console.log('=== RESUMO DE IVA ===');
  console.log(`Total de IVA: €${vatSummary.totalVAT.toFixed(2)}`);
  
  console.log('\nPor Taxa:');
  Object.entries(vatSummary.byRate).forEach(([rate, amount]) => {
    console.log(`  ${rate}: €${amount.toFixed(2)}`);
  });
  
  console.log('\nCódigos de Isenção:');
  Object.entries(vatSummary.byExemptionCode).forEach(([code, info]) => {
    console.log(`  ${code}: ${info.count} faturas - ${info.description}`);
  });
}

analyzeVAT().catch(console.error);
```

### Exemplo 3: Extrair Clientes

```typescript
async function extractCustomers() {
  const parser = new SAFTParser({
    extractCustomers: true
  });
  
  const result = await parser.parseFile('./arquivo-saft.xml');
  
  console.log(`Total de Clientes: ${result.customers.length}`);
  
  // Clientes portugueses
  const ptCustomers = result.customers.filter(c => 
    c.BillingAddress?.Country === 'PT'
  );
  console.log(`Clientes em Portugal: ${ptCustomers.length}`);
  
  // Clientes com email
  const withEmail = result.customers.filter(c => c.Email);
  console.log(`Clientes com email: ${withEmail.length}`);
  
  // Top 10 clientes (por número de faturas)
  const customerInvoices = result.invoices.reduce((acc, inv) => {
    acc[inv.CustomerID] = (acc[inv.CustomerID] || 0) + 1;
    return acc;
  }, {} as Record<string, number>);
  
  const top10 = Object.entries(customerInvoices)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10);
  
  console.log('\nTop 10 Clientes:');
  top10.forEach(([customerId, count]) => {
    const customer = result.customers.find(c => c.CustomerID === customerId);
    console.log(`  ${customer?.CompanyName}: ${count} faturas`);
  });
}

extractCustomers().catch(console.error);
```

---

## 🐍 Integração com Python

Se você precisa usar Python, pode chamar a API:

```python
# saft_client.py
import requests
import json

class SAFTClient:
    def __init__(self, base_url="http://localhost:3000"):
        self.base_url = base_url
    
    def upload_file(self, filepath):
        """Upload e processar arquivo SAF-T"""
        with open(filepath, 'rb') as f:
            files = {'file': f}
            response = requests.post(
                f"{self.base_url}/api/saft/import",
                files=files
            )
        
        if response.ok:
            return response.json()['data']
        else:
            raise Exception(f"Upload error: {response.text}")
    
    def get_full_extract(self, job_id):
        """Obter dados completos"""
        response = requests.get(
            f"{self.base_url}/api/saft/{job_id}/full-extract"
        )
        return response.json()['data']
    
    def get_header(self, job_id):
        """Obter cabeçalho"""
        response = requests.get(
            f"{self.base_url}/api/saft/{job_id}/header"
        )
        return response.json()['data']
    
    def get_invoices(self, job_id):
        """Obter faturas"""
        response = requests.get(
            f"{self.base_url}/api/saft/{job_id}/documents"
        )
        data = response.json()['data']
        return data['salesInvoices']
    
    def export_csv(self, job_id, output_file):
        """Export para CSV"""
        response = requests.get(
            f"{self.base_url}/api/saft/{job_id}/export?format=csv"
        )
        with open(output_file, 'w') as f:
            f.write(response.text)

# Uso
if __name__ == "__main__":
    client = SAFTClient()
    
    # Upload
    print("Uploading file...")
    job = client.upload_file("arquivo-saft.xml")
    job_id = job['jobId']
    print(f"Job ID: {job_id}")
    
    # Header
    header = client.get_header(job_id)
    print(f"\nEmpresa: {header['CompanyName']}")
    print(f"NIF: {header['TaxRegistrationNumber']}")
    print(f"Período: {header['StartDate']} a {header['EndDate']}")
    
    # Estatísticas
    print(f"\nTotal de Faturas: {job['stats']['totalInvoices']}")
    print(f"Total de IVA: €{job['stats']['totalVATAmount']:.2f}")
    
    # Export
    client.export_csv(job_id, "faturas.csv")
    print("\nDados exportados para faturas.csv")
```

---

## 📋 Estrutura de Dados Extraída

### 1. Header (Cabeçalho)
- Informações da empresa
- NIF, nome, morada, contatos
- Período fiscal
- Versão do SAF-T
- Software certificado

### 2. Master Files (Ficheiros Mestre)
- **Customers**: Clientes com NIFs, moradas, emails
- **Suppliers**: Fornecedores (se existirem)
- **Products**: Produtos e serviços com códigos e descrições
- **TaxTable**: Tabela de impostos (IVA, ISE, RED, INT)
- **Accounts**: Plano de contas contabilístico (se existir)

### 3. Documents (Documentos Comerciais)
- **SalesInvoices**: Faturas, notas de crédito/débito
  - Linhas detalhadas
  - Impostos discriminados
  - Totais calculados
  - Códigos de isenção
- **Movements**: Movimentos de inventário
- **WorkDocuments**: Documentos de trabalho (orçamentos, encomendas)
- **Payments**: Recibos e pagamentos

### 4. GeneralLedger (Contabilidade)
- Lançamentos contabilísticos
- Movimentos conta-a-conta
- Diários

### 5. Audit Trail (Auditoria)
- Histórico de alterações
- Logs de utilizadores
- Timestamps de operações

---

## ✅ Validações Implementadas

O parser inclui 50+ validações:

1. ✅ **Versão SAF-T**: 1.04_01
2. ✅ **Estrutura obrigatória**: Header, MasterFiles, SourceDocuments
3. ✅ **NIFs portugueses**: Algoritmo de verificação
4. ✅ **Datas**: Formato ISO, coerência de períodos
5. ✅ **Códigos de IVA**: NOR (23%), RED (13%, 6%), ISE (0%), INT (0%)
6. ✅ **Códigos de isenção**: M01-M99
7. ✅ **Totais de faturas**: NetTotal + TaxPayable = GrossTotal
8. ✅ **Sequências de documentos**: Numeração, gaps
9. ✅ **Hashes**: Integridade de documentos
10. ✅ **Qualidade de dados**: Emails, moradas, descrições

---

## 🎯 Próximos Passos

1. **Teste o parser** com seus arquivos SAF-T reais
2. **Explore a API** com os endpoints acima
3. **Integre com seus sistemas** via HTTP ou TypeScript
4. **Personalize os extractors** para suas necessidades
5. **Adicione validações** customizadas se necessário

---

## 📞 Suporte

- **Documentação Técnica**: `docs/ARCHITECTURE.md`
- **Comparação com saftparser**: `docs/SAFT_PARSER_COMPARISON.md`
- **API Reference**: `API_EXTRACTORS.md`
- **Testes**: `tests/unit/parsers/saft-parser.test.ts`

**O parser está 100% funcional e testado com arquivos reais!** 🎉

