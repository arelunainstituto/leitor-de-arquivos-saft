# 🔄 Guia de Migrações - Prisma

Este guia explica como criar, aplicar e gerir migrações de base de dados usando Prisma.

## 📚 O Que São Migrações?

Migrações são ficheiros que contêm instruções SQL para modificar o schema da base de dados. O Prisma gera automaticamente estas migrações com base no ficheiro `schema.prisma`.

## 🚀 Workflow de Migrações

### 1️⃣ Desenvolvimento Local

#### Criar a Primeira Migração

```bash
# 1. Certifique-se que o .env está configurado com DATABASE_URL
# 2. Execute a migração inicial
npm run prisma:migrate

# Quando solicitado, dê um nome descritivo:
✔ Enter a name for the new migration: › initial_setup
```

Isto irá:
- ✅ Criar a pasta `prisma/migrations/`
- ✅ Gerar SQL com base no schema
- ✅ Aplicar as mudanças à base de dados
- ✅ Criar o ficheiro `migration_lock.toml`

#### Verificar o Que Foi Criado

```
prisma/migrations/
└── 20241021123456_initial_setup/
    └── migration.sql          # SQL gerado automaticamente
```

### 2️⃣ Modificar o Schema

Quando precisa de adicionar ou alterar tabelas:

**Exemplo:** Adicionar campo `phone` ao modelo `User`

```prisma
model User {
  id            String     @id @default(cuid())
  email         String     @unique
  passwordHash  String
  phone         String?    // 👈 Novo campo
  // ... resto dos campos
}
```

#### Criar Nova Migração

```bash
npm run prisma:migrate

# Nome da migração:
✔ Enter a name for the new migration: › add_phone_to_users
```

### 3️⃣ Visualizar SQL Antes de Aplicar (Dry Run)

```bash
# Ver o SQL que seria gerado sem aplicar
npx prisma migrate dev --create-only

# Revise o ficheiro migration.sql gerado
# Se estiver OK, aplique:
npm run prisma:migrate
```

### 4️⃣ Aplicar Migrações Existentes

Se outro developer criou migrações:

```bash
# Pull do Git
git pull

# Aplicar migrações pendentes
npm run prisma:migrate
```

## 🌱 Popular Base de Dados (Seed)

Após criar/aplicar migrações:

```bash
npm run prisma:seed
```

O seed está definido em `prisma/seed.ts` e cria dados de exemplo.

## 🔄 Resetar Base de Dados

**⚠️ CUIDADO: Apaga todos os dados!**

```bash
# Apaga tudo, reaplicar migrações e executar seed
npx prisma migrate reset

# Confirme com 'y'
```

Útil para:
- Desenvolvimento local quando precisa de recomeçar
- Resolver problemas com migrações

## 📊 Status das Migrações

```bash
# Ver quais migrações foram aplicadas
npx prisma migrate status
```

Output:
```
Database schema is up to date!

✓ 3 migrations applied:
  20241021123456_initial_setup
  20241021134523_add_phone_to_users
  20241021145632_add_notifications_table
```

## 🏭 Deploy em Produção

### Aplicar Migrações em Produção

**NUNCA use `prisma migrate dev` em produção!**

```bash
# Comando correto para produção:
npm run prisma:migrate:deploy
```

Diferenças:
- ❌ `migrate dev` - Pode perder dados, criar migrations
- ✅ `migrate deploy` - Apenas aplica migrations existentes

### Pipeline CI/CD

**.github/workflows/deploy.yml** (exemplo):
```yaml
- name: Run Database Migrations
  run: |
    npm install
    npm run prisma:migrate:deploy
  env:
    DATABASE_URL: ${{ secrets.DATABASE_URL }}
```

## 🛠️ Comandos Úteis

### Gerar Cliente Prisma

Sempre que alterar o schema:

```bash
npm run prisma:generate
```

Isto atualiza os tipos TypeScript.

### Abrir Prisma Studio

Interface visual para dados:

```bash
npm run prisma:studio
```

Abre em: http://localhost:5555

### Formatar Schema

```bash
npx prisma format
```

### Validar Schema

```bash
npx prisma validate
```

### Ver Schema Atual da BD

```bash
npx prisma db pull
```

Útil para sincronizar schema.prisma com BD existente.

## ⚠️ Problemas Comuns

### "Migration failed"

**Causa:** Conflito com dados existentes

**Solução:**
```bash
# Desenvolvimento: Reset tudo
npx prisma migrate reset

# Produção: Criar migração customizada
npx prisma migrate dev --create-only
# Editar manualmente migration.sql
npx prisma migrate dev
```

### "Out of sync"

