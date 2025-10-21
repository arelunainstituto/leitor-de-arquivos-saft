# 🔷 Exemplos de Uso do PrismaService no NestJS

Este guia mostra como usar o PrismaService nos seus controllers e services.

## 📦 Injetar PrismaService

O PrismaService é global, então pode ser injetado em qualquer módulo sem imports adicionais.

### Em um Controller

```typescript
import { Controller, Get, Post, Body } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Controller('users')
export class UsersController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async findAll() {
    return this.prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
      },
    });
  }
}
```

### Em um Service

```typescript
import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }
}
```

## 💰 Exemplos de Queries

### 1. Listar Transações de uma Conta

```typescript
@Get('accounts/:id/transactions')
async getAccountTransactions(
  @Param('id') accountId: string,
  @Query('limit') limit = 20,
  @Query('cursor') cursor?: string,
) {
  const transactions = await this.prisma.transaction.findMany({
    where: { accountId },
    take: limit + 1,
    cursor: cursor ? { id: cursor } : undefined,
    include: {
      counterparty: true,
      category: true,
    },
    orderBy: { createdDate: 'desc' },
  });

  const hasMore = transactions.length > limit;
  const items = hasMore ? transactions.slice(0, -1) : transactions;
  const nextCursor = hasMore ? items[items.length - 1].id : null;

  return {
    data: items,
    pagination: {
      hasMore,
      nextCursor,
    },
  };
}
```

### 2. Criar Transação com Auditoria

```typescript
@Post('transactions')
async createTransaction(
  @Body() createDto: CreateTransactionDto,
  @Request() req,
) {
  // Usar transação do Prisma para garantir atomicidade
  return this.prisma.$transaction(async (tx) => {
    // Criar transação
    const transaction = await tx.transaction.create({
      data: {
        revolutTransactionId: createDto.revolutTransactionId,
        accountId: createDto.accountId,
        amount: createDto.amount,
        currency: createDto.currency,
        type: createDto.type,
        state: 'PENDING',
        createdDate: new Date(),
      },
    });

    // Criar log de auditoria
    await tx.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'CREATE',
        entityType: 'Transaction',
        entityId: transaction.id,
        ipAddress: req.ip,
        userAgent: req.headers['user-agent'],
      },
    });

    return transaction;
  });
}
```

### 3. Aplicar Regras de Classificação

```typescript
async applyClassificationRules(transactionId: string) {
  const transaction = await this.prisma.transaction.findUnique({
    where: { id: transactionId },
    include: { counterparty: true },
  });

  if (!transaction) {
    throw new NotFoundException('Transação não encontrada');
  }

  // Buscar regras ativas por prioridade
  const rules = await this.prisma.paymentRule.findMany({
    where: { isActive: true },
    orderBy: { priority: 'desc' },
  });

  for (const rule of rules) {
    const matches = this.checkRuleMatch(transaction, rule);

    if (matches) {
      // Aplicar regra
      return this.prisma.transaction.update({
        where: { id: transactionId },
        data: {
          categoryId: rule.categoryId,
          isReconciled: rule.autoReconcile,
          reconciledAt: rule.autoReconcile ? new Date() : null,
          notes: rule.addNotes || transaction.notes,
        },
      });
    }
  }

  return transaction; // Nenhuma regra aplicada
}

private checkRuleMatch(transaction: any, rule: any): boolean {
  const fieldValue = this.getFieldValue(transaction, rule.matchField);

  switch (rule.matchType) {
    case 'EXACT':
      return fieldValue === rule.matchValue;
    case 'CONTAINS':
      return fieldValue?.toLowerCase().includes(rule.matchValue.toLowerCase());
    case 'STARTS_WITH':
      return fieldValue?.toLowerCase().startsWith(rule.matchValue.toLowerCase());
    case 'ENDS_WITH':
      return fieldValue?.toLowerCase().endsWith(rule.matchValue.toLowerCase());
    case 'REGEX':
      return new RegExp(rule.matchValue, 'i').test(fieldValue);
    default:
      return false;
  }
}

private getFieldValue(obj: any, path: string): string {
  return path.split('.').reduce((current, prop) => current?.[prop], obj);
}
```

