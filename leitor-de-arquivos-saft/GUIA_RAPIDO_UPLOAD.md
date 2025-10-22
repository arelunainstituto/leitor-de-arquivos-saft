# 🚀 Guia Rápido - Upload do Arquivo SAF-T

**Arquivo:** `SAFTPT1_04_01_516562240_20250701_20250731.xml`  
**Empresa:** Instituto AreLuna (NIF: 516562240)  
**Período:** Julho de 2025 (2025-07)

---

## ✅ Passo a Passo Completo

### 1️⃣ Configurar Token (APENAS UMA VEZ)

Uma aba do Chrome já foi aberta com a página de configuração:

**➡️ http://localhost:3004/config-token.html**

1. Clique no botão verde: **"✅ Configurar Token e Ir para Aplicação"**
2. Aguarde 2 segundos
3. Você será redirecionado automaticamente

✅ **Pronto!** O token está configurado por 24 horas.

---

### 2️⃣ Fazer Upload do Arquivo

Na aplicação principal (http://localhost:3004):

#### Preencher o Formulário:

1. **Empresa:** Selecione **"Instituto AreLuna"** ou **"INST"**
2. **Período:** Digite **`2025-07`**
3. **Arquivo:** 
   - Clique na área de upload
   - Navegue até: `/Users/dr.saraiva/Documents/TRAe-Projects/Grupo AreLuna/leitor-de-arquivos-saft/`
   - Selecione: `SAFTPT1_04_01_516562240_20250701_20250731.xml`
4. **Clicar em:** "Processar Arquivo SAF-T"

---

### 3️⃣ Ver Resultados

Após o processamento, você verá:

✅ **Estatísticas:**
- Total de faturas processadas
- Total de linhas
- Valor total de IVA
- Score de validação (0-100)

✅ **Análises Automáticas:**
- Resumo de IVA por taxa
- Top clientes por valor
- Produtos mais vendidos

⚠️ **Avisos e Erros (se houver):**
- Warnings de qualidade
- Erros de validação
- Sugestões de correção

---

## 🔧 Se o Erro Persistir

### Verificar Token no Console:

1. Pressione **F12** (DevTools)
2. Vá para a aba **Console**
3. Digite e execute:
```javascript
console.log(localStorage.getItem('token'))
```

Se retornar `null`, reconfigure o token:
```javascript
localStorage.setItem("token", "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VySWQiOiJhZG1pbi0wMDEiLCJlbWFpbCI6ImFkbWluQGFyZWx1bmEucHQiLCJyb2xlIjoiYWRtaW4iLCJjb21wYW5pZXMiOlsiSU5TVCIsIlBBUEEiLCJOVVZFTiIsIlBJTksiLCJQUk9TVCJdLCJpYXQiOjE3NjA5NjgwODksImV4cCI6MTc2MTA1NDQ4OX0.sXgQis4B6La7B1qYtZeQD1-c9mhxiWXt6t48rUmRv50")
```

Depois **recarregue a página** (F5).

---

## 📊 Dados do Arquivo SAF-T

**Informações extraídas do arquivo:**

- **Empresa:** INSTITUTO ARELUNA MEDICINA DENTÁRIA AVANÇADA, LDA
- **NIF:** 516562240
- **Período:** 01/07/2025 a 31/07/2025
- **Versão SAF-T:** 1.04_01

---

## 🎯 Validações Automáticas

A aplicação vai validar automaticamente:

✅ **Estrutura:**
- Versão SAF-T correta
- Campos obrigatórios
- Formato de dados

✅ **NIFs:**
- NIF da empresa válido
- NIFs de clientes (algoritmo português)

✅ **Totais:**
- Total líquido correto
- Total de IVA correto
- Total bruto = líquido + IVA

✅ **Códigos Fiscais:**
- Códigos de IVA válidos
- Códigos de isenção obrigatórios
- Taxas corretas

✅ **Datas:**
- Datas válidas
- Período correto
- Faturas dentro do período

---

## 📈 Relatórios Gerados

Após o processamento, você pode:

1. **Ver resumo de IVA** por taxa
2. **Exportar para CSV** ou JSON
3. **Ver top clientes** por valor
4. **Ver produtos mais vendidos**
5. **Baixar relatório completo**

---

## 🆘 Troubleshooting

### Erro 401 (Não Autorizado)
**Causa:** Token não configurado  
**Solução:** Siga o Passo 1️⃣ acima

### Erro 400 (Dados Inválidos)
**Causa:** Empresa ou período incorretos  
**Solução:** Use INST e 2025-07

### Erro 413 (Arquivo Muito Grande)
**Causa:** Arquivo >50MB  
**Solução:** Comprima o arquivo ZIP

### Upload não funciona
**Causa:** Token expirado (24h)  
**Solução:** Reconfigure o token

---

## 📞 Links Úteis

- **Aplicação:** http://localhost:3004
- **Config Token:** http://localhost:3004/config-token.html
- **Health Check:** http://localhost:3004/health
- **API Docs:** Ver GUIA_USO_CHROME.md

---

## ✅ Checklist Rápido

- [ ] Token configurado (uma vez)
- [ ] Empresa: INST ou Instituto AreLuna
- [ ] Período: 2025-07
- [ ] Arquivo selecionado: SAFTPT1_04_01_516562240_20250701_20250731.xml
- [ ] Clicado em "Processar"
- [ ] Aguardando resultado

---

**🎉 Tudo pronto! Agora é só seguir os passos acima!**

*Última atualização: 20/10/2025*

