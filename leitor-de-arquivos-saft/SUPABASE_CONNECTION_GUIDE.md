# 🔗 Guia de Conexão Supabase

## ✅ Status Atual

O arquivo `.env` foi criado com as credenciais do projeto Supabase:
- **Projeto:** arelunainstituto's Project
- **ID:** gzsvjflfepeejttxldjk
- **Região:** EU West (Paris)
- **Status:** ✅ Active & Healthy

---

## ⚠️ AÇÃO NECESSÁRIA: Adicionar Senha do Banco de Dados

### **Passo 1: Obter a Senha**

Acesse o Supabase Dashboard:
```
https://supabase.com/dashboard/project/gzsvjflfepeejttxldjk/settings/database
```

**Opções:**
1. **Se você tem a senha:** Use-a no Passo 2
2. **Se não tem a senha:** Clique em "Reset Database Password" no dashboard

### **Passo 2: Atualizar o `.env`**

Abra o arquivo `.env` e substitua `[YOUR-PASSWORD]` pela senha real:

```bash
# Antes:
DATABASE_URL="postgresql://postgres:[YOUR-PASSWORD]@db.gzsvjflfepeejttxldjk.supabase.co:5432/postgres"

# Depois:
DATABASE_URL="postgresql://postgres:SUA_SENHA_AQUI@db.gzsvjflfepeejttxldjk.supabase.co:5432/postgres"
```

**Substitua em 2 lugares:**
- `DATABASE_URL` (linha 5)
- `DIRECT_URL` (linha 8)

### **Passo 3: Executar as Migrações**

Após adicionar a senha, execute:

```bash
# Gerar o Prisma Client
npm run db:generate

# Aplicar as migrações
npm run db:migrate:dev

# Popular o banco com dados iniciais
npm run db:seed
```

### **Passo 4: Reiniciar o Servidor**

```bash
# Parar o servidor atual (Ctrl+C ou)
lsof -ti:3000 | xargs kill -9

# Iniciar novamente
npm run dev
```

---

## 📋 Informações de Conexão

### **Database Connection:**
```
Host: db.gzsvjflfepeejttxldjk.supabase.co
Port: 5432
Database: postgres
User: postgres
Password: [Você precisa adicionar]
```

### **Supabase API:**
```
URL: https://gzsvjflfepeejttxldjk.supabase.co
Anon Key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9... (já configurado)
```

---

## 🗄️ Schema do Banco de Dados

O projeto já tem um schema Prisma completo em `prisma/schema.prisma` com:

### **Módulos:**
1. **Authentication** - Usuários, sessões, roles
2. **Company** - Empresas, usuários por empresa
3. **SAF-T** - Arquivos, clientes, produtos, faturas
4. **Banking** - Contas bancárias, transações
5. **System** - Logs de auditoria, configurações

### **Tabelas Principais:**
- `users` - Usuários do sistema
- `companies` - Empresas do Grupo AreLuna
- `saft_files` - Arquivos SAF-T processados
- `customers` - Clientes extraídos do SAF-T
- `products` - Produtos extraídos do SAF-T
- `invoices` - Faturas extraídas do SAF-T
- `invoice_lines` - Linhas de fatura
- `bank_accounts` - Contas bancárias
- `transactions` - Transações bancárias
- `audit_logs` - Logs de auditoria

---

## 🌱 Dados Iniciais (Seed)

Após executar `npm run db:seed`, você terá:

### **Empresas:**
- Instituto AreLuna (NIF: 516562240)
- Pinklegion (NIF: 123456789)
- ProStoral (NIF: 987654321)

### **Usuários:**
```
Admin:
  Email: admin@areluna.pt
  Senha: Admin@2025
  Role: ADMIN

Manager:
  Email: manager@areluna.pt
  Senha: Manager@2025
  Role: MANAGER

Contador:
  Email: contabilidade@areluna.pt
  Senha: Conta@2025
  Role: ACCOUNTANT
```

### **Conta Bancária:**
- IBAN: PT500000000000000000000
- Saldo: 150,000.00 €

---

## 🧪 Testar a Conexão

### **1. Verificar se o Prisma conecta:**
```bash
npx prisma studio
```

Deve abrir o Prisma Studio em `http://localhost:5555`

### **2. Testar query:**
```bash
npx prisma db execute --stdin <<< "SELECT current_database(), version();"
```

### **3. Verificar no servidor:**

Reinicie o servidor e verifique os logs:
```bash
npm run dev
```

Se a conexão funcionar, você verá:
```
✅ Prisma conectado ao PostgreSQL (Supabase)
```

Se não funcionar, verá:
```
⚠️ DATABASE_URL não configurado - autenticação e persistência desabilitadas
```

---

## 🔐 Service Role Key (Opcional)

Se você precisar do Service Role Key (para operações administrativas):

1. Acesse: https://supabase.com/dashboard/project/gzsvjflfepeejttxldjk/settings/api
2. Copie a "service_role" key (secret)
3. Adicione no `.env`:
   ```
   SUPABASE_SERVICE_ROLE_KEY=eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
   ```

---

## 🚀 Próximos Passos

Após conectar o banco de dados:

1. ✅ **Migrations:** Criar tabelas
2. ✅ **Seed:** Popular dados iniciais
3. ✅ **Authentication:** Login funcional
4. ✅ **Persistence:** Dados salvos no banco
5. ✅ **Data Explorer:** Implementar (seguir guia anterior)

---

## 📞 Troubleshooting

### **Erro: "password authentication failed"**
- Verifique se a senha está correta
- Tente resetar a senha no dashboard

### **Erro: "ENOTFOUND" ou "connection refused"**
- Verifique se o projeto está ativo
- Verifique a URL de conexão

### **Erro: "Prisma Client validation failed"**
- Execute: `npm run db:generate`
- Reinicie o servidor

---

## 📊 Status das Features

```
✅ Projeto Supabase identificado
✅ Credenciais configuradas no .env
✅ Schema Prisma pronto
✅ Migrations prontas
✅ Seed script pronto
⏳ Senha do banco (VOCÊ PRECISA ADICIONAR)
⏳ Migrations executadas
⏳ Banco populado
⏳ Servidor conectado
```

---

**⚠️ IMPORTANTE:**

Após adicionar a senha no `.env`:
1. Execute as migrations: `npm run db:migrate:dev`
2. Popule o banco: `npm run db:seed`
3. Reinicie o servidor: `npm run dev`

O sistema mudará de "modo desenvolvimento" (sem persistência) para "modo produção" (com banco de dados)!

---

*Criado automaticamente*
*Projeto: arelunainstituto's Project (gzsvjflfepeejttxldjk)*
*Região: EU West 3 (Paris)*