### 4. Dashboard com Estatísticas

```typescript
@Get('dashboard/stats')
async getDashboardStats(
  @Query('startDate') startDate: string,
  @Query('endDate') endDate: string,
) {
  const start = new Date(startDate);
  const end = new Date(endDate);

  // Queries paralelas para performance
  const [
    totalIncome,
    totalExpense,
    transactionCount,
    pendingCount,
    accountsBalance,
  ] = await Promise.all([
    // Receitas
    this.prisma.transaction.aggregate({
      where: {
        createdDate: { gte: start, lte: end },
        amount: { gt: 0 },
        state: 'COMPLETED',
      },
      _sum: { amount: true },
    }),

    // Despesas
    this.prisma.transaction.aggregate({
      where: {
        createdDate: { gte: start, lte: end },
        amount: { lt: 0 },
        state: 'COMPLETED',
      },
      _sum: { amount: true },
    }),

    // Total de transações
    this.prisma.transaction.count({
      where: {
        createdDate: { gte: start, lte: end },
      },
    }),

    // Pendentes
    this.prisma.transaction.count({
      where: { state: 'PENDING' },
    }),

    // Saldo por moeda
    this.prisma.account.groupBy({
      by: ['currency'],
      _sum: { balance: true },
      where: { state: 'ACTIVE' },
    }),
  ]);

  return {
    period: { start, end },
    income: totalIncome._sum.amount || 0,
    expense: Math.abs(totalExpense._sum.amount || 0),
    net: (totalIncome._sum.amount || 0) + (totalExpense._sum.amount || 0),
    transactionCount,
    pendingCount,
    balances: accountsBalance.map((b) => ({
      currency: b.currency,
      balance: b._sum.balance || 0,
    })),
  };
}
```

### 5. Pesquisa com Filtros

```typescript
@Get('transactions/search')
async searchTransactions(
  @Query('q') query: string,
  @Query('accountId') accountId?: string,
  @Query('type') type?: string,
  @Query('minAmount') minAmount?: number,
  @Query('maxAmount') maxAmount?: number,
) {
  const where: any = {
    AND: [],
  };

  // Pesquisa por texto
  if (query) {
    where.OR = [
      { description: { contains: query, mode: 'insensitive' } },
      { reference: { contains: query, mode: 'insensitive' } },
    ];
  }

  // Filtros adicionais
  if (accountId) {
    where.AND.push({ accountId });
  }

  if (type) {
    where.AND.push({ type });
  }

  if (minAmount !== undefined || maxAmount !== undefined) {
    const amountFilter: any = {};
    if (minAmount !== undefined) amountFilter.gte = minAmount;
    if (maxAmount !== undefined) amountFilter.lte = maxAmount;
    where.AND.push({ amount: amountFilter });
  }

  return this.prisma.transaction.findMany({
    where,
    include: {
      account: { select: { name: true, currency: true } },
      counterparty: { select: { name: true } },
      category: { select: { name: true, type: true } },
    },
    orderBy: { createdDate: 'desc' },
    take: 50,
  });
}
```

### 6. Criar Pagamento com Aprovação

```typescript
@Post('payments')
async createPayment(
  @Body() createDto: CreatePaymentDto,
  @Request() req,
) {
  const user = req.user;
  const requiresApproval = createDto.amount > 10000; // Exemplo: >10k precisa aprovação

  return this.prisma.executeTransaction(async (tx) => {
    // Criar pagamento
    const payment = await tx.payment.create({
      data: {
        accountId: createDto.accountId,
        counterpartyId: createDto.counterpartyId,
        amount: createDto.amount,
        currency: createDto.currency,
        reference: createDto.reference,
        state: requiresApproval ? 'PENDING' : 'CREATED',
        requiresApproval,
      },
    });

    // Se não precisa aprovação, processar imediatamente
    if (!requiresApproval) {
      // Aqui: chamar API Revolut
      // payment = await this.revolutService.createPayment(payment);
    }

    // Log de auditoria
    await tx.auditLog.create({
      data: {
        userId: user.id,
        action: 'CREATE',
        entityType: 'Payment',
        entityId: payment.id,
        ipAddress: req.ip,
      },
    });

    return payment;
  });
}
```

