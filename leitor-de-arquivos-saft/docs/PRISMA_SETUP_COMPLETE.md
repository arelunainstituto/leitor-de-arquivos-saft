# ✅ Prisma Configurado com Sucesso!

## 📦 O Que Foi Instalado e Configurado

### 1. **Dependências Instaladas**

```bash
# Produção
@prisma/client@^5.22.0  # Cliente Prisma para queries
bcryptjs@^2.4.3         # Hash de passwords

# Desenvolvimento
prisma@^5.8.0           # CLI do Prisma
@types/bcryptjs@^2.4.6  # Types para bcryptjs
tsx@^4.6.0              # Executor TypeScript (já instalado)
```

### 2. **Prisma Client Gerado**

✅ Prisma Client gerado em `node_modules/@prisma/client`
✅ Types TypeScript disponíveis
✅ Schema carregado de `prisma/schema.prisma`

---

## 🔧 Arquivos Criados

### 1. **Configuração do Prisma** (`src/config/prisma.ts`)

Singleton do Prisma Client com:
- ✅ Logging de queries em desenvolvimento
- ✅ Graceful shutdown automático
- ✅ Health check da conexão
- ✅ Reconnect automático

**Uso:**
```typescript
import getPrismaClient from './config/prisma.js';

const prisma = getPrismaClient();

// Usar Prisma
const users = await prisma.user.findMany();
```

### 2. **Service de Base de Dados** (`src/services/database-saft.service.ts`)

Service completo para gerenciar dados SAF-T com Prisma:

**Métodos Disponíveis:**
- `createSAFTFile()` - Criar registro de arquivo
- `checkFileExists()` - Verificar duplicados (idempotência)
- `saveParsedData()` - Salvar dados parseados (customers, products, invoices)
- `getSAFTFile()` - Obter arquivo por ID
- `listSAFTFiles()` - Listar arquivos com filtros
- `getInvoices()` - Obter faturas de um arquivo
- `getCustomers()` - Obter clientes
- `getProducts()` - Obter produtos
- `logAction()` - Registrar auditoria

**Uso:**
```typescript
import { databaseSAFTService } from './services/database-saft.service.js';

// Criar arquivo SAF-T
const saftFile = await databaseSAFTService.createSAFTFile({
  companyId: 'uuid-da-empresa',
  filename: 'arquivo.xml',
  originalName: 'SAFTPT1_04_01_516562240_20250701_20250731.xml',
  fileSize: 3774549,
  fileHash: 'sha256...',
  fiscalYear: 2025,
  periodLabel: '2025-07',
  startDate: new Date('2025-07-01'),
  endDate: new Date('2025-07-31')
});

// Salvar dados parseados
await databaseSAFTService.saveParsedData(saftFile.id, parseResult);
```

---

## 🚀 Como Usar

### **Passo 1: Configurar Variáveis de Ambiente**

Edite seu `.env` (ou crie um baseado em `env.example.txt`):

```env
# Supabase PostgreSQL
DATABASE_URL="postgresql://postgres:PASSWORD@db.PROJECT-REF.supabase.co:5432/postgres"

# Supabase (opcional, se usar Supabase client)
SUPABASE_URL=https://PROJECT-REF.supabase.co
SUPABASE_ANON_KEY=eyJhbGc...
SUPABASE_SERVICE_ROLE_KEY=eyJhbGc...
```

### **Passo 2: Gerar Prisma Client** (já feito)

```bash
npm run db:generate
```

### **Passo 3: Aplicar Migrations**

**IMPORTANTE**: Você precisa de um projeto Supabase configurado!

```bash
# Se ainda não criou projeto Supabase:
# 1. Vá em https://supabase.com
# 2. Crie novo projeto
# 3. Copie credenciais para .env

# Aplicar migrations
npm run db:migrate
```

### **Passo 4: Executar Seed** (opcional)

```bash
npm run db:seed
```

Isso criará:
- 3 Empresas (Instituto AreLuna, Pinklegion, ProStoral)
- 2 Usuários (admin e teste)
- Permissões configuradas

---

## 📝 Exemplos de Uso

### **1. Consultas Básicas**

```typescript
import getPrismaClient from './config/prisma.js';

const prisma = getPrismaClient();

// Listar empresas
const companies = await prisma.company.findMany({
  where: { isActive: true }
});

// Buscar empresa por NIF
const company = await prisma.company.findUnique({
  where: { taxNumber: '516562240' }
});

// Criar novo usuário
const user = await prisma.user.create({
  data: {
    email: 'novo@areluna.pt',
    passwordHash: await bcrypt.hash('password', 10),
    name: 'Novo Usuário',
    role: 'USER'
  }
});
```

