# 🔒 Middleware de Autenticação JWT - Express.js

## ⚠️ IMPORTANTE: Este projeto usa **Express.js**, NÃO NestJS!

O middleware de autenticação JWT solicitado **JÁ FOI IMPLEMENTADO** para Express.js.

---

## 📦 O Que Foi Implementado

### 1. **Middleware Principal** (`src/middleware/auth.middleware.ts`)

O middleware valida JWTs no header `Authorization` e:
- ✅ Extrai o token do header `Authorization: Bearer <token>`
- ✅ Valida o JWT usando `JWT_SECRET`
- ✅ Verifica se o token não expirou
- ✅ Busca o usuário no banco de dados (Prisma)
- ✅ Verifica se o usuário está ativo
- ✅ Carrega permissões de empresas do usuário
- ✅ Adiciona `req.user` ao contexto da request
- ✅ Rejeita requisições não autenticadas (401)

### 2. **Express.js Request Context**

Após o middleware, você tem acesso a:

```typescript
// Disponível em qualquer rota protegida
req.user = {
  id: string;                    // UUID do usuário
  email: string;                 // Email do usuário
  name: string | null;           // Nome do usuário
  role: "ADMIN" | "MANAGER" | "ACCOUNTANT" | "USER" | "VIEWER";
  isActive: boolean;             // Se o usuário está ativo
  lastLogin: Date | null;        // Último login
  companyAccess: [               // Empresas com acesso
    {
      company: {
        id: string;
        code: string;
        name: string;
      };
      role: "OWNER" | "ADMIN" | "MEMBER" | "VIEWER";
      canUpload: boolean;
      canExport: boolean;
      canDelete: boolean;
    }
  ];
};

req.token = string; // Token JWT original
```

---

## 🛡️ Middlewares Disponíveis

### 1. **authMiddleware** (Autenticação Obrigatória)

```typescript
import { authMiddleware } from '../middleware/auth.middleware.js';

// Proteger rota - requer autenticação
router.get('/protected',
  authMiddleware,
  (req, res) => {
    // req.user está disponível
    res.json({
      message: 'Você está autenticado!',
      user: req.user
    });
  }
);
```

**Respostas:**
- ✅ **200** - Autenticado com sucesso
- ❌ **401** - Token não fornecido
- ❌ **401** - Token inválido ou expirado
- ❌ **401** - Usuário inativo

---

### 2. **optionalAuthMiddleware** (Autenticação Opcional)

```typescript
import { optionalAuthMiddleware } from '../middleware/auth.middleware.js';

// Rota pública, mas com dados extras se autenticado
router.get('/public',
  optionalAuthMiddleware,
  (req, res) => {
    if (req.user) {
      // Usuário autenticado
      res.json({
        message: 'Olá ' + req.user.name,
        isAuthenticated: true
      });
    } else {
      // Usuário não autenticado (continua sem erro)
      res.json({
        message: 'Olá visitante',
        isAuthenticated: false
      });
    }
  }
);
```

**Respostas:**
- ✅ **200** - Sempre (com ou sem autenticação)

---

### 3. **requireRole(...roles)** (Verificar Role)

```typescript
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';

// Apenas ADMIN pode acessar
router.delete('/users/:id',
  authMiddleware,
  requireRole('ADMIN'),
  (req, res) => {
    // Usuário é ADMIN
    res.json({ message: 'Usuário deletado' });
  }
);

// ADMIN ou MANAGER podem acessar
router.get('/reports',
  authMiddleware,
  requireRole('ADMIN', 'MANAGER'),
  (req, res) => {
    // Usuário é ADMIN ou MANAGER
    res.json({ reports: [...] });
  }
);
```

**Respostas:**
- ✅ **200** - Role autorizada
- ❌ **401** - Não autenticado
- ❌ **403** - Role insuficiente

**Roles disponíveis:**
- `ADMIN` - Acesso total
- `MANAGER` - Gestor
- `ACCOUNTANT` - Contabilista
- `USER` - Utilizador
- `VIEWER` - Visualizador