### 7. Reconciliação de Transações

```typescript
@Post('transactions/:id/reconcile')
async reconcileTransaction(
  @Param('id') transactionId: string,
  @Body() reconcileDto: ReconcileDto,
  @Request() req,
) {
  return this.prisma.executeTransaction(async (tx) => {
    // Atualizar transação
    const transaction = await tx.transaction.update({
      where: { id: transactionId },
      data: {
        isReconciled: true,
        reconciledAt: new Date(),
        invoiceNumber: reconcileDto.invoiceNumber,
        notes: reconcileDto.notes,
      },
    });

    // Log
    await tx.auditLog.create({
      data: {
        userId: req.user.id,
        action: 'UPDATE',
        entityType: 'Transaction',
        entityId: transactionId,
        changes: {
          before: { isReconciled: false },
          after: { isReconciled: true, invoiceNumber: reconcileDto.invoiceNumber },
        },
        ipAddress: req.ip,
      },
    });

    return transaction;
  });
}
```

### 8. Relatório de Categorias

```typescript
@Get('reports/categories')
async getCategoryReport(
  @Query('startDate') startDate: string,
  @Query('endDate') endDate: string,
) {
  const start = new Date(startDate);
  const end = new Date(endDate);

  // Agrupar por categoria
  const categoryTotals = await this.prisma.transaction.groupBy({
    by: ['categoryId'],
    where: {
      createdDate: { gte: start, lte: end },
      state: 'COMPLETED',
      categoryId: { not: null },
    },
    _sum: { amount: true },
    _count: { id: true },
  });

  // Buscar detalhes das categorias
  const categoryIds = categoryTotals.map((c) => c.categoryId).filter(Boolean);
  const categories = await this.prisma.category.findMany({
    where: { id: { in: categoryIds as string[] } },
  });

  // Combinar dados
  return categoryTotals.map((ct) => {
    const category = categories.find((c) => c.id === ct.categoryId);
    return {
      category: {
        id: category?.id,
        name: category?.name,
        type: category?.type,
        color: category?.color,
      },
      total: ct._sum.amount || 0,
      count: ct._count.id,
    };
  });
}
```

## 🔄 Usar executeTransaction

O PrismaService tem um método helper `executeTransaction` com retry logic:

```typescript
const result = await this.prisma.executeTransaction(async (tx) => {
  // Todas as operações aqui são atômicas
  const user = await tx.user.create({ data: userData });
  const account = await tx.account.create({ data: accountData });
  const log = await tx.auditLog.create({ data: logData });
  
  return { user, account };
}, 3); // 3 tentativas

// Se falhar 3x, lança erro
```

## 🏥 Health Check

```typescript
@Get('health/database')
async checkDatabase() {
  const isHealthy = await this.prisma.healthCheck();
  
  if (!isHealthy) {
    throw new ServiceUnavailableException('Database connection failed');
  }
  
  return { status: 'ok', database: 'connected' };
}
```

## 🧹 Limpeza (Apenas Testes!)

```typescript
// apenas em ambiente de teste
if (process.env.NODE_ENV === 'test') {
  await this.prisma.cleanDatabase();
}
```

## 📚 Recursos

- [Prisma Client API](https://www.prisma.io/docs/reference/api-reference/prisma-client-reference)
- [NestJS Prisma Recipe](https://docs.nestjs.com/recipes/prisma)

---

**Nota:** Todos os exemplos assumem que o PrismaService já está injetado no constructor.