### **2. Relações**

```typescript
// Buscar arquivo SAF-T com empresa
const saftFile = await prisma.sAFTFile.findUnique({
  where: { id: 'uuid' },
  include: {
    company: true,
    invoices: {
      include: {
        customer: true,
        lines: true
      }
    }
  }
});

// Buscar invoices de uma empresa
const invoices = await prisma.invoice.findMany({
  where: {
    saftFile: {
      companyId: 'uuid-empresa'
    }
  },
  include: {
    customer: true,
    lines: {
      include: {
        product: true
      }
    }
  }
});
```

### **3. Transações**

```typescript
// Criar múltiplos registros em transação
await prisma.$transaction(async (tx) => {
  const user = await tx.user.create({
    data: {
      email: 'user@example.com',
      passwordHash: '...',
      role: 'USER'
    }
  });

  await tx.companyUser.create({
    data: {
      userId: user.id,
      companyId: 'company-uuid',
      role: 'MEMBER',
      canUpload: true
    }
  });
});
```

### **4. Agregações**

```typescript
// Total de IVA por empresa
const vatByCompany = await prisma.sAFTFile.groupBy({
  by: ['companyId'],
  _sum: {
    totalVatAmount: true
  },
  where: {
    status: 'COMPLETED'
  }
});

// Contar faturas por tipo
const invoicesByType = await prisma.invoice.groupBy({
  by: ['invoiceType'],
  _count: {
    id: true
  }
});
```

### **5. Raw SQL** (quando necessário)

```typescript
// Query complexa
const result = await prisma.$queryRaw`
  SELECT 
    c.name as company_name,
    COUNT(i.id) as total_invoices,
    SUM(i.gross_total) as total_amount
  FROM companies c
  LEFT JOIN saft_files sf ON sf.company_id = c.id
  LEFT JOIN invoices i ON i.saft_file_id = sf.id
  WHERE sf.status = 'COMPLETED'
  GROUP BY c.id, c.name
  ORDER BY total_amount DESC
`;
```

---

## 🔄 Migrar do jobStore para Prisma

### **Antes (em memória)**

```typescript
// src/services/job-store.ts
import { jobStore } from './services/job-store.js';

jobStore.set(jobId, {
  jobId,
  filename: 'arquivo.xml',
  companyCode: 'INST',
  status: 'completed',
  parsedData: parseResult
});

const job = jobStore.get(jobId);
```

### **Depois (Prisma)**

```typescript
// src/services/database-saft.service.ts
import { databaseSAFTService } from './services/database-saft.service.js';

// Criar registro
const saftFile = await databaseSAFTService.createSAFTFile({
  companyId: company.id,
  filename: 'arquivo.xml',
  originalName: req.file.originalname,
  fileSize: req.file.size,
  fileHash: hash,
  fiscalYear: 2025,
  periodLabel: '2025-07',
  startDate: new Date('2025-07-01'),
  endDate: new Date('2025-07-31')
});

// Salvar dados parseados
await databaseSAFTService.saveParsedData(saftFile.id, parseResult);

// Buscar depois
const saftFile = await databaseSAFTService.getSAFTFile(jobId);
```

---

## 🔐 Autenticação com Prisma

### **Exemplo de Login**

```typescript
import getPrismaClient from './config/prisma.js';
import * as bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';

async function login(email: string, password: string) {
  const prisma = getPrismaClient();

  // Buscar usuário
  const user = await prisma.user.findUnique({
    where: { email },
    include: {
      companyAccess: {
        include: {
          company: true
        }
      }
    }
  });

  if (!user || !user.isActive) {
    throw new Error('Credenciais inválidas');
  }

  // Verificar password
  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    throw new Error('Credenciais inválidas');
  }

  // Gerar JWT
  const token = jwt.sign(
    {
      userId: user.id,
      email: user.email,
      role: user.role
    },
    process.env.JWT_SECRET!,
    { expiresIn: process.env.JWT_EXPIRES_IN || '24h' }
  );

  // Criar sessão
  await prisma.userSession.create({
    data: {
      userId: user.id,
      token,
      expiresAt: new Date(Date.now() + 24 * 60 * 60 * 1000)
    }
  });

  // Atualizar last login
  await prisma.user.update({
    where: { id: user.id },
    data: { lastLogin: new Date() }
  });

  return { token, user };
}
```

---

## 📊 Prisma Studio (GUI)

Visualize e edite dados diretamente:

```bash
npm run db:studio
```

Abre em: `http://localhost:5555`