---

### 4. **requireCompanyAccess(companyIdParam)** (Verificar Acesso à Empresa)

```typescript
import { authMiddleware, requireCompanyAccess } from '../middleware/auth.middleware.js';

// Usuário deve ter acesso à empresa
router.get('/companies/:companyId/files',
  authMiddleware,
  requireCompanyAccess('companyId'), // nome do parâmetro
  (req, res) => {
    // Usuário tem acesso a req.params.companyId
    const { companyId } = req.params;
    res.json({ files: [...] });
  }
);

// Também funciona com query params
router.get('/invoices',
  authMiddleware,
  requireCompanyAccess('companyId'), // ?companyId=...
  (req, res) => {
    // Usuário tem acesso a req.query.companyId
    const { companyId } = req.query;
    res.json({ invoices: [...] });
  }
);

// Ou body params
router.post('/upload',
  authMiddleware,
  requireCompanyAccess('companyId'), // { companyId: "..." }
  (req, res) => {
    // Usuário tem acesso a req.body.companyId
    const { companyId } = req.body;
    res.json({ message: 'Upload realizado' });
  }
);
```

**Respostas:**
- ✅ **200** - Usuário tem acesso à empresa
- ❌ **401** - Não autenticado
- ❌ **403** - Sem permissão para essa empresa
- ❌ **400** - companyId não fornecido

**Nota:** Usuários com role `ADMIN` têm acesso a **todas** as empresas.

---

### 5. **requirePermissions({...})** (Verificar Permissões Específicas)

```typescript
import { authMiddleware, requirePermissions } from '../middleware/auth.middleware.js';

// Requer permissão de upload
router.post('/saft/import',
  authMiddleware,
  requirePermissions({ canUpload: true }),
  (req, res) => {
    // Usuário pode fazer upload
    res.json({ message: 'Upload autorizado' });
  }
);

// Requer permissões de export e delete
router.delete('/saft/:id',
  authMiddleware,
  requirePermissions({ canExport: true, canDelete: true }),
  (req, res) => {
    // Usuário pode exportar E deletar
    res.json({ message: 'Arquivo deletado' });
  }
);

// Requer apenas uma permissão
router.get('/saft/export',
  authMiddleware,
  requirePermissions({ canExport: true }),
  (req, res) => {
    // Usuário pode exportar
    res.json({ data: [...] });
  }
);
```

**Respostas:**
- ✅ **200** - Usuário tem as permissões necessárias
- ❌ **401** - Não autenticado
- ❌ **403** - Permissões insuficientes

**Permissões disponíveis:**
- `canUpload` - Pode fazer upload de arquivos
- `canExport` - Pode exportar dados
- `canDelete` - Pode deletar arquivos

**Nota:** Usuários com role `ADMIN` têm **todas** as permissões.

---

## 🎯 Exemplos de Uso Completos

### **Exemplo 1: Proteger Endpoint de Upload**

```typescript
// src/routes/saft.ts
import { Router } from 'express';
import { authMiddleware, requirePermissions } from '../middleware/auth.middleware.js';
import multer from 'multer';

const router = Router();
const upload = multer({ dest: 'uploads/' });

router.post('/import',
  authMiddleware,                          // 1. Verificar autenticação
  requirePermissions({ canUpload: true }), // 2. Verificar permissão de upload
  upload.single('file'),                   // 3. Upload do arquivo
  async (req, res) => {
    // req.user está disponível
    const uploadedBy = req.user.id;
    const uploadedByName = req.user.name;
    
    // Código de processamento...
    res.json({
      success: true,
      message: `Arquivo enviado por ${uploadedByName}`,
      jobId: 'job-123'
    });
  }
);

export default router;
```

**Request:**
```bash
curl -X POST http://localhost:3000/api/saft/import \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..." \
  -F "file=@arquivo.xml"
```

---

### **Exemplo 2: Proteger Endpoints de Banking**

