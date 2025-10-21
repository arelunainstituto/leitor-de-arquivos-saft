# 🔷 Guia de Uso do Prisma - LunaBotBank

Este guia fornece exemplos práticos de como usar o Prisma Client no código NestJS.

## 📦 Importar Prisma Service

Primeiro, crie um serviço Prisma reutilizável:

**prisma/prisma.service.ts:**
```typescript
import { Injectable, OnModuleInit } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit {
  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
```

**prisma/prisma.module.ts:**
```typescript
import { Module, Global } from '@nestjs/common';
import { PrismaService } from './prisma.service';

@Global()
@Module({
  providers: [PrismaService],
  exports: [PrismaService],
})
export class PrismaModule {}
```

Adicione ao `app.module.ts`:
```typescript
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [PrismaModule],
  // ...
})
export class AppModule {}
```

## 🔍 Queries Básicas

### Listar Todos os Utilizadores
```typescript
const users = await this.prisma.user.findMany({
  select: {
    id: true,
    email: true,
    firstName: true,
    lastName: true,
    role: true,
    status: true,
  },
});
```

### Encontrar Utilizador por Email
```typescript
const user = await this.prisma.user.findUnique({
  where: { email: 'admin@areluna.pt' },
});
```

### Criar Novo Utilizador
```typescript
import * as bcrypt from 'bcrypt';

const passwordHash = await bcrypt.hash(password, 10);

const user = await this.prisma.user.create({
  data: {
    email: 'novo@areluna.pt',
    passwordHash,
    firstName: 'Novo',
    lastName: 'Utilizador',
    role: 'OPERADOR',
    status: 'ACTIVE',
    emailVerified: false,
  },
});
```

### Atualizar Utilizador
```typescript
const updated = await this.prisma.user.update({
  where: { id: userId },
  data: {
    status: 'INACTIVE',
    updatedAt: new Date(),
  },
});
```

### Eliminar Utilizador
```typescript
await this.prisma.user.delete({
  where: { id: userId },
});
```

## 💰 Queries de Contas e Transações

### Listar Todas as Contas com Saldo
```typescript
const accounts = await this.prisma.account.findMany({
  where: { state: 'ACTIVE' },
  orderBy: { currency: 'asc' },
});
```

### Obter Conta com Últimas Transações
```typescript
const account = await this.prisma.account.findUnique({
  where: { id: accountId },
  include: {
    transactions: {
      take: 10,
      orderBy: { createdDate: 'desc' },
      include: {
        counterparty: true,
        category: true,
      },
    },
  },
});
```

### Criar Transação
```typescript
const transaction = await this.prisma.transaction.create({
  data: {
    revolutTransactionId: 'rev_tx_' + Date.now(),
    accountId: accountId,
    counterpartyId: counterpartyId,
    type: 'TRANSFER',
    state: 'COMPLETED',
    amount: 1000.50,
    currency: 'EUR',
    description: 'Pagamento de fatura',
    reference: 'INV-001',
    createdDate: new Date(),
    completedDate: new Date(),
  },
});
```

### Listar Transações com Filtros
```typescript
const transactions = await this.prisma.transaction.findMany({
  where: {
    accountId: accountId,
    state: 'COMPLETED',
    createdDate: {
      gte: new Date('2024-10-01'),
      lte: new Date('2024-10-31'),
    },
    amount: {
      gt: 0, // Apenas entradas
    },
  },
  include: {
    counterparty: true,
    category: true,
  },
  orderBy: { createdDate: 'desc' },
});
```

### Transações Não Reconciliadas
```typescript
const unreconciled = await this.prisma.transaction.findMany({
  where: {
    isReconciled: false,
    state: 'COMPLETED',
  },
  orderBy: { createdDate: 'desc' },
});
```

## 📊 Queries Agregadas

### Saldo Total por Moeda
```typescript
const balances = await this.prisma.account.groupBy({
  by: ['currency'],
  _sum: {
    balance: true,
  },
  where: {
    state: 'ACTIVE',
  },
});
```

### Total de Transações por Categoria
```typescript
const categoryTotals = await this.prisma.transaction.groupBy({
  by: ['categoryId'],
  _sum: {
    amount: true,
  },
  _count: {
    id: true,
  },
  where: {
    state: 'COMPLETED',
    createdDate: {
      gte: new Date('2024-10-01'),
      lte: new Date('2024-10-31'),
    },
  },
});
```

### Contagem de Transações por Estado
```typescript
const stateCount = await this.prisma.transaction.groupBy({
  by: ['state'],
  _count: true,
});
```

## 🔄 Transações de Base de Dados

### Criar Pagamento com Atualização de Saldo
```typescript
await this.prisma.$transaction(async (tx) => {
  // Criar pagamento
  const payment = await tx.payment.create({
    data: {
      accountId: fromAccountId,
      counterpartyId: toCounterpartyId,
      amount: 500,
      currency: 'EUR',
      state: 'COMPLETED',
    },
  });

  // Atualizar saldo da conta
  await tx.account.update({
    where: { id: fromAccountId },
    data: {
      balance: {
        decrement: 500,
      },
    },
  });

  // Criar log de auditoria
  await tx.auditLog.create({
    data: {
      userId: currentUserId,
      action: 'CREATE',
      entityType: 'Payment',
      entityId: payment.id,
      ipAddress: req.ip,
    },
  });

  return payment;
});
```

## 🔍 Queries Complexas com WHERE

### Pesquisa de Texto
```typescript
const results = await this.prisma.transaction.findMany({
  where: {
    OR: [
      { description: { contains: searchTerm, mode: 'insensitive' } },
      { reference: { contains: searchTerm, mode: 'insensitive' } },
    ],
  },
});
```