Recursos:
- Visualizar todas as tabelas
- Editar registros
- Executar queries
- Ver relações

---

## 🧪 Testing com Prisma

### **Setup de Testes**

```typescript
// tests/setup.ts
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

beforeAll(async () => {
  // Limpar database de teste
  await prisma.$executeRaw`TRUNCATE TABLE users CASCADE`;
});

afterAll(async () => {
  await prisma.$disconnect();
});
```

### **Exemplo de Teste**

```typescript
import { describe, it, expect } from 'vitest';
import getPrismaClient from '../src/config/prisma.js';

describe('User Service', () => {
  it('should create user', async () => {
    const prisma = getPrismaClient();

    const user = await prisma.user.create({
      data: {
        email: 'test@example.com',
        passwordHash: 'hashed',
        role: 'USER'
      }
    });

    expect(user.email).toBe('test@example.com');
  });
});
```

---

## 🚨 Tratamento de Erros

### **Erros Comuns do Prisma**

```typescript
import { Prisma } from '@prisma/client';

try {
  await prisma.user.create({
    data: { email: 'duplicate@email.com', ... }
  });
} catch (error) {
  if (error instanceof Prisma.PrismaClientKnownRequestError) {
    if (error.code === 'P2002') {
      // Unique constraint violation
      throw new Error('Email já existe');
    }
    if (error.code === 'P2025') {
      // Record not found
      throw new Error('Registro não encontrado');
    }
  }
  throw error;
}
```

**Códigos de Erro Comuns:**
- `P2002` - Unique constraint violation
- `P2003` - Foreign key constraint violation
- `P2025` - Record not found
- `P2014` - Relation violation
- `P1001` - Can't reach database

---

## 📈 Performance e Otimização

### **1. Select Específico**

```typescript
// ❌ Ruim (seleciona tudo)
const user = await prisma.user.findUnique({
  where: { id: 'uuid' }
});

// ✅ Bom (seleciona apenas campos necessários)
const user = await prisma.user.findUnique({
  where: { id: 'uuid' },
  select: {
    id: true,
    email: true,
    name: true
  }
});
```

### **2. Batch Operations**

```typescript
// ❌ Ruim (N+1 queries)
for (const customer of customers) {
  await prisma.customer.create({ data: customer });
}

// ✅ Bom (1 query)
await prisma.customer.createMany({
  data: customers,
  skipDuplicates: true
});
```

### **3. Pagination**

```typescript
// Paginação eficiente
const pageSize = 50;
const page = 1;

const [invoices, total] = await Promise.all([
  prisma.invoice.findMany({
    skip: (page - 1) * pageSize,
    take: pageSize,
    orderBy: { invoiceDate: 'desc' }
  }),
  prisma.invoice.count()
]);

return {
  data: invoices,
  pagination: {
    page,
    pageSize,
    total,
    totalPages: Math.ceil(total / pageSize)
  }
};
```

---

## ✅ Checklist de Implementação

- [x] Prisma instalado (`@prisma/client`, `prisma`)
- [x] Prisma Client gerado (`npx prisma generate`)
- [x] Configuração singleton criada (`src/config/prisma.ts`)
- [x] Service de database criado (`src/services/database-saft.service.ts`)
- [x] Scripts npm configurados (`db:*`)
- [ ] Variáveis de ambiente configuradas (`.env`)
- [ ] Projeto Supabase criado
- [ ] Migrations aplicadas (`npm run db:migrate`)
- [ ] Seed executado (`npm run db:seed`)
- [ ] jobStore substituído por Prisma nos routes
- [ ] Testes atualizados para usar Prisma

---

## 🎯 Próximos Passos

### 1. **Configurar Supabase**
- Criar projeto em https://supabase.com
- Copiar credenciais para `.env`
- Aplicar migrations

### 2. **Atualizar Routes**
- Modificar `src/routes/saft.ts` para usar `databaseSAFTService`
- Remover dependência do `jobStore`
- Adicionar logging de auditoria

### 3. **Implementar Autenticação**
- Criar endpoints `/api/auth/login`, `/api/auth/logout`
- Usar Prisma para gerenciar sessões
- Verificar permissões por empresa

### 4. **Banking Integration**
- Usar tabelas `bank_accounts` e `transactions`
- Implementar sincronização
- Reconciliação com faturas

---

## 📞 Recursos

- **Prisma Docs**: https://www.prisma.io/docs
- **Prisma Schema Reference**: https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference
- **Supabase + Prisma**: https://supabase.com/docs/guides/integrations/prisma

**✅ Prisma está configurado e pronto para uso!**

