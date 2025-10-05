# Parsers - SAF-T XML Processing

## Descrição
Este módulo contém os parsers responsáveis pela análise e conversão de arquivos SAF-T XML em estruturas de dados TypeScript.

## Estrutura de Arquivos
```
parsers/
├── README.md              # Este arquivo
├── base-parser.ts         # Parser base abstrato
├── saft-parser.ts         # Parser principal SAF-T
├── header-parser.ts       # Parser do cabeçalho
├── masterfiles-parser.ts  # Parser de arquivos mestre
├── invoices-parser.ts     # Parser de faturas
├── payments-parser.ts     # Parser de pagamentos
└── types/                 # Definições de tipos
    ├── saft-types.ts      # Tipos SAF-T
    ├── header-types.ts    # Tipos do cabeçalho
    └── document-types.ts  # Tipos de documentos
```

## Parsers Disponíveis

### 1. SAFTParser
Parser principal que coordena o processamento completo do arquivo SAF-T.

**Funcionalidades:**
- Detecção automática de versão
- Processamento streaming
- Validação de estrutura
- Extração de seções específicas

### 2. HeaderParser
Especializado no processamento do cabeçalho SAF-T.

**Dados Extraídos:**
- Informações da empresa
- Período fiscal
- Versão do arquivo
- Dados do software

### 3. MasterFilesParser
Processa os arquivos mestre (clientes, fornecedores, produtos).

**Entidades:**
- Customer (Clientes)
- Supplier (Fornecedores)
- Product (Produtos)
- TaxTable (Tabela de Impostos)

### 4. InvoicesParser
Parser especializado em documentos de faturação.

**Documentos Suportados:**
- Faturas (FT)
- Faturas-Recibo (FR)
- Notas de Crédito (NC)
- Notas de Débito (ND)

### 5. PaymentsParser
Processa informações de pagamentos e recebimentos.

## Uso Básico

```typescript
import { SAFTParser } from './saft-parser.js';

const parser = new SAFTParser();
const result = await parser.parseFile('arquivo-saft.xml');

console.log('Header:', result.header);
console.log('Invoices:', result.invoices.length);
```

## Configuração

### Opções de Parser
```typescript
interface ParserOptions {
  streaming: boolean;        // Usar streaming para arquivos grandes
  validateStructure: boolean; // Validar estrutura XML
  extractAll: boolean;       // Extrair todas as seções
  maxMemory: number;         // Limite de memória (MB)
}
```

### Exemplo de Configuração
```typescript
const options: ParserOptions = {
  streaming: true,
  validateStructure: true,
  extractAll: false,
  maxMemory: 512
};

const parser = new SAFTParser(options);
```

## Tratamento de Erros

### Tipos de Erro
- `ParseError`: Erro de parsing XML
- `ValidationError`: Erro de validação de estrutura
- `MemoryError`: Limite de memória excedido
- `FormatError`: Formato de dados inválido

### Exemplo de Tratamento
```typescript
try {
  const result = await parser.parseFile('arquivo.xml');
} catch (error) {
  if (error instanceof ParseError) {
    console.error('Erro de parsing:', error.message);
  } else if (error instanceof ValidationError) {
    console.error('Erro de validação:', error.details);
  }
}
```

## Performance

### Otimizações Implementadas
- **Streaming**: Processamento incremental para arquivos grandes
- **Lazy Loading**: Carregamento sob demanda de seções
- **Memory Management**: Liberação automática de memória
- **Caching**: Cache de elementos repetitivos

### Benchmarks
- Arquivo 10MB: ~2-3 segundos
- Arquivo 100MB: ~15-20 segundos
- Arquivo 500MB: ~60-90 segundos

## Extensibilidade

### Criando um Parser Customizado
```typescript
import { BaseParser } from './base-parser.js';

export class CustomParser extends BaseParser {
  protected parseSection(section: XMLElement): CustomData {
    // Implementação customizada
  }
}
```

### Registrando Novos Parsers
```typescript
import { ParserRegistry } from './parser-registry.js';

ParserRegistry.register('custom', CustomParser);
```

---
*Módulo Parsers - Leitor SAF-T*
*Grupo AreLuna - Sistema Fiscal*