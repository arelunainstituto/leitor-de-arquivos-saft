# ⚡ Quick Start - LunaBotBank Backend

Guia rápido para colocar o backend em funcionamento em **menos de 10 minutos**.

## 📋 Pré-requisitos

- [x] Node.js 18+ instalado
- [x] npm instalado
- [x] Conta no Supabase (gratuita)

## 🚀 Instalação em 5 Passos

### 1️⃣ Instalar Dependências (1 min)

```bash
cd backend
npm install
```

### 2️⃣ Configurar Supabase (3 min)

1. Aceda a [supabase.com](https://supabase.com) e faça login
2. Clique em **"New Project"**
3. Configure:
   - Name: `LunaBotBank`
   - Database Password: `[escolha uma password forte]`
   - Region: `Europe West`
4. Aguarde 2-3 minutos enquanto cria o projeto

### 3️⃣ Obter Connection String (1 min)

1. No dashboard do Supabase:
   - Vá para **Settings** → **Database**
   - Copie a **Connection string** (URI)
   - Substitua `[YOUR-PASSWORD]` pela password escolhida

Exemplo:
```
postgresql://postgres:SuaPassword123@db.abcdefg.supabase.co:5432/postgres
```

### 4️⃣ Criar Ficheiro .env (1 min)

Crie um ficheiro `.env` na raiz de `backend/`:

```env
DATABASE_URL=postgresql://postgres:SuaPassword123@db.abcdefg.supabase.co:5432/postgres?schema=public
PORT=4000
NODE_ENV=development
JWT_SECRET=minha-chave-super-secreta-jwt
ENCRYPTION_KEY=0123456789abcdef0123456789abcdef0123456789abcdef0123456789abcdef
```

**💡 Dica:** Gere chaves seguras:
```bash
# JWT Secret
openssl rand -base64 32

# Encryption Key
openssl rand -hex 32
```

### 5️⃣ Configurar Base de Dados (2 min)

```bash
# Executar migrações (cria todas as tabelas)
npm run prisma:migrate

# Quando solicitado, dê um nome:
# ✔ Enter a name for the new migration: › initial_setup

# Popular com dados de exemplo
npm run prisma:seed
```

## ✅ Verificar Instalação

### Iniciar Backend

```bash
npm run start:dev
```

Deverá ver:
```
[Nest] INFO [NestApplication] Nest application successfully started
```

### Testar Endpoint

Abra o browser em: **http://localhost:4000/health**

Deverá retornar: `ok`

### Explorar Base de Dados

```bash
npm run prisma:studio
```

Abre em: **http://localhost:5555**

## 👤 Utilizadores de Teste

Após o seed, pode usar estas credenciais:

| Email | Password | Role |
|-------|----------|------|
| admin@areluna.pt | Password123! | ADMIN |
| financeiro@areluna.pt | Password123! | FINANCEIRO |
| operador@areluna.pt | Password123! | OPERADOR |

## 📊 Dados de Exemplo

O seed cria:
- ✅ 3 utilizadores
- ✅ 3 contas bancárias (EUR, USD, GBP)
- ✅ 8 categorias
- ✅ 3 regras de classificação
- ✅ 4 contrapartes
- ✅ 6 transações
- ✅ 1 webhook
- ✅ 3 logs de auditoria

## 🔍 Comandos Úteis

```bash
# Ver logs em tempo real
npm run start:dev

# Resetar base de dados (CUIDADO!)
npx prisma migrate reset

# Abrir GUI da base de dados
npm run prisma:studio

# Ver estrutura do schema
npx prisma format
```

## 📚 Próximos Passos

1. **Explorar Documentação:**
   - [DATABASE_SETUP.md](./docs/DATABASE_SETUP.md) - Setup completo
   - [PRISMA_GUIDE.md](./docs/PRISMA_GUIDE.md) - Como usar Prisma
   - [DATABASE_DIAGRAM.md](./docs/DATABASE_DIAGRAM.md) - Diagrama da BD

2. **Implementar Autenticação:**
   - Criar módulo Auth
   - Endpoints de login/register
   - Guards JWT

3. **Integrar Revolut:**
   - OAuth2 flow
   - Proxy para API
   - Webhooks

## 🆘 Problemas Comuns

### Erro: "Can't reach database server"
- ✅ Verifique se `DATABASE_URL` está correta
- ✅ Confirme que copiou a password corretamente
- ✅ Tente ping ao servidor Supabase

### Erro: "Port 4000 already in use"
```bash
# Encontrar processo
lsof -ti:4000

# Matar processo
kill -9 $(lsof -ti:4000)
```

### Erro: "Prisma Client not generated"
```bash
npm run prisma:generate
```

### Erro durante seed
```bash
# Limpar tudo e recomeçar
npx prisma migrate reset
npm run prisma:migrate
npm run prisma:seed
```

## 🎉 Pronto!

O backend está a funcionar! 

Agora pode:
1. ✅ Explorar os dados no Prisma Studio
2. ✅ Testar endpoints (próximo passo: implementar)
3. ✅ Integrar com o frontend

---

**Tempo total:** ~10 minutos  
**Dificuldade:** ⭐⭐☆☆☆ Fácil

Para mais informações, consulte [README.md](./README.md)

