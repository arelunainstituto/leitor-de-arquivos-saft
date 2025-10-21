# 🔐 Variáveis de Ambiente - Backend

Crie um ficheiro `.env` na raiz do diretório `backend/` com as seguintes variáveis:

```env
# ==========================================
# BACKEND - LunaBotBank (LBB)
# ==========================================

# Servidor
PORT=4000
NODE_ENV=development

# ==========================================
# BASE DE DADOS (PostgreSQL via Supabase)
# ==========================================
# Formato: postgresql://USER:PASSWORD@HOST:PORT/DATABASE?schema=public
# Exemplo Supabase: postgresql://postgres:[YOUR-PASSWORD]@db.[YOUR-PROJECT-REF].supabase.co:5432/postgres
DATABASE_URL=postgresql://postgres:password@localhost:5432/lunabotbank?schema=public

# ==========================================
# AUTENTICAÇÃO
# ==========================================
# Gerar com: openssl rand -base64 32
JWT_SECRET=your-super-secret-jwt-key-change-this-in-production
JWT_EXPIRES_IN=1d
JWT_REFRESH_EXPIRES_IN=7d

# ==========================================
# REVOLUT BUSINESS API
# ==========================================
# Obter em: https://developer.revolut.com/portal/
REVOLUT_API_BASE=https://sandbox-b2b.revolut.com/api/1.0
REVOLUT_CLIENT_ID=your-revolut-client-id
REVOLUT_CLIENT_SECRET=your-revolut-client-secret
REVOLUT_REDIRECT_URI=http://localhost:4000/auth/revolut/callback
REVOLUT_WEBHOOK_SECRET=your-webhook-secret

# ==========================================
# ENCRIPTAÇÃO
# ==========================================
# Para encriptar tokens Revolut na base de dados
# Gerar com: openssl rand -hex 32
ENCRYPTION_KEY=your-encryption-key-32-bytes-hex

# ==========================================
# SUPABASE (Opcional)
# ==========================================
# Se usar Supabase Auth
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_ANON_KEY=your-anon-key
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key

# ==========================================
# INTEGRAÇÕES EXTERNAS
# ==========================================
# OpenAI para classificação automática com IA
OPENAI_API_KEY=sk-your-openai-api-key
OPENAI_MODEL=gpt-4o-mini

# ==========================================
# NOTIFICAÇÕES
# ==========================================
# E-mail (exemplo com SendGrid)
SENDGRID_API_KEY=your-sendgrid-api-key
EMAIL_FROM=noreply@areluna.pt
EMAIL_FROM_NAME=LunaBotBank

# Slack
SLACK_WEBHOOK_URL=https://hooks.slack.com/services/YOUR/WEBHOOK/URL

# ==========================================
# LOGGING & MONITORING
# ==========================================
LOG_LEVEL=debug
SENTRY_DSN=your-sentry-dsn

# ==========================================
# CORS
# ==========================================
CORS_ORIGIN=http://localhost:3000

# ==========================================
# RATE LIMITING
# ==========================================
RATE_LIMIT_WINDOW_MS=900000
RATE_LIMIT_MAX_REQUESTS=100
```

## 🔑 Gerar Chaves Seguras

### JWT Secret
```bash
openssl rand -base64 32
```

### Encryption Key (32 bytes hex)
```bash
openssl rand -hex 32
```

## 📝 Notas Importantes

1. **NUNCA** faça commit do ficheiro `.env` no Git
2. Use valores diferentes em desenvolvimento e produção
3. Guarde as chaves de produção num gestor de passwords seguro
4. Para produção, use variáveis de ambiente do sistema em vez de ficheiros `.env`

