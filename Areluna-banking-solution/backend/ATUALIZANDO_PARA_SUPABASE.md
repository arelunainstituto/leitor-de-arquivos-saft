# 🔄 Atualizando TODOS os Services para Supabase

## Arquivos que precisam ser atualizados:

1. ✅ src/app.controller.ts (já feito)
2. ✅ src/app.module.ts (já feito)
3. ⏳ src/auth/auth.service.ts
4. ⏳ src/auth/jwt/jwt.strategy.ts
5. ⏳ src/auth/revolut/revolut-auth.controller.ts
6. ⏳ src/auth/revolut/revolut-auth.service.ts
7. ⏳ src/api/accounts/accounts.controller.ts
8. ⏳ src/api/transactions/transactions.controller.ts

## Mudanças Necessárias:

### Antes (Prisma):
```typescript
import { PrismaService } from '../prisma/prisma.service';

constructor(private readonly prisma: PrismaService) {}

// Buscar usuário
const user = await this.prisma.user.findUnique({
  where: { email }
});

// Criar usuário
const newUser = await this.prisma.user.create({
  data: { email, password_hash }
});
```

### Depois (Supabase):
```typescript
import { SupabaseService } from '../supabase/supabase.service';

constructor(private readonly supabase: SupabaseService) {}

// Buscar usuário
const { data: user } = await this.supabase.users
  .select('*')
  .eq('email', email)
  .single();

// Criar usuário
const { data: newUser } = await this.supabase.users
  .insert({ email, password_hash })
  .select()
  .single();
```

## Status:

Compilando... Aguarde! 🔄

