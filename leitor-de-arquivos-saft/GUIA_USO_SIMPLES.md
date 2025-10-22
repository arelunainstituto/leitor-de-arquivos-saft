# 🚀 Guia de Uso Simplificado - Leitor SAF-T

**Servidor:** http://localhost:3004  
**Status:** ✅ ABERTO (sem autenticação)

---

## ✅ Como Usar

### 1️⃣ Abrir no Navegador

Acesse: **http://localhost:3004**

---

### 2️⃣ Fazer Upload do Arquivo

Na interface web, preencha:

| Campo | Valor | Exemplo |
|-------|-------|---------|
| **Empresa** | Código da empresa | INST, PAPA, NUVEN, PINK, PROST |
| **Período** | Formato YYYY-MM | `2025-07` (Julho 2025) |
| **Arquivo** | Arquivo SAF-T XML ou ZIP | Arraste ou clique para selecionar |

Depois clique em **"Processar Arquivo SAF-T"**

---

### 3️⃣ Ver Resultados

O sistema mostra automaticamente:

✅ **Estatísticas:**
- Total de faturas
- Total de linhas
- Valor total de IVA
- Tempo de processamento

✅ **Score de Validação:** 0-100 pontos
- 100 = Perfeito
- 90-99 = Excelente
- 80-89 = Bom
- <80 = Precisa correções

⚠️ **Avisos e Erros:**
- Lista de problemas encontrados
- Sugestões de correção

---

## 📊 Exemplo de Uso

### Arquivo do Projeto:
```
SAFTPT1_04_01_516562240_20250701_20250731.xml
```

### Preencher Formulário:
- **Empresa:** INST (Instituto AreLuna)
- **Período:** `2025-07`
- **Arquivo:** Selecione o arquivo acima

### Clicar em:
"Processar Arquivo SAF-T"

---

## 🧪 Testar via Terminal (Opcional)

```bash
curl -X POST http://localhost:3004/api/saft/import \
  -F "file=@SAFTPT1_04_01_516562240_20250731_20250731.xml" \
  -F "companyCode=INST" \
  -F "periodLabel=2025-07"
```

---

## 📋 Endpoints Disponíveis

### Todos são públicos (sem autenticação)

| Método | URL | Descrição |
|--------|-----|-----------|
| GET | `/` | Interface web |
| GET | `/health` | Status do servidor |
| POST | `/api/saft/import` | Upload arquivo SAF-T |
| GET | `/api/saft/import/:jobId` | Status do job |
| GET | `/api/saft/jobs` | Lista de jobs |
| GET | `/api/saft/reports/:jobId` | Relatórios |
| POST | `/api/saft/reprocess/:jobId` | Reprocessar |
| DELETE | `/api/saft/jobs/:jobId` | Deletar job |

---

## 🔍 Validações Automáticas

O sistema valida automaticamente:

### ✅ Estrutura SAF-T
- Versão 1.04_01
- Campos obrigatórios
- Formato correto

### ✅ Dados Fiscais
- NIFs portugueses válidos
- Códigos de IVA corretos
- Taxas válidas
- Códigos de isenção obrigatórios

### ✅ Totais e Cálculos
- Total líquido
- Total IVA
- Total bruto = líquido + IVA
- Somas de documentos

### ✅ Datas
- Formato válido
- Período correto
- Sequência de datas

---

## 📈 Funcionalidades

### 1. Upload e Processamento
- Arquivos XML ou ZIP
- Máximo 50MB
- Validação em tempo real

### 2. Análise de Dados
- Resumo de IVA por taxa
- Top clientes por valor
- Produtos mais vendidos

### 3. Exportação
- JSON completo
- CSV para Excel
- Relatórios formatados

### 4. Modo Desenvolvimento
- Sem necessidade de Supabase
- Resposta imediata
- Dados mockados para teste

---

## 🎯 Códigos de Empresa

| Código | Empresa |
|--------|---------|
| **INST** | Instituto AreLuna |
| **PINK** | Pinklegion |
| **PROST** | ProStoral |
| **PAPA** | Papagaio Fotogénico |
| **NUVEN** | Nuvens Autóctones |

---

## 🛠️ Comandos Úteis

### Ver Status do Servidor
```bash
curl http://localhost:3004/health
```

### Parar Servidor
```bash
lsof -ti:3004 | xargs kill -9
```

### Reiniciar Servidor
```bash
npm run dev
```

### Ver Logs
```bash
tail -f logs/combined.log
```

---

## ⚡ Testes Rápidos

### 1. Health Check
```bash
curl http://localhost:3004/health
```

Resposta esperada:
```json
{
  "status": "ok",
  "timestamp": "2025-10-20T14:00:00.000Z",
  "version": "1.0.0"
}
```

### 2. Upload de Teste
```bash
curl -X POST http://localhost:3004/api/saft/import \
  -F "file=@seu-arquivo.xml" \
  -F "companyCode=INST" \
  -F "periodLabel=2025-07"
```

---

## 📁 Estrutura de Resposta

### Sucesso:
```json
{
  "success": true,
  "message": "File processed successfully",
  "data": {
    "jobId": "uuid-do-job",
    "filename": "arquivo.xml",
    "companyCode": "INST",
    "periodLabel": "2025-07",
    "status": "completed",
    "stats": {
      "totalInvoices": 25,
      "totalLines": 150,
      "totalVATAmount": 2500.75,
      "processingTime": 1.2
    }
  }
}
```

### Erro:
```json
{
  "success": false,
  "error": "Mensagem de erro",
  "details": { ... }
}
```

---

## 🎓 Dicas de Uso

### ✅ Fazer
- Use arquivos XML ou ZIP
- Verifique se o período está correto (YYYY-MM)
- Escolha a empresa correta
- Aguarde o processamento completo

### ❌ Evitar
- Arquivos corrompidos
- Períodos inválidos
- Empresas não cadastradas
- Fechar a página durante o upload

---

## 🆘 Resolução de Problemas

### Erro: "Company code is required"
**Solução:** Selecione uma empresa válida (INST, PAPA, etc.)

### Erro: "Period label must be in YYYY-MM format"
**Solução:** Use formato correto, exemplo: `2025-07`

### Erro: "Only XML and ZIP files are allowed"
**Solução:** Use apenas arquivos .xml ou .zip

### Upload não funciona
**Solução:** 
1. Verifique se o servidor está rodando
2. Confirme que todos os campos estão preenchidos
3. Verifique o tamanho do arquivo (<50MB)

### Servidor não inicia
**Solução:**
```bash
# Matar processo na porta 3004
lsof -ti:3004 | xargs kill -9

# Reinstalar dependências
npm install

# Reiniciar
npm run dev
```

---

## 📊 Informações do Sistema

- **Versão:** 1.0.0
- **Porta:** 3004
- **Modo:** Desenvolvimento (sem Supabase)
- **Autenticação:** Desativada
- **Rate Limiting:** Desativado
- **Tamanho Máximo:** 50MB
- **Formatos:** XML, ZIP

---

## ✅ Checklist Rápido

- [ ] Servidor rodando (`npm run dev`)
- [ ] Abrir http://localhost:3004
- [ ] Selecionar empresa
- [ ] Informar período (YYYY-MM)
- [ ] Escolher arquivo SAF-T
- [ ] Clicar em "Processar"
- [ ] Ver resultado

---

## 🎉 Pronto para Usar!

Tudo simplificado e funcionando. Sem complicações de autenticação!

**Comece agora:**
1. Abra http://localhost:3004
2. Faça upload do arquivo
3. Veja os resultados

---

*Projeto simplificado em: 20/10/2025*

