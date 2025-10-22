# 🚀 COMO INICIAR O SERVIDOR

## ⚡ Método Rápido (RECOMENDADO)

Execute este comando no terminal:

```bash
cd /Users/dr.saraiva/Documents/TRAe-Projects/Grupo\ AreLuna/leitor-de-arquivos-saft
bash start-free-port.sh
```

Este script irá:
1. ✅ Encontrar automaticamente uma porta livre (3000-3100)
2. ✅ Matar processos que estejam ocupando a porta
3. ✅ Iniciar o servidor
4. ✅ Abrir o Chrome automaticamente

---

## 📋 Método Manual

Se preferir controle total:

### 1. Limpar porta 3000
```bash
lsof -ti:3000 | xargs kill -9 2>/dev/null
```

### 2. Iniciar servidor
```bash
cd /Users/dr.saraiva/Documents/TRAe-Projects/Grupo\ AreLuna/leitor-de-arquivos-saft
PORT=3000 npm run dev
```

### 3. Verificar se está rodando
```bash
curl http://localhost:3000/health
```

Deve retornar:
```json
{"status":"ok","timestamp":"...","version":"1.0.0"}
```

---

## 🌐 URLs Disponíveis

Depois do servidor iniciar, acesse:

- **Interface Principal:** http://localhost:3000
- **Health Check:** http://localhost:3000/health
- **Teste Ultra Simples:** http://localhost:3000/teste-ultra-simples.html
- **Teste Diagnóstico:** http://localhost:3000/teste-simples.html

---

## ❓ Problemas Comuns

### "This site can't be reached" ou "ERR_CONNECTION_REFUSED"

**Causa:** O servidor não está rodando

**Solução:**
```bash
bash start-free-port.sh
```

### "Error: listen EADDRINUSE"

**Causa:** Porta 3000 já está ocupada

**Solução:**
```bash
lsof -ti:3000 | xargs kill -9
PORT=3000 npm run dev
```

### Servidor inicia mas para logo depois

**Causa:** Múltiplos processos em conflito

**Solução:**
```bash
pkill -f "tsx --watch"
pkill -f "npm run dev"
bash start-free-port.sh
```

---

## 🔍 Verificar Status

Para ver se o servidor está rodando:

```bash
lsof -i:3000
```

Se retornar resultados = servidor está rodando ✅  
Se não retornar nada = servidor está parado ❌

---

## 🛑 Parar o Servidor

Para parar o servidor completamente:

```bash
lsof -ti:3000 | xargs kill -9
```

Ou, se souber o PID:

```bash
kill -9 <PID>
```


