# 🌐 Guia de Uso no Chrome - Leitor de Arquivos SAF-T

**Servidor:** http://localhost:3004  
**Status:** ✅ Online

---

## 🚀 Passos para Usar

### 1. Abrir a Aplicação

A aplicação já foi aberta automaticamente no Chrome em:
```
http://localhost:3004
```

Se não abriu, clique no link ou digite manualmente no navegador.

---

### 2. Configurar Autenticação (Primeiro Uso)

Para fazer upload de arquivos, você precisa de um token JWT.

#### Passo a Passo:

**A) Abrir DevTools no Chrome:**
- Pressione `F12` ou `Cmd+Option+I` (Mac)
- Ou clique direito → "Inspecionar"

**B) Ir para a aba Console:**
- Clique na aba "Console" no DevTools

**C) Colar o comando para salvar o token:**

```javascript
localStorage.setItem("token", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJhZG1pbi0wMDEiLCJlbWFpbCI6ImFkbWluQGFyZWx1bmEucHQiLCJyb2xlIjoiYWRtaW4iLCJjb21wYW5pZXMiOlsiSU5TVCIsIlBBUEEiLCJOVVZFTiIsIlBJTksiLCJQUk9TVCJdLCJpYXQiOjE3NjA5NjgwODksImV4cCI6MTc2MTA1NDQ4OX0.sXgQis4B6La7B1qYtZeQD1-c9mhxiWXt6t48rUmRv50")
```

**D) Pressionar Enter**

**E) Recarregar a página:**
- Pressione `F5` ou `Cmd+R` (Mac)

Pronto! Agora você está autenticado como **Admin** com acesso a todas as empresas.

---

### 3. Fazer Upload de Arquivo SAF-T

#### Na Interface Web:

1. **Selecionar Empresa:**
   - Escolha uma das empresas disponíveis:
     - Instituto AreLuna (INST)
     - Pinklegion (PINK)
     - ProStoral (PROST)
     - Papagaio Fotogénico (PAPA)
     - Nuvens Autóctones (NUVEN)

2. **Informar Período:**
   - Digite no formato: `2024-01` (YYYY-MM)
   - Exemplo: `2024-10` para Outubro de 2024

3. **Selecionar Arquivo:**
   - Clique na área de upload
   - Ou arraste e solte o arquivo SAF-T (XML ou ZIP)
   - Máximo: 50MB

4. **Processar:**
   - Clique em "Processar Arquivo SAF-T"
   - Aguarde o processamento

5. **Ver Resultado:**
   - O status aparecerá automaticamente
   - Você verá:
     - ✅ Total de faturas processadas
     - ✅ Total de linhas
     - ✅ Valor total de IVA
     - ✅ Score de validação (0-100)
     - ⚠️ Warnings (se houver)
     - ❌ Erros (se houver)

---

### 4. Testar com cURL (Alternativa)

Se preferir testar via linha de comando:

```bash
# Health Check (sem autenticação)
curl http://localhost:3004/health

# Upload SAF-T (com autenticação)
curl -X POST http://localhost:3004/api/saft/import \
  -H "Authorization: Bearer SEU_TOKEN_AQUI" \
  -F "file=@/caminho/para/seu-arquivo.xml" \
  -F "companyCode=INST" \
  -F "periodLabel=2024-01"
```

---

## 📊 Endpoints Disponíveis

### Públicos (sem autenticação)

| Método | URL | Descrição |
|--------|-----|-----------|
| GET | `/` | Interface web |
| GET | `/health` | Status do servidor |

### Protegidos (requerem token JWT)

| Método | URL | Descrição |
|--------|-----|-----------|
| POST | `/api/saft/import` | Upload de arquivo SAF-T |
| GET | `/api/saft/import/:jobId` | Status de processamento |
| GET | `/api/saft/jobs` | Lista de jobs |
| GET | `/api/saft/reports/:jobId` | Relatório de job |
| POST | `/api/saft/reprocess/:jobId` | Reprocessar job |
| DELETE | `/api/saft/jobs/:jobId` | Deletar job (admin) |

