# 🚀 Início Rápido - Leitor SAF-T

**Projeto:** Leitor de Arquivos SAF-T  
**Status:** ✅ Simplificado e Pronto para Usar

---

## ⚡ Comandos Rápidos

### Iniciar Servidor em Porta Livre
```bash
./start-free-port.sh
```

### Iniciar em Porta Específica
```bash
PORT=3000 npm run dev
```

### Parar Servidor
```bash
# Encontrar e matar processo
lsof -ti:3000 | xargs kill -9
```

---

## 🌐 Acessar Aplicação

Depois de iniciar o servidor, abra no navegador:

```
http://localhost:3000
```

Ou a porta que foi atribuída automaticamente.

---

## 📤 Upload de Arquivo SAF-T

### Na Interface Web:

1. **Empresa:** Selecione (INST, PAPA, NUVEN, PINK, PROST)
2. **Período:** Digite no formato `YYYY-MM` (ex: `2025-07`)
3. **Arquivo:** Arraste o XML/ZIP ou clique para selecionar
4. **Processar:** Clique no botão verde

### Via Terminal:

```bash
# Teste rápido
./teste-simples.sh

# Ou manual
curl -X POST http://localhost:3000/api/saft/import \
  -F "file=@SAFTPT1_04_01_516562240_20250701_20250731.xml" \
  -F "companyCode=INST" \
  -F "periodLabel=2025-07"
```

---

## 📋 Empresas Disponíveis

| Código | Nome | NIF |
|--------|------|-----|
| **INST** | Instituto AreLuna | 516562240 |
| **PINK** | Pinklegion | - |
| **PROST** | ProStoral | - |
| **PAPA** | Papagaio Fotogénico | - |
| **NUVEN** | Nuvens Autóctones | - |

---

## ✅ Funcionalidades

### 🔍 Validação Automática
- ✅ Validação de estrutura SAF-T
- ✅ Validação de NIFs portugueses
- ✅ Validação de códigos de IVA
- ✅ Validação de totais e cálculos
- ✅ Score de qualidade (0-100)

### 📊 Análises
- ✅ Resumo de IVA por taxa
- ✅ Top clientes por valor
- ✅ Produtos mais vendidos
- ✅ Estatísticas detalhadas

### 📥 Exportação
- ✅ JSON completo
- ✅ CSV para Excel
- ✅ Relatórios formatados

---

## 🛠️ Scripts Disponíveis

| Script | Comando | Descrição |
|--------|---------|-----------|
| Desenvolvimento | `npm run dev` | Inicia com hot-reload |
| Build | `npm run build` | Compila TypeScript |
| Testes | `npm test` | Executa testes unitários |
| Coverage | `npm run test:coverage` | Testes com cobertura |
| Porta Livre | `./start-free-port.sh` | Inicia em porta livre |
| Teste Upload | `./teste-simples.sh` | Testa upload rápido |

---

## 📁 Arquivos de Teste

Arquivo de exemplo incluído:
```
SAFTPT1_04_01_516562240_20250701_20250731.xml
```

**Dados do arquivo:**
- Empresa: Instituto AreLuna
- NIF: 516562240
- Período: Julho 2025
- Tamanho: ~3.8MB

---

## 🔧 Configuração

### Variáveis de Ambiente (.env)

```env
# Porta (opcional, padrão: 3004)
PORT=3000

# Supabase (opcional para modo dev)
SUPABASE_URL=
SUPABASE_SERVICE_KEY=

# CORS (opcional)
CORS_ORIGINS=http://localhost:3000

# JWT (desativado no modo dev)
JWT_SECRET=
JWT_EXPIRES_IN=24h
```

---

## 📊 Endpoints da API

Todos os endpoints são **públicos** (sem autenticação):

### Health Check
```
GET /health
```

### Upload SAF-T
```
POST /api/saft/import
Content-Type: multipart/form-data

file: [arquivo.xml|arquivo.zip]
companyCode: INST
periodLabel: 2025-07
```

### Status do Job
```
GET /api/saft/import/:jobId
```

### Listar Jobs
```
GET /api/saft/jobs?companyCode=INST&limit=50&offset=0
```

### Relatórios
```
GET /api/saft/reports/:jobId?format=json|csv
```

---

## 🧪 Testes

### Executar Testes
```bash
npm test
```

### Com Cobertura
```bash
npm run test:coverage
```

### Resultados Esperados
- ✅ Coverage >80%
- ✅ 80+ testes passando
- ✅ Parser, Validator, Extractors testados

---

## 📚 Documentação

### Guias Principais:
- **README_INICIO_RAPIDO.md** (este arquivo)
- **GUIA_USO_SIMPLES.md** - Guia completo de uso
- **MUDANCAS_SIMPLIFICACAO.md** - Detalhes das mudanças

### Arquitetura:
- **ARCHITECTURE.md** - Visão geral da arquitetura
- **parsers/README.md** - Documentação dos parsers

---

## ⚠️ Troubleshooting

### Porta em uso
```bash
# Liberar porta
lsof -ti:3000 | xargs kill -9

# Usar porta automática
./start-free-port.sh
```

### Erro de módulos
```bash
npm install
```

### Erro de TypeScript
```bash
npm run build
```

### Servidor não inicia
```bash
# Verificar logs
tail -f logs/combined.log

# Limpar e reinstalar
rm -rf node_modules package-lock.json
npm install
```

---

## 🎯 Modo Desenvolvimento vs Produção

### Desenvolvimento (Atual)
- ✅ Sem autenticação
- ✅ Sem rate limiting
- ✅ Sem Supabase necessário
- ✅ Respostas mockadas
- ✅ Logs detalhados

### Produção (Preparar)
- ⚠️ Reativar autenticação JWT
- ⚠️ Reativar rate limiting
- ⚠️ Configurar Supabase
- ⚠️ HTTPS obrigatório
- ⚠️ Variáveis de ambiente seguras

---

## 🚀 Começar Agora

```bash
# 1. Instalar dependências (se necessário)
npm install

# 2. Iniciar servidor
PORT=3000 npm run dev

# 3. Abrir navegador
open http://localhost:3000

# 4. Fazer upload de arquivo SAF-T
# (use a interface web)
```

---

## ✅ Checklist de Uso

- [ ] Dependências instaladas (`npm install`)
- [ ] Servidor iniciado (`npm run dev`)
- [ ] Navegador aberto (http://localhost:3000)
- [ ] Empresa selecionada
- [ ] Período informado (YYYY-MM)
- [ ] Arquivo SAF-T escolhido
- [ ] Upload realizado
- [ ] Resultado visualizado

---

## 💡 Dicas

### Performance
- Arquivos grandes (>10MB) podem demorar
- Use ZIP para arquivos muito grandes
- Modo streaming otimiza memória

### Validação
- Score 100 = perfeito
- Score >90 = muito bom
- Warnings não bloqueiam
- Erros críticos param o processo

### Exportação
- JSON para integração
- CSV para análise em Excel
- Relatórios contêm todos os dados

---

## 🎉 Tudo Pronto!

O projeto está **simplificado** e **pronto para usar**!

- ✅ Sem configuração complexa
- ✅ Sem autenticação necessária
- ✅ Funciona imediatamente
- ✅ Todas as funcionalidades ativas

**Comece a processar seus arquivos SAF-T agora!** 🚀

---

*Atualizado: 20/10/2025*