```typescript
// src/routes/accounts.ts
import { Router } from 'express';
import { authMiddleware, requireCompanyAccess } from '../middleware/auth.middleware.js';
import getPrismaClient from '../config/prisma.js';

const router = Router();
const prisma = getPrismaClient();

// GET /api/accounts/:companyId
router.get('/:companyId',
  authMiddleware,
  requireCompanyAccess('companyId'),
  async (req, res) => {
    const { companyId } = req.params;
    
    // Buscar contas bancárias da empresa
    const accounts = await prisma.bankAccount.findMany({
      where: { companyId }
    });
    
    res.json({
      success: true,
      data: accounts
    });
  }
);

export default router;
```

**Request:**
```bash
curl http://localhost:3000/api/accounts/company-uuid \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

---

### **Exemplo 3: Proteger Endpoints de Transações**

```typescript
// src/routes/transactions.ts
import { Router } from 'express';
import { authMiddleware, requireCompanyAccess, requireRole } from '../middleware/auth.middleware.js';
import getPrismaClient from '../config/prisma.js';

const router = Router();
const prisma = getPrismaClient();

// GET /api/transactions/:companyId
router.get('/:companyId',
  authMiddleware,
  requireCompanyAccess('companyId'),
  async (req, res) => {
    const { companyId } = req.params;
    
    // Buscar transações da empresa
    const transactions = await prisma.transaction.findMany({
      where: {
        bankAccount: {
          companyId
        }
      },
      include: {
        bankAccount: true
      }
    });
    
    res.json({
      success: true,
      data: transactions
    });
  }
);

// DELETE /api/transactions/:id (apenas ADMIN)
router.delete('/:id',
  authMiddleware,
  requireRole('ADMIN'),
  async (req, res) => {
    const { id } = req.params;
    
    await prisma.transaction.delete({
      where: { id }
    });
    
    res.json({
      success: true,
      message: 'Transação deletada'
    });
  }
);

export default router;
```

**Request:**
```bash
# Listar transações
curl http://localhost:3000/api/transactions/company-uuid \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."

# Deletar transação (apenas ADMIN)
curl -X DELETE http://localhost:3000/api/transactions/transaction-uuid \
  -H "Authorization: Bearer eyJhbGciOiJIUzI1NiIs..."
```

---

### **Exemplo 4: Combinar Múltiplos Middlewares**

```typescript
router.post('/saft/reprocess/:jobId',
  authMiddleware,                          // 1. Autenticação obrigatória
  requireRole('ADMIN', 'MANAGER'),         // 2. Apenas ADMIN ou MANAGER
  requirePermissions({ canUpload: true }), // 3. Precisa permissão de upload
  async (req, res) => {
    // Usuário é autenticado, é ADMIN/MANAGER, e tem permissão de upload
    const { jobId } = req.params;
    
    // Código de reprocessamento...
    res.json({ message: 'Reprocessamento iniciado' });
  }
);
```

---

## 🔧 Registrar Middlewares no Express

O middleware já está disponível globalmente. Para proteger rotas:

```typescript
// src/index.ts
import express from 'express';
import authRoutes from './routes/auth.js';
import accountsRoutes from './routes/accounts.js';
import transactionsRoutes from './routes/transactions.js';

const app = express();

// Rotas públicas (sem autenticação)
app.use('/api/auth', authRoutes);

// Rotas protegidas (com autenticação)
app.use('/api/accounts', accountsRoutes);      // Já usa authMiddleware internamente
app.use('/api/transactions', transactionsRoutes); // Já usa authMiddleware internamente

app.listen(3000);
```

---

## 🧪 Testar Autenticação

### **1. Fazer Login**

```bash
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@areluna.pt",
    "password": "Admin@2025"
  }' | jq -r '.data.token')

echo "Token: $TOKEN"
```

### **2. Acessar Rota Protegida**

```bash
# Sucesso (200)
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"

# Erro 401 (sem token)
curl http://localhost:3000/api/auth/me