### Filtros Múltiplos
```typescript
const filtered = await this.prisma.transaction.findMany({
  where: {
    AND: [
      { accountId: accountId },
      { state: 'COMPLETED' },
      {
        OR: [
          { type: 'TRANSFER' },
          { type: 'PAYMENT' },
        ],
      },
      {
        amount: {
          gte: minAmount,
          lte: maxAmount,
        },
      },
    ],
  },
});
```

## 📄 Paginação

### Com Cursor (Recomendado)
```typescript
async function getTransactions(cursor?: string, take = 20) {
  const transactions = await prisma.transaction.findMany({
    take: take + 1, // Pegar um extra para saber se há mais
    cursor: cursor ? { id: cursor } : undefined,
    orderBy: { createdDate: 'desc' },
  });

  const hasMore = transactions.length > take;
  const items = hasMore ? transactions.slice(0, -1) : transactions;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return { items, nextCursor, hasMore };
}
```

### Com Skip/Take (Offset)
```typescript
const page = 1;
const pageSize = 20;

const [transactions, total] = await Promise.all([
  prisma.transaction.findMany({
    skip: (page - 1) * pageSize,
    take: pageSize,
    orderBy: { createdDate: 'desc' },
  }),
  prisma.transaction.count(),
]);

return {
  data: transactions,
  meta: {
    total,
    page,
    pageSize,
    totalPages: Math.ceil(total / pageSize),
  },
};
```

## 🎯 Aplicar Regras de Classificação

```typescript
async function applyRules(transactionId: string) {
  const transaction = await prisma.transaction.findUnique({
    where: { id: transactionId },
    include: { counterparty: true },
  });

  const rules = await prisma.paymentRule.findMany({
    where: { isActive: true },
    orderBy: { priority: 'desc' },
  });

  for (const rule of rules) {
    let matches = false;
    const fieldValue = getFieldValue(transaction, rule.matchField);

    switch (rule.matchType) {
      case 'EXACT':
        matches = fieldValue === rule.matchValue;
        break;
      case 'CONTAINS':
        matches = fieldValue?.toLowerCase().includes(rule.matchValue.toLowerCase());
        break;
      case 'STARTS_WITH':
        matches = fieldValue?.toLowerCase().startsWith(rule.matchValue.toLowerCase());
        break;
      case 'ENDS_WITH':
        matches = fieldValue?.toLowerCase().endsWith(rule.matchValue.toLowerCase());
        break;
      case 'REGEX':
        matches = new RegExp(rule.matchValue, 'i').test(fieldValue);
        break;
    }

    if (matches) {
      await prisma.transaction.update({
        where: { id: transactionId },
        data: {
          categoryId: rule.categoryId,
          isReconciled: rule.autoReconcile,
          reconciledAt: rule.autoReconcile ? new Date() : null,
          notes: rule.addNotes || undefined,
        },
      });
      break; // Aplicar apenas a primeira regra que corresponder
    }
  }
}
```

## 📝 Criar Log de Auditoria

```typescript
async function logAction(
  userId: string,
  action: string,
  entityType: string,
  entityId: string,
  changes?: any,
  request?: any,
) {
  await prisma.auditLog.create({
    data: {
      userId,
      action,
      entityType,
      entityId,
      changes,
      ipAddress: request?.ip,
      userAgent: request?.headers['user-agent'],
    },
  });
}
```

## 🔐 Gestão de Tokens Revolut

### Armazenar Token (com encriptação)
```typescript
import * as crypto from 'crypto';

function encrypt(text: string): string {
  const key = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');
  const iv = crypto.randomBytes(16);
  const cipher = crypto.createCipheriv('aes-256-cbc', key, iv);
  let encrypted = cipher.update(text, 'utf8', 'hex');
  encrypted += cipher.final('hex');
  return iv.toString('hex') + ':' + encrypted;
}

async function saveToken(userId: string, accessToken: string, refreshToken: string) {
  await prisma.revolut_tokens.create({
    data: {
      userId,
      accessToken: encrypt(accessToken),
      refreshToken: encrypt(refreshToken),
      tokenType: 'Bearer',
      expiresAt: new Date(Date.now() + 3600 * 1000), // 1 hora
      scope: ['accounts', 'transactions', 'payments'],
    },
  });
}
```

### Obter Token Válido
```typescript
function decrypt(encryptedText: string): string {
  const key = Buffer.from(process.env.ENCRYPTION_KEY, 'hex');
  const parts = encryptedText.split(':');
  const iv = Buffer.from(parts[0], 'hex');
  const encrypted = parts[1];
  const decipher = crypto.createDecipheriv('aes-256-cbc', key, iv);
  let decrypted = decipher.update(encrypted, 'hex', 'utf8');
  decrypted += decipher.final('utf8');
  return decrypted;
}

async function getValidToken(userId: string): Promise<string | null> {
  const token = await prisma.revolut_tokens.findFirst({
    where: {
      userId,
      expiresAt: { gt: new Date() },
    },
    orderBy: { createdAt: 'desc' },
  });

  return token ? decrypt(token.accessToken) : null;
}
```

## 📚 Recursos

- [Prisma Client API Reference](https://www.prisma.io/docs/reference/api-reference/prisma-client-reference)
- [Prisma CRUD Operations](https://www.prisma.io/docs/concepts/components/prisma-client/crud)
- [Prisma Relations](https://www.prisma.io/docs/concepts/components/prisma-client/relation-queries)
- [Prisma Aggregations](https://www.prisma.io/docs/concepts/components/prisma-client/aggregation-grouping-summarizing)

