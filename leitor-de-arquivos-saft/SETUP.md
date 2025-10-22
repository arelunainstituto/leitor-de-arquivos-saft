# 🚀 Setup e Instalação - Leitor de Arquivos SAF-T

**Versão:** 1.0.0  
**Status:** ✅ Pronto para Produção

---

## 📋 Pré-requisitos

- **Node.js** >= 18.0.0
- **npm** ou **yarn**
- **TypeScript** 5.3+

---

## 🔧 Instalação

### 1. Instalar Dependências

```bash
npm install
```

Isso irá instalar todas as dependências necessárias:
- `express` - Framework web
- `jsonwebtoken` - Autenticação JWT
- `express-rate-limit` - Rate limiting
- `zod` - Validação de schemas
- `helmet` - Segurança HTTP
- `winston` - Logging
- `vitest` - Framework de testes
- E mais...

### 2. Configurar Variáveis de Ambiente

Criar arquivo `.env` na raiz do projeto:

```env
# Ambiente
NODE_ENV=production
PORT=3004

# JWT (OBRIGATÓRIO EM PRODUÇÃO)
JWT_SECRET=your-very-secure-secret-key-minimum-32-characters-long
JWT_EXPIRES_IN=24h

# Supabase (Opcional - apenas se usar persistência)
SUPABASE_URL=https://your-project.supabase.co
SUPABASE_SERVICE_ROLE_KEY=your-service-role-key
SUPABASE_ANON_KEY=your-anon-key

# Segurança
CORS_ORIGINS=https://your-frontend-domain.com,https://another-domain.com

# Upload de Arquivos
MAX_FILE_SIZE=52428800
UPLOAD_DIR=./uploads

# Logging
LOG_LEVEL=info

# Cron Jobs
ENABLE_CRON=true
CRON_TIMEZONE=Europe/Lisbon
```

#### ⚠️ IMPORTANTE: JWT_SECRET

**NUNCA use o secret padrão em produção!**

Gerar um secret seguro:
```bash
node -e "console.log(require('crypto').randomBytes(64).toString('hex'))"
```

### 3. Compilar TypeScript

```bash
npm run build
```

Isso irá compilar o TypeScript para JavaScript na pasta `dist/`.

---

## 🧪 Executar Testes

### Todos os Testes

```bash
npm test
```

### Com Coverage

```bash
npm run test:coverage
```

Isso irá gerar um relatório de cobertura em `coverage/index.html`.

### Testes em Watch Mode

```bash
npm run test:watch
```

---

## 🏃 Executar Aplicação

### Modo Desenvolvimento

```bash
npm run dev
```

Isso irá executar com hot-reload usando `tsx`.

### Modo Produção

```bash
npm start
```

A aplicação estará disponível em `http://localhost:3004`.

---

## 🔐 Gerar Token JWT (Para Testes)

Criar um script de teste `generate-token.js`:

```javascript
import jwt from 'jsonwebtoken';

const payload = {
  userId: 'user-123',
  email: 'admin@areluna.pt',
  role: 'admin',
  companies: ['INST', 'PAPA', 'NUVEN', 'PINK', 'PROST']
};

const token = jwt.sign(payload, 'your-jwt-secret', { expiresIn: '24h' });

console.log('Token JWT:');
console.log(token);
```

Executar:
```bash
node generate-token.js
```

---

## 📡 Testar Endpoints

### Health Check (Público)

```bash
curl http://localhost:3004/health
```

### Upload SAF-T (Protegido)

```bash
curl -X POST http://localhost:3004/api/saft/import \
  -H "Authorization: Bearer YOUR_JWT_TOKEN" \
  -F "file=@path/to/saft-file.xml" \
  -F "companyCode=INST" \
  -F "periodLabel=2024-01"
```

### Consultar Status de Job

```bash
curl http://localhost:3004/api/saft/import/JOB_ID \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

### Listar Jobs

```bash
curl http://localhost:3004/api/saft/jobs \
  -H "Authorization: Bearer YOUR_JWT_TOKEN"
