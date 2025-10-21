# ⚡ Comandos de Setup - Backend LunaBotBank

Lista completa de comandos para configurar o backend do zero.

## 📋 Pré-requisitos

Certifique-se que tem instalado:
- ✅ Node.js 18+ (`node --version`)
- ✅ npm (`npm --version`)
- ✅ Git

## 🚀 Setup Completo (Copy & Paste)

### 1️⃣ Instalar Dependências

```bash
cd backend
npm install
```

**Tempo estimado:** 2-3 minutos

### 2️⃣ Configurar Variáveis de Ambiente

```bash
# Copiar template
cp .env.example .env

# Editar .env (use seu editor favorito)
nano .env
# ou
code .env
```

**Configuração mínima necessária:**
```env
DATABASE_URL="postgresql://postgres:SUA_PASSWORD@db.xxx.supabase.co:5432/postgres?schema=public"
PORT=4000
NODE_ENV=development
```

### 3️⃣ Gerar Cliente Prisma

```bash
npm run prisma:generate
```

**O que faz:**
- ✅ Gera tipos TypeScript do schema
- ✅ Cria o `@prisma/client`

**Output esperado:**
```
✔ Generated Prisma Client (6.2.0) to ./node_modules/@prisma/client
```

### 4️⃣ Criar e Aplicar Migrações

```bash
npm run prisma:migrate
```

**Quando perguntado, digite:**
```
✔ Enter a name for the new migration: › initial_setup
```

**O que faz:**
- ✅ Cria todas as 12 tabelas no Supabase
- ✅ Aplica índices e constraints
- ✅ Gera ficheiro `migration.sql`

**Tempo estimado:** 30 segundos

### 5️⃣ Popular Base de Dados (Seed)

```bash
npm run prisma:seed
```

**O que cria:**
- ✅ 3 utilizadores (admin, financeiro, operador)
- ✅ 3 contas bancárias (EUR, USD, GBP)
- ✅ 8 categorias
- ✅ 3 regras de classificação
- ✅ 4 contrapartes
- ✅ 6 transações de exemplo
- ✅ 1 webhook
- ✅ 3 logs de auditoria

**Tempo estimado:** 5-10 segundos

### 6️⃣ Iniciar Servidor

```bash
npm run start:dev
```

**Output esperado:**
```
[Nest] INFO [NestApplication] Nest application successfully started
[Nest] INFO [PrismaService] ✅ Prisma conectado à base de dados com sucesso
```

**Servidor rodando em:** http://localhost:4000

## ✅ Verificar Instalação

### Teste 1: Health Check Simples
```bash
curl http://localhost:4000/health
```
**Esperado:** `ok`

### Teste 2: Health Check da Base de Dados
```bash
curl http://localhost:4000/health/database
```
**Esperado:**
```json
{
  "status": "healthy",
  "database": "connected",
  "timestamp": "2024-10-21T..."
}
```

### Teste 3: Health Check Detalhado
```bash
curl http://localhost:4000/health/detailed
```
**Esperado:**
```json
{
  "status": "healthy",
  "checks": {
    "api": "ok",
    "database": "connected"
  },
  "stats": {
    "users": 3,
    "accounts": 3,
    "transactions": 6
  },
  "environment": "development",
  "timestamp": "2024-10-21T...",
  "version": "1.0.0"
}
```

### Teste 4: Prisma Studio (GUI)
```bash
npm run prisma:studio
```
**Abre em:** http://localhost:5555

Explore as tabelas visualmente!

## 🔄 Comandos de Desenvolvimento

### Reiniciar com Dados Limpos
```bash
# ⚠️ APAGA TODOS OS DADOS!
npx prisma migrate reset
```

### Ver Status das Migrações
```bash
npx prisma migrate status
```

### Atualizar Cliente Prisma
```bash
npm run prisma:generate
```

### Formatar Schema
```bash
npx prisma format
```

### Build para Produção
```bash
npm run build
```

### Executar Produção
```bash
npm run start:prod
```

## 🐛 Troubleshooting

### Problema: "Can't reach database server"

**Solução:**
```bash
# 1. Verificar DATABASE_URL no .env
cat .env | grep DATABASE_URL

# 2. Testar conexão diretamente
npx prisma db pull

# 3. Verificar se Supabase está online
# Acessar: https://supabase.com/dashboard
```

### Problema: "Port 4000 already in use"

**Solução:**
```bash
# Mac/Linux
lsof -ti:4000 | xargs kill -9

# Windows
netstat -ano | findstr :4000
taskkill /PID <PID> /F
```

### Problema: "Prisma Client not generated"

**Solução:**
```bash
npm run prisma:generate
```

### Problema: "Migration failed"

**Solução (Desenvolvimento):**
```bash
npx prisma migrate reset
npm run prisma:migrate
npm run prisma:seed
```

### Problema: Módulos não encontrados

**Solução:**
```bash
# Limpar e reinstalar
rm -rf node_modules package-lock.json
npm install
```

## 📊 Verificar Dados no Supabase

1. Aceda ao dashboard do Supabase: https://supabase.com/dashboard
2. Selecione seu projeto
3. Vá para **Table Editor**
4. Verifique as tabelas:
   - ✅ users (3 registos)
   - ✅ accounts (3 registos)
   - ✅ transactions (6 registos)
   - ✅ categories (8 registos)
   - etc.

## 🔑 Credenciais de Teste

Use estas credenciais após o seed:

| Email | Password | Role |
|-------|----------|------|
| admin@areluna.pt | Password123! | ADMIN |
| financeiro@areluna.pt | Password123! | FINANCEIRO |
| operador@areluna.pt | Password123! | OPERADOR |

## 📝 Próximos Passos

1. **Implementar Autenticação:**
   ```bash
   nest g module auth
   nest g service auth
   nest g controller auth
   ```

2. **Criar Módulo de Accounts:**
   ```bash
   nest g resource accounts
   ```

3. **Ver Exemplos de Código:**
   - [PRISMA_SERVICE_EXAMPLES.md](./docs/PRISMA_SERVICE_EXAMPLES.md)
   - [PRISMA_GUIDE.md](./docs/PRISMA_GUIDE.md)

4. **Ler Documentação:**
   - [DATABASE_SETUP.md](./docs/DATABASE_SETUP.md)
   - [MIGRATION_GUIDE.md](./docs/MIGRATION_GUIDE.md)

## 🎉 Setup Completo!

Se chegou aqui sem erros, o backend está **100% funcional**!

```bash
# Resumo do que tem:
✅ NestJS 11 configurado
✅ Prisma 6 integrado
✅ PostgreSQL via Supabase conectado
✅ 12 tabelas criadas
✅ Dados de exemplo populados
✅ Health checks funcionais
✅ PrismaService injetável globalmente

# Pronto para:
✅ Criar módulos e endpoints
✅ Integrar com frontend
✅ Implementar lógica de negócio
✅ Deploy em produção
```

---

**Tempo total de setup:** ~10 minutos  
**Última atualização:** Outubro 2024