**Causa:** Schema e BD não correspondem

**Solução:**
```bash
# Ver status
npx prisma migrate status

# Resolver diferenças
npx prisma migrate resolve --applied "20241021123456_migration_name"
```

### "Cannot create migration"

**Causa:** Mudanças que causariam perda de dados

**Exemplo:** Remover coluna NOT NULL sem default

**Solução:**
1. Criar migração customizada
2. Adicionar lógica de transformação de dados
3. Aplicar em etapas

## 📝 Boas Práticas

### ✅ DO (Faça)

1. **Nomes Descritivos**
   ```bash
   ✓ add_user_phone_field
   ✓ create_notifications_table
   ✓ add_index_to_transactions
   ```

2. **Commits Atômicos**
   - 1 migração = 1 commit
   - Incluir ficheiros de migração no Git

3. **Testar Antes de Merge**
   ```bash
   # Reset + Migrate + Seed
   npx prisma migrate reset
   npm run start:dev
   ```

4. **Documentar Mudanças Complexas**
   ```sql
   -- Migration: add_user_roles
   -- Description: Adds role-based access control
   -- Breaking: Yes - requires data migration
   ```

5. **Backup Antes de Deploy**
   - Sempre fazer backup da BD de produção

### ❌ DON'T (Não Faça)

1. **Editar Migrações Aplicadas**
   - Nunca altere ficheiros em `migrations/` já aplicados

2. **Usar `migrate dev` em Produção**
   - Sempre use `migrate deploy`

3. **Commitar `.env`**
   - Nunca faça commit de credenciais

4. **Ignorar Avisos**
   - Prisma avisa sobre mudanças destrutivas - leia!

5. **Pular Testes**
   - Sempre teste migrações localmente primeiro

## 🎯 Workflow Completo (Exemplo)

### Adicionar Tabela de Notificações

**1. Modificar schema.prisma:**
```prisma
model Notification {
  id        String   @id @default(cuid())
  userId    String   @map("user_id")
  title     String
  message   String
  read      Boolean  @default(false)
  createdAt DateTime @default(now()) @map("created_at")

  user      User     @relation(fields: [userId], references: [id])

  @@map("notifications")
  @@index([userId])
}

model User {
  // ... campos existentes
  notifications Notification[]
}
```

**2. Criar migração:**
```bash
npm run prisma:migrate
# Nome: add_notifications_table
```

**3. Atualizar seed (opcional):**
```typescript
// prisma/seed.ts
await prisma.notification.create({
  data: {
    userId: adminUser.id,
    title: 'Bem-vindo!',
    message: 'Sua conta foi criada com sucesso.',
  },
});
```

**4. Testar:**
```bash
npx prisma migrate reset  # Reset + Apply + Seed
npm run start:dev         # Testar aplicação
npm run prisma:studio     # Verificar dados
```

**5. Commit:**
```bash
git add prisma/schema.prisma
git add prisma/migrations/
git commit -m "feat: add notifications table"
```

## 🔐 Migrações com Dados Sensíveis

### Exemplo: Adicionar Encriptação a Campo Existente

**Problema:** Campo `apiKey` está em plain text, precisa encriptar.

**Solução Multi-Step:**

**Step 1:** Adicionar nova coluna encriptada
```prisma
model Integration {
  apiKey          String?  // Manter temporariamente
  apiKeyEncrypted String?  @map("api_key_encrypted") // Nova
}
```

**Step 2:** Migração de dados (script separado)
```typescript
// scripts/encrypt-api-keys.ts
const integrations = await prisma.integration.findMany();

for (const integration of integrations) {
  if (integration.apiKey) {
    const encrypted = encrypt(integration.apiKey);
    await prisma.integration.update({
      where: { id: integration.id },
      data: { apiKeyEncrypted: encrypted },
    });
  }
}
```

**Step 3:** Remover coluna antiga
```prisma
model Integration {
  apiKeyEncrypted String  @map("api_key_encrypted")
}
```

## 📚 Recursos

- [Prisma Migrate Docs](https://www.prisma.io/docs/concepts/components/prisma-migrate)
- [Prisma Best Practices](https://www.prisma.io/docs/guides/performance-and-optimization)
- [Schema Reference](https://www.prisma.io/docs/reference/api-reference/prisma-schema-reference)

## 🆘 Suporte

Se tiver problemas:

1. Verificar logs: `npx prisma migrate status`
2. Consultar: [DATABASE_SETUP.md](./DATABASE_SETUP.md)
3. Reset em desenvolvimento: `npx prisma migrate reset`
4. Criar issue no repositório

---

**Última atualização:** Outubro 2024  
**Versão Prisma:** 6.2.0