```

---

## 📊 Estrutura de Pastas

```
leitor-de-arquivos-saft/
├── src/                    # Código fonte TypeScript
│   ├── config/            # Configurações
│   ├── middleware/        # Middlewares (auth, rate-limit, errors)
│   ├── parsers/          # Parsers SAF-T
│   ├── routes/           # Rotas da API
│   ├── services/         # Serviços (import, supabase, cron)
│   └── utils/            # Utilitários (logger, formatters)
├── validators/            # Validators com Zod
├── extractors/           # Extractors (VAT, Customer, Product)
├── tests/                # Testes unitários e integração
│   ├── fixtures/        # Arquivos de teste
│   └── unit/            # Testes unitários
├── public/               # Frontend estático
├── uploads/             # Arquivos enviados (temporário)
├── logs/                # Logs da aplicação
└── dist/                # Código compilado (gerado)
```

---

## 🔒 Segurança

### Rate Limiting

Configurado por padrão:
- **API Geral:** 100 requests / 15 minutos
- **Upload:** 10 uploads / hora
- **Autenticação:** 5 tentativas / 15 minutos

### Headers de Segurança

Helmet configurado com:
- Content Security Policy (CSP)
- HSTS
- X-Frame-Options
- X-Content-Type-Options

### Autenticação

Todas as rotas da API (exceto `/health`) requerem:
- Token JWT válido
- Permissões adequadas
- Acesso à empresa (quando aplicável)

---

## 🐛 Troubleshooting

### Erro: "JWT secret not configured"

**Solução:** Definir `JWT_SECRET` no `.env`.

### Erro: "Port already in use"

**Solução:** Mudar `PORT` no `.env` ou matar o processo:
```bash
lsof -ti:3004 | xargs kill -9
```

### Erro: "Cannot find module"

**Solução:** 
```bash
rm -rf node_modules package-lock.json
npm install
```

### Erro de Testes

**Solução:** Verificar que fixtures existem:
```bash
ls tests/fixtures/
```

### Rate Limit Atingido

**Solução:** Aguardar 15 minutos ou ajustar limites em `src/middleware/rate-limit.ts`.

---

## 📚 Documentação Adicional

- [IMPLEMENTACAO_COMPLETA.md](./IMPLEMENTACAO_COMPLETA.md) - Detalhes da implementação
- [ANALISE_PROJETO.md](./reports/ANALISE_PROJETO.md) - Análise técnica completa
- [RESUMO_EXECUTIVO.md](./reports/RESUMO_EXECUTIVO.md) - Resumo para stakeholders

---

## 🧪 Exemplos de Uso

### 1. Criar Usuário Admin (Mock)

```typescript
// Em ambiente de desenvolvimento
const payload = {
  userId: 'admin-001',
  email: 'admin@areluna.pt',
  role: 'admin',
  companies: ['INST', 'PAPA', 'NUVEN', 'PINK', 'PROST']
};
```

### 2. Upload de Arquivo SAF-T

```javascript
const formData = new FormData();
formData.append('file', fileInput.files[0]);
formData.append('companyCode', 'INST');
formData.append('periodLabel', '2024-01');

const response = await fetch('/api/saft/import', {
  method: 'POST',
  headers: {
    'Authorization': `Bearer ${token}`
  },
  body: formData
});

const result = await response.json();
console.log('Job ID:', result.data.jobId);
```

### 3. Polling de Status

```javascript
async function checkJobStatus(jobId) {
  const response = await fetch(`/api/saft/import/${jobId}`, {
    headers: {
      'Authorization': `Bearer ${token}`
    }
  });
  
  const result = await response.json();
  
  if (result.data.status === 'completed') {
    console.log('Import completed!', result.data.stats);
  } else if (result.data.status === 'failed') {
    console.error('Import failed:', result.data.error_message);
  } else {
    // Still processing, check again
    setTimeout(() => checkJobStatus(jobId), 2000);
  }
}
```

---

## 🔄 CI/CD (Recomendado)

### GitHub Actions Exemplo

```yaml
name: CI/CD

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    
    steps:
    - uses: actions/checkout@v3
    
    - name: Setup Node.js
      uses: actions/setup-node@v3
      with:
        node-version: '18'
        
    - name: Install dependencies
      run: npm ci
      
    - name: Run tests
      run: npm run test:coverage
      
    - name: Type check
      run: npm run type-check
      
    - name: Lint
      run: npm run lint
      
    - name: Build
      run: npm run build
```

---

## 📞 Suporte

Para questões ou problemas:
1. Verificar documentação
2. Verificar logs em `logs/`
3. Executar testes: `npm test`
4. Verificar issues no repositório

---

## ✅ Checklist de Deploy

Antes de fazer deploy em produção:

- [ ] Definir `JWT_SECRET` seguro
- [ ] Configurar `CORS_ORIGINS` corretos
- [ ] Configurar Supabase (se usar)
- [ ] Executar todos os testes: `npm test`
- [ ] Verificar coverage >80%: `npm run test:coverage`
- [ ] Build bem-sucedido: `npm run build`
- [ ] Verificar variáveis de ambiente
- [ ] Configurar SSL/HTTPS
- [ ] Configurar backup de uploads/
- [ ] Configurar log rotation
- [ ] Configurar monitoramento
- [ ] Testar em staging primeiro

---

**Setup completo! Projeto pronto para uso. 🚀**

*Última atualização: 20/10/2025*

