# ✅ Autenticação Supabase + JWT Implementada!

## 📦 O Que Foi Implementado

### 1. **Auth Service** (`src/services/auth.service.ts`)

Service completo de autenticação com:
- ✅ Login com Supabase Auth (OAuth)
- ✅ Login local com bcrypt (fallback)
- ✅ Registro de novos usuários
- ✅ Geração de JWT assinados localmente
- ✅ Verificação de tokens
- ✅ Logout com revogação de sessão
- ✅ Gestão de permissões por empresa

### 2. **Middleware de Autenticação** (`src/middleware/auth.middleware.ts`)

4 middlewares disponíveis:
- ✅ `authMiddleware` - Autenticação obrigatória
- ✅ `optionalAuthMiddleware` - Autenticação opcional
- ✅ `requireRole(...roles)` - Verificar role específica
- ✅ `requireCompanyAccess(companyIdParam)` - Verificar acesso à empresa
- ✅ `requirePermissions({...})` - Verificar permissões específicas

### 3. **Rotas de Autenticação** (`src/routes/auth.ts`)

6 endpoints disponíveis:
- ✅ `POST /api/auth/register` - Criar conta
- ✅ `POST /api/auth/login` - Fazer login
- ✅ `POST /api/auth/logout` - Fazer logout
- ✅ `GET /api/auth/me` - Obter dados do usuário
- ✅ `POST /api/auth/refresh` - Renovar token
- ✅ `GET /api/auth/validate` - Validar token

### 4. **Integração no Express** (`src/index.ts`)

- ✅ Rotas de auth registradas
- ✅ Health check com verificação de DB
- ✅ Preparado para proteger rotas

---

## 🚀 Como Usar

### **Passo 1: Configurar Variáveis de Ambiente**

Adicione ao seu `.env`:

```env
# JWT (obrigatório)
JWT_SECRET=sua-chave-secreta-super-segura-aqui
JWT_EXPIRES_IN=24h

# Supabase (opcional, pode usar só local)
SUPABASE_URL=https://your-project-ref.supabase.co
SUPABASE_ANON_KEY=your-anon-key-here

# Database (Prisma - obrigatório)
DATABASE_URL="postgresql://postgres:PASSWORD@db.PROJECT.supabase.co:5432/postgres"
```

**Gerar JWT_SECRET:**
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### **Passo 2: Criar Usuário Admin**

Execute o seed (se ainda não fez):
```bash
npm run db:seed
```

Ou crie manualmente via API:
```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@areluna.pt",
    "password": "Admin@2025",
    "name": "Administrador"
  }'
```

### **Passo 3: Testar Login**

```bash
# Login
curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@areluna.pt",
    "password": "Admin@2025"
  }'

# Resposta:
{
  "success": true,
  "message": "Login realizado com sucesso",
  "data": {
    "user": {
      "id": "uuid",
      "email": "admin@areluna.pt",
      "name": "Administrador",
      "role": "ADMIN"
    },
    "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
    "expiresIn": "24h"
  }
}
```

---

## 🔒 Proteger Rotas

### **Exemplo 1: Autenticação Obrigatória**

```typescript
import { Router } from 'express';
import { authMiddleware } from '../middleware/auth.middleware.js';

const router = Router();

// Rota protegida - requer autenticação
router.get('/protected', authMiddleware, (req, res) => {
  res.json({
    message: 'Você está autenticado!',
    user: req.user
  });
});

export default router;
```

### **Exemplo 2: Verificar Role Específica**

```typescript
import { authMiddleware, requireRole } from '../middleware/auth.middleware.js';

// Apenas ADMIN pode acessar
router.delete('/users/:id',
  authMiddleware,
  requireRole('ADMIN'),
  async (req, res) => {
    // Código aqui...
  }
);

// ADMIN ou MANAGER podem acessar
router.get('/reports',
  authMiddleware,
  requireRole('ADMIN', 'MANAGER'),
  async (req, res) => {
    // Código aqui...
  }
);
```

### **Exemplo 3: Verificar Acesso à Empresa**

```typescript
import { authMiddleware, requireCompanyAccess } from '../middleware/auth.middleware.js';

// Usuário deve ter acesso à empresa especificada
router.get('/companies/:companyId/saft',
  authMiddleware,
  requireCompanyAccess('companyId'), // nome do parâmetro
  async (req, res) => {
    // req.user já foi verificado e tem acesso a req.params.companyId
    // Código aqui...
  }
);
```

### **Exemplo 4: Verificar Permissões Específicas**

```typescript
import { authMiddleware, requirePermissions } from '../middleware/auth.middleware.js';

// Requer permissão de upload
router.post('/saft/upload',
  authMiddleware,
  requirePermissions({ canUpload: true }),
  async (req, res) => {
    // Código aqui...
  }
);

// Requer permissões de export e delete
router.delete('/saft/:id',
  authMiddleware,
  requirePermissions({ canExport: true, canDelete: true }),
  async (req, res) => {
    // Código aqui...
  }
);
```