---

## 🔐 Informações do Token JWT

**Token gerado para testes:**
- **Usuário:** admin@areluna.pt
- **Role:** admin (acesso total)
- **Empresas:** Todas (INST, PAPA, NUVEN, PINK, PROST)
- **Validade:** 24 horas

**Para gerar novo token:**
```bash
node generate-token.js
```

---

## 🧪 Testando a Validação

A aplicação agora valida automaticamente:

### ✅ O que é validado:
- Versão SAF-T (1.04_01)
- NIFs portugueses (algoritmo correto)
- Códigos de IVA válidos
- Totais corretos (líquido, IVA, bruto)
- Datas válidas
- Estrutura obrigatória
- Sequências de documentos
- Hash obrigatório

### 📊 Score de Validação:
- **100 pontos:** Arquivo perfeito
- **90-99:** Excelente com pequenos warnings
- **80-89:** Bom, mas com alguns avisos
- **70-79:** Aceitável com correções recomendadas
- **<70:** Problemas que devem ser corrigidos

---

## 🛠️ Comandos Úteis

### Verificar se servidor está rodando:
```bash
curl http://localhost:3004/health
```

### Ver logs em tempo real:
```bash
tail -f logs/combined.log
```

### Parar servidor:
```bash
# Encontrar processo
lsof -ti:3004

# Matar processo
kill -9 $(lsof -ti:3004)
```

### Reiniciar servidor:
```bash
npm run dev
```

---

## 📁 Arquivos de Teste

Você pode usar os arquivos de teste na pasta `tests/fixtures/`:

1. **valid-saft.xml** - Arquivo válido completo
2. **invalid-version.xml** - Versão SAF-T inválida
3. **invalid-nif.xml** - NIF inválido

Para testar, use qualquer um desses arquivos no upload.

---

## 🎨 Funcionalidades da Interface

### Dashboard Principal
- ✅ Upload drag & drop
- ✅ Seleção de empresa
- ✅ Input de período validado
- ✅ Preview de arquivos
- ✅ Barra de progresso
- ✅ Histórico de processamentos

### Após Upload
- ✅ Status em tempo real
- ✅ Estatísticas detalhadas
- ✅ Lista de warnings
- ✅ Lista de erros
- ✅ Download de relatórios
- ✅ Exportação CSV/JSON

---

## ⚠️ Troubleshooting

### "Token não encontrado"
**Solução:** Execute novamente o comando do localStorage no Console

### "Arquivo muito grande"
**Solução:** Máximo 50MB. Comprima o arquivo se necessário

### "Empresa não tem acesso"
**Solução:** O token de admin tem acesso a todas. Verifique o localStorage

### Servidor não responde
**Solução:**
```bash
# Parar
kill -9 $(lsof -ti:3004)

# Reiniciar
npm run dev
```

---

## 📞 URLs Importantes

- **Aplicação:** http://localhost:3004
- **Health Check:** http://localhost:3004/health
- **API Base:** http://localhost:3004/api

---

## ✅ Checklist de Uso

- [ ] Servidor rodando (health check OK)
- [ ] Chrome aberto em localhost:3004
- [ ] Token JWT configurado no localStorage
- [ ] Página recarregada após adicionar token
- [ ] Empresa selecionada
- [ ] Período informado (YYYY-MM)
- [ ] Arquivo SAF-T selecionado
- [ ] Upload realizado
- [ ] Resultado visualizado

---

## 🎉 Pronto para Usar!

Tudo está configurado e funcionando. Você pode:

1. **Fazer upload** de arquivos SAF-T reais
2. **Ver validação** automática com score
3. **Analisar relatórios** de IVA, clientes e produtos
4. **Exportar dados** em JSON ou CSV
5. **Gerenciar jobs** de importação

**Divirta-se explorando a aplicação!** 🚀

---

*Última atualização: 20/10/2025*

