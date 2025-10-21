# 🔧 Template de Variáveis de Ambiente

Copie este conteúdo para criar seu ficheiro `.env`:

```env
# ==========================================
# SERVIDOR
# ==========================================
PORT=4000
NODE_ENV=development

# ==========================================
# BASE DE DADOS (PostgreSQL via Supabase)
# ==========================================
DATABASE_URL=postgresql://postgres:SUA_PASSWORD@db.xxx.supabase.co:5432/postgres?schema=public

# ==========================================
# ENCRIPTAÇÃO (OBRIGATÓRIO!)
# ==========================================
# Gerar com: openssl rand -hex 32
ENCRYPTION_KEY=your-64-char-hex-key-here

# ==========================================
# REVOLUT BUSINESS API - OAuth2
# ==========================================
REVOLUT_CLIENT_ID=seu-client-id
REVOLUT_CLIENT_SECRET=seu-client-secret
REVOLUT_REDIRECT_URI=http://localhost:4000/auth/revolut/callback

# Sandbox (desenvolvimento)
REVOLUT_API_BASE=https://sandbox-b2b.revolut.com/api/1.0
REVOLUT_AUTH_URL=https://sandbox-business.revolut.com

# Produção (descomentar quando pronto)
# REVOLUT_API_BASE=https://b2b.revolut.com/api/1.0
# REVOLUT_AUTH_URL=https://business.revolut.com

# ==========================================
# JWT (OBRIGATÓRIO!)
# ==========================================
# Gerar com: openssl rand -base64 32
JWT_SECRET=your-jwt-secret-here
JWT_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=7d

# ==========================================
# CORS
# ==========================================
CORS_ORIGIN=http://localhost:3000
```

## 🔑 Como Gerar Chaves

### ENCRYPTION_KEY
```bash
openssl rand -hex 32
```

### JWT_SECRET
```bash
openssl rand -base64 32
```

## ⚠️ IMPORTANTE

1. **NUNCA** faça commit do ficheiro `.env`
2. Use valores diferentes em desenvolvimento e produção
3. ENCRYPTION_KEY deve ter **exatamente 64 caracteres hexadecimais**

## 📝 Passos

1. Crie ficheiro `.env` na raiz de `backend/`
2. Copie o template acima
3. Substitua os valores pelos reais
4. Execute `npm run start:dev`