### **Exemplo 5: Proteger Rota SAFT (Completo)**

```typescript
// src/routes/saft.ts
import { authMiddleware, requirePermissions, requireCompanyAccess } from '../middleware/auth.middleware.js';

// Upload protegido
router.post('/import',
  authMiddleware,                          // 1. Verificar autenticação
  requirePermissions({ canUpload: true }), // 2. Verificar permissão de upload
  upload.single('file'),
  async (req, res) => {
    // req.user está disponível
    const uploadedBy = req.user.id;
    
    // Código de upload...
  }
);

// Listagem protegida por empresa
router.get('/companies/:companyId/files',
  authMiddleware,                    // 1. Verificar autenticação
  requireCompanyAccess('companyId'), // 2. Verificar acesso à empresa
  async (req, res) => {
    const { companyId } = req.params;
    
    // Código de listagem...
  }
);
```

---

## 📝 Exemplos de Uso (cURL)

### **1. Registrar Usuário**

```bash
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{
    "email": "joao@areluna.pt",
    "password": "Senha123!",
    "name": "João Silva"
  }'
```

### **2. Login**

```bash
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@areluna.pt",
    "password": "Admin@2025"
  }' | jq -r '.data.token')

echo "Token: $TOKEN"
```

### **3. Acessar Rota Protegida**

```bash
# Obter informações do usuário
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"

# Upload de arquivo (exemplo)
curl -X POST http://localhost:3000/api/saft/import \
  -H "Authorization: Bearer $TOKEN" \
  -F "file=@arquivo.xml"
```

### **4. Renovar Token**

```bash
NEW_TOKEN=$(curl -X POST http://localhost:3000/api/auth/refresh \
  -H "Authorization: Bearer $TOKEN" \
  | jq -r '.data.token')

echo "Novo Token: $NEW_TOKEN"
```

### **5. Logout**

```bash
curl -X POST http://localhost:3000/api/auth/logout \
  -H "Authorization: Bearer $TOKEN"
```

---

## 🧪 Testar com Postman/Insomnia

### **1. Criar Ambiente**

Variáveis:
- `base_url`: `http://localhost:3000`
- `token`: (será preenchido após login)

### **2. Login Request**

```
POST {{base_url}}/api/auth/login
Content-Type: application/json

{
  "email": "admin@areluna.pt",
  "password": "Admin@2025"
}

# Na aba Tests (Postman), adicionar:
pm.environment.set("token", pm.response.json().data.token);
```

### **3. Request Protegido**

```
GET {{base_url}}/api/auth/me
Authorization: Bearer {{token}}
```

---

## 💻 Uso no Frontend (JavaScript)

### **Login e Armazenar Token**

```javascript
// Login
async function login(email, password) {
  const response = await fetch('http://localhost:3000/api/auth/login', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json'
    },
    body: JSON.stringify({ email, password })
  });

  const data = await response.json();

  if (data.success) {
    // Armazenar token no localStorage
    localStorage.setItem('token', data.data.token);
    localStorage.setItem('user', JSON.stringify(data.data.user));
    return data.data;
  } else {
    throw new Error(data.error.message);
  }
}

// Usar
try {
  const result = await login('admin@areluna.pt', 'Admin@2025');
  console.log('Logged in:', result.user);
} catch (error) {
  console.error('Login failed:', error.message);
}
```

### **Fazer Request Autenticado**

```javascript
// Helper para requests autenticados
async function authFetch(url, options = {}) {
  const token = localStorage.getItem('token');

  if (!token) {
    throw new Error('Not authenticated');
  }

  const response = await fetch(url, {
    ...options,
    headers: {
      ...options.headers,
      'Authorization': `Bearer ${token}`
    }
  });

  // Se token expirou, redirecionar para login
  if (response.status === 401) {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    window.location.href = '/login';
    throw new Error('Token expired');
  }

  return response.json();
}

// Usar
const userData = await authFetch('http://localhost:3000/api/auth/me');
console.log('User data:', userData);

// Upload com autenticação
const formData = new FormData();
formData.append('file', fileInput.files[0]);

const result = await authFetch('http://localhost:3000/api/saft/import', {
  method: 'POST',
  body: formData
});
```

### **Logout**

```javascript
async function logout() {
  const token = localStorage.getItem('token');

  if (token) {
    try {
      await fetch('http://localhost:3000/api/auth/logout', {
        method: 'POST',
        headers: {
          'Authorization': `Bearer ${token}`
        }
      });
    } catch (error) {
      console.error('Logout error:', error);
    }
  }

  // Limpar armazenamento local
  localStorage.removeItem('token');
  localStorage.removeItem('user');
  window.location.href = '/login';
}
```

---

## 🔄 Fluxo Completo de Autenticação

```
1. Usuário → POST /api/auth/login (email, password)
2. Backend → Verifica credenciais (Supabase Auth ou Local)
3. Backend → Gera JWT local
4. Backend → Salva sessão no Prisma (user_sessions)
5. Backend → Retorna JWT + dados do usuário
6. Frontend → Armazena JWT (localStorage)
7. Frontend → Inclui "Authorization: Bearer <JWT>" em todos requests
8. Backend → authMiddleware verifica JWT
9. Backend → Busca usuário + permissões no Prisma
10. Backend → Adiciona req.user ao request
11. Backend → Executa lógica da rota
```

---

## 🏢 Gerenciar Permissões de Empresa

### **Dar Acesso de Usuário a Empresa**

```typescript
import getPrismaClient from './config/prisma.js';

const prisma = getPrismaClient();

// Adicionar usuário a empresa
await prisma.companyUser.create({
  data: {
    userId: 'user-uuid',
    companyId: 'company-uuid',
    role: 'MEMBER',
    canUpload: true,
    canExport: true,
    canDelete: false
  }
});
```

### **Listar Empresas de um Usuário**

```typescript
const user = await prisma.user.findUnique({
  where: { id: 'user-uuid' },
  include: {
    companyAccess: {
      include: {
        company: true
      }
    }
  }
});

console.log('Empresas:', user.companyAccess);
```

---

## 🔐 Roles e Permissões

### **Roles de Usuário** (tabela `users`)

- `ADMIN` - Acesso total ao sistema
- `MANAGER` - Gestor de empresa
- `ACCOUNTANT` - Contabilista
- `USER` - Utilizador básico
- `VIEWER` - Apenas visualização

### **Roles por Empresa** (tabela `company_users`)

- `OWNER` - Dono da empresa
- `ADMIN` - Administrador da empresa
- `MEMBER` - Membro da empresa
- `VIEWER` - Visualizador

### **Permissões por Empresa**

- `canUpload` - Pode fazer upload de arquivos SAF-T
- `canExport` - Pode exportar dados
- `canDelete` - Pode deletar arquivos

---

## 🛡️ Segurança

### **Implementado:**

1. ✅ JWT assinados localmente com HS256
2. ✅ Passwords com bcrypt (10 rounds)
3. ✅ Sessões no banco de dados (revogáveis)
4. ✅ Expiração de tokens configurável
5. ✅ Verificação de usuário ativo
6. ✅ Logs de auditoria (IP + user agent)
7. ✅ Validação de email e password
8. ✅ Integração com Supabase Auth (OAuth)

### **Recomendações Adicionais:**

- ⚠️ Use HTTPS em produção
- ⚠️ Configure CORS adequadamente
- ⚠️ Implemente rate limiting (já existe no código, comentado)
- ⚠️ Adicione 2FA para admin
- ⚠️ Monitore tentativas de login falhas
- ⚠️ Configure refresh tokens

---

## 📊 Estrutura de Dados

### **JWT Payload**

```json
{
  "userId": "uuid",
  "email": "user@example.com",
  "role": "ADMIN",
  "companies": [
    {
      "id": "company-uuid",
      "code": "INST",
      "role": "OWNER"
    }
  ],
  "iat": 1234567890,
  "exp": 1234654290
}
```

### **req.user (após authMiddleware)**

```typescript
{
  id: string;
  email: string;
  name: string | null;
  role: "ADMIN" | "MANAGER" | "ACCOUNTANT" | "USER" | "VIEWER";
  isActive: boolean;
  lastLogin: Date | null;
  companyAccess: [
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
}
```

---

## ✅ Checklist de Implementação

- [x] Auth service criado
- [x] Middlewares de autenticação criados
- [x] Rotas de autenticação criadas
- [x] Integração com Express
- [x] Integração com Prisma (sessões)
- [x] Supabase Auth configurado (opcional)
- [x] JWT local implementado
- [x] Documentação completa
- [ ] **Próximo**: Configurar JWT_SECRET no .env
- [ ] **Próximo**: Configurar Supabase (opcional)
- [ ] **Próximo**: Proteger rotas sensíveis
- [ ] **Próximo**: Criar página de login no frontend

---

## 🎯 Próximos Passos

### 1. **Configurar Credenciais** (2 min)

```bash
# Gerar JWT_SECRET
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"

# Adicionar ao .env
echo "JWT_SECRET=<seu-secret-gerado>" >> .env
echo "JWT_EXPIRES_IN=24h" >> .env
```

### 2. **Testar Autenticação** (5 min)

```bash
# Registrar usuário
curl -X POST http://localhost:3000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@test.com","password":"Test@123","name":"Teste"}'

# Login
TOKEN=$(curl -X POST http://localhost:3000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"teste@test.com","password":"Test@123"}' \
  | jq -r '.data.token')

# Verificar
curl http://localhost:3000/api/auth/me \
  -H "Authorization: Bearer $TOKEN"
```

### 3. **Proteger Rotas** (10 min)

Use os exemplos acima para adicionar middlewares às rotas existentes.

---

**🎉 Autenticação completa implementada e pronta para uso!**

Precisa de ajuda para:
1. Proteger rotas específicas?
2. Criar página de login no frontend?
3. Configurar Supabase Auth?
