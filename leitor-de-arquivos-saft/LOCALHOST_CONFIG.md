# 🌐 Configuração de Localhost - Módulo SAF-T

## 📍 Porta Alternativa
O módulo SAF-T está configurado para executar na **porta 3003** (evitando conflito com 3001).

### 🔗 URLs Padrão
- **Servidor Principal**: `http://localhost:3003`
- **Health Check**: `http://localhost:3003/health`
- **Upload SAF-T**: `http://localhost:3003/api/saft/upload`
- **Relatórios VAT**: `http://localhost:3003/api/vat/consolidated/2024`

## ⚙️ Configuração
A porta está definida em múltiplos locais para garantir consistência:

1. **`src/config/environment.ts`** - Porta padrão: 3003
2. **`src/index.ts`** - Porta hardcoded: 3003
3. **`.env.example`** - Documentação da porta alternativa

## 🚀 Como Iniciar
```bash
cd leitor-de-arquivos-saft
npm run dev
```

O servidor estará disponível em: **http://localhost:3003**

## 📋 Endpoints Disponíveis

### SAF-T Import
- `POST /api/saft/upload` - Upload de arquivo SAF-T
- `GET /api/saft/status/:importId` - Status do import

### VAT Reports
- `GET /api/vat/returns/:companyCode/:periodLabel` - Declaração VAT
- `GET /api/vat/summary/:companyCode/:year` - Resumo anual
- `GET /api/vat/consolidated/:year` - Posição consolidada
- `POST /api/vat/recompute/:companyCode/:periodLabel` - Recalcular VAT

### Sistema
- `GET /health` - Health check do sistema

## 🔧 Troubleshooting
Se a porta 3001 estiver ocupada:
1. Identifique o processo: `lsof -i :3001`
2. Termine o processo: `kill -9 <PID>`
3. Reinicie o servidor: `npm run dev`

## 📝 Notas
- A porta **NÃO** deve ser alterada para manter consistência
- Outros módulos do ERP usam portas diferentes (3000, 3002, etc.)
- Esta configuração garante que o módulo SAF-T tenha sempre o mesmo endereço