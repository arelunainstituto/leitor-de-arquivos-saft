# 🌐 Guia: Como Usar MCP Chrome DevTools

**Status do Sistema:**
- ✅ Chrome rodando com remote debugging na porta 9222
- ✅ Servidor rodando em http://localhost:4001
- ⏳ MCP Chrome DevTools precisa conectar

---

## 🔧 Método 1: Reconectar MCP Chrome (Recomendado)

### Passo 1: Fechar e Reabrir o Cursor

O MCP Chrome DevTools se conecta automaticamente quando você reinicia o Cursor com o Chrome já rodando em modo debug.

1. **Salve tudo** no Cursor
2. **Feche completamente** o Cursor (Cmd+Q)
3. **Reabra o Cursor**
4. O MCP deve conectar automaticamente ao Chrome

### Passo 2: Verificar Conexão

No chat do Cursor, peça:
```
"Liste as páginas abertas no Chrome"
```

Se funcionar, você verá a lista de abas abertas.

---

## 🖥️ Método 2: Abrir Chrome Manualmente

Se o script não funcionou, abra o Chrome manualmente:

### macOS:

```bash
# 1. Feche todas as instâncias do Chrome
pkill -f "Google Chrome"

# 2. Abra com remote debugging
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --remote-debugging-port=9222 \
  --user-data-dir=/tmp/chrome-debug-profile \
  "http://localhost:4001/test-results.html" &
```

### Depois disso:
1. Aguarde 5 segundos
2. Reinicie o Cursor
3. MCP deve conectar automaticamente

---

## 🎯 Método 3: Teste Sem MCP (Alternativa)

Se o MCP não conectar, você pode testar diretamente:

### Via navegador normal:
```
http://localhost:4001/test-results.html
```

### Via curl (para verificar dados):
```bash
# Ver se a página carrega
curl http://localhost:4001/test-results.html

# Ver os dados completos da API
curl http://localhost:4001/api/saft/6276eb1b-5d9b-49b8-a8e0-3c8ed29b6a9c/full-extract | jq '.'

# Ver resumo
curl http://localhost:4001/api/saft/6276eb1b-5d9b-49b8-a8e0-3c8ed29b6a9c/summary | jq '.'
```

---

## 📊 O Que Você Deve Ver

Quando a página carregar (com ou sem MCP), você verá:

### ✅ Dashboard Completo com:

1. **Informações da Empresa**
   - Instituto AreLuna Medicina Dentária
   - NIF: 516562240
   - Período: Julho 2025

2. **KPIs Principais**
   - 📄 588 Faturas
   - 📊 1,412 Linhas de Detalhe
   - 💰 4,041.60 € de IVA
   - ⏱️ 0.21s de Processamento

3. **Score de Validação**
   - 100/100 pontos
   - ✅ Excelente
   - 0 erros críticos
   - ⚠️ 235 avisos

4. **Dados Extraídos**
   - 589 Clientes
   - 143 Produtos
   - 3 Impostos

5. **Botões de Export**
   - Export JSON
   - Export CSV

6. **Histórico de Processamentos**
   - Filtros por empresa
   - Lista de jobs anteriores

7. **Debug Panel**
   - Status do processamento
   - Log completo de eventos
   - Resposta da API

---

## 🔍 Verificação Rápida

### Confirmar que o Chrome está rodando:
```bash
lsof -i :9222 | grep LISTEN
```

**Saída esperada:**
```
Google    [PID] dr.saraiva   72u  IPv4 ... TCP localhost:teamcoherence (LISTEN)
```

### Confirmar que o servidor está rodando:
```bash
curl -s http://localhost:4001/test-results.html | head -10
```

**Saída esperada:**
```html
<!DOCTYPE html>
<html lang="pt">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Resultados SAF-T</title>
```

---

## 🐛 Troubleshooting

### Problema: "Not connected" no MCP

**Solução 1: Reiniciar tudo**
```bash
# 1. Matar Chrome
pkill -f "Google Chrome"

# 2. Matar Node (servidor)
pkill -f "node.*4001"

# 3. Iniciar servidor
cd /Users/dr.saraiva/Documents/TRAe-Projects/Grupo\ AreLuna/leitor-de-arquivos-saft
npm start &

# 4. Aguardar 3 segundos
sleep 3

# 5. Iniciar Chrome debug
./start-chrome-debug.sh

# 6. Reiniciar Cursor
```

**Solução 2: Usar porta diferente**

Se a porta 9222 já estiver em uso por outro processo:
```bash
# Editar start-chrome-debug.sh e mudar PORT=9222 para PORT=9223
```

### Problema: Página não carrega dados

**Verificar:**
```bash
# 1. Servidor rodando?
curl http://localhost:4001/api/saft/jobs

# 2. Job existe?
curl http://localhost:4001/api/saft/6276eb1b-5d9b-49b8-a8e0-3c8ed29b6a9c/full-extract | jq '.success'

# Se retornar false ou erro, processar novo arquivo:
curl -X POST http://localhost:4001/api/saft/import \
  -F "file=@SAFTPT1_04_01_516562240_20250701_20250731.xml"
```

---

## 📝 Logs Úteis

### Ver logs do servidor:
```bash
tail -f logs/combined.log
```

### Ver logs de erro:
```bash
tail -f logs/error.log
```

### Ver console do Chrome:

No Chrome aberto, pressione:
- **F12** ou **Cmd+Option+I** (macOS)
- Aba **Console** para ver mensagens JavaScript
- Aba **Network** para ver requisições HTTP

---

## ✅ Teste Bem-Sucedido

Você saberá que está funcionando quando:

1. ✅ Página redireciona de `/test-results.html` para `/`
2. ✅ Após 2 segundos, dados aparecem automaticamente
3. ✅ Dashboard mostra 588 faturas, 589 clientes, 143 produtos
4. ✅ Gráficos e KPIs são exibidos
5. ✅ Botões de export estão disponíveis
6. ✅ Debug panel mostra log completo

---

## 🎯 Comandos Rápidos

```bash
# Parar tudo
pkill -f "Google Chrome"; pkill -f "node.*4001"

# Iniciar tudo
cd /Users/dr.saraiva/Documents/TRAe-Projects/Grupo\ AreLuna/leitor-de-arquivos-saft
npm start &
sleep 3
./start-chrome-debug.sh

# Testar API
curl http://localhost:4001/api/saft/6276eb1b-5d9b-49b8-a8e0-3c8ed29b6a9c/full-extract | jq '{success, customerCount: .data.masterFiles.customers.total, invoiceCount: .data.documents.invoices.total}'
```

---

**Criado:** 21 de Outubro de 2025
**Versão:** 1.0
**Status:** ✅ Sistema Funcionando