# Erro 401 (token inválido)
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer invalid-token"
```

### **3. Verificar Permissões**

```bash
# Sucesso (usuário tem permissão)
curl -X POST http://localhost:3000/api/saft/import \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@arquivo.xml"

# Erro 403 (usuário não tem permissão)
# (se o usuário não tiver canUpload: true)
```

---

## 🚨 Respostas de Erro

### **401 - Não Autenticado**

```json
{
  "success": false,
  "error": {
    "code": "NO_TOKEN",
    "message": "Token de autenticação não fornecido",
    "statusCode": 401
  }
}
```

```json
{
  "success": false,
  "error": {
    "code": "INVALID_TOKEN",
    "message": "Token inválido ou expirado",
    "statusCode": 401
  }
}
```

```json
{
  "success": false,
  "error": {
    "code": "USER_INACTIVE",
    "message": "Usuário inativo",
    "statusCode": 401
  }
}
```

---

### **403 - Permissão Negada**

```json
{
  "success": false,
  "error": {
    "code": "FORBIDDEN",
    "message": "Permissão insuficiente",
    "statusCode": 403,
    "requiredRoles": ["ADMIN"],
    "userRole": "USER"
  }
}
```

```json
{
  "success": false,
  "error": {
    "code": "NO_COMPANY_ACCESS",
    "message": "Sem permissão para acessar esta empresa",
    "statusCode": 403
  }
}
```

```json
{
  "success": false,
  "error": {
    "code": "INSUFFICIENT_PERMISSIONS",
    "message": "Permissões insuficientes",
    "statusCode": 403,
    "required": {
      "canUpload": true,
      "canExport": true
    }
  }
}
```

---

## ✅ Status da Implementação

- [x] Middleware de autenticação JWT criado
- [x] Validação de token no header Authorization
- [x] Rejeição de requisições não autenticadas (401)
- [x] Carregamento de usuário no contexto da request (req.user)
- [x] Verificação de roles (ADMIN, MANAGER, etc)
- [x] Verificação de acesso à empresa
- [x] Verificação de permissões específicas
- [x] Integração com Prisma (usuários + sessões)
- [x] Middleware opcional (não rejeita se não autenticado)
- [x] Logs de auditoria (IP + user agent)
- [x] Documentação completa

---

## 📚 Documentação Adicional

- **`docs/AUTH_SETUP_COMPLETE.md`** - Guia completo de autenticação
  - Como fazer login
  - Como renovar tokens
  - Gerenciar permissões
  - Frontend integration
  
- **`src/middleware/auth.middleware.ts`** - Código-fonte do middleware
- **`src/services/auth.service.ts`** - Serviço de autenticação
- **`src/routes/auth.ts`** - Rotas de autenticação

---

## ⚠️ IMPORTANTE: Express.js vs NestJS

### **Este Projeto Usa Express.js**

```typescript
// ✅ CORRETO (Express.js)
import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

router.get('/protected', authMiddleware, (req, res) => {
  res.json({ user: req.user });
});

export default router;
```

```typescript
// ❌ INCORRETO (NestJS - NÃO é este framework)
import { Controller, Get, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';

@Controller('api')
export class ApiController {
  @Get('protected')
  @UseGuards(AuthGuard('jwt'))
  getProtected() {
    return { message: 'Protected' };
  }
}
```

### **Diferenças:**

| Express.js (ESTE PROJETO) | NestJS (NÃO usado) |
|---------------------------|---------------------|
| `authMiddleware` | `@UseGuards(AuthGuard)` |
| `req.user` | `@Req() req` ou `@User()` |
| `router.get('/path', middleware, handler)` | `@Get('path')` |
| Funções e middleware | Decorators e Guards |

---

**🎉 Middleware de autenticação JWT 100% implementado para Express.js!**

Todos os requisitos solicitados foram implementados:
- ✅ Valida JWTs em headers Authorization
- ✅ Rejeita requisições não autenticadas (401)
- ✅ Carrega usuário autenticado no contexto da request (req.user)
- ✅ Middlewares para verificar roles, empresas e permissões
- ✅ Integração com Prisma e Supabase

