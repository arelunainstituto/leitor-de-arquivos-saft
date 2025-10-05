# 🚀 Guia Completo - Configuração Supabase

## 📋 Passo a Passo Detalhado

### **Passo 1: Criar Projeto Supabase**

1. **Acesse:** [supabase.com](https://supabase.com)
2. **Clique em:** "Start your project" ou "Sign In"
3. **Crie conta:** Use GitHub, Google ou email
4. **Novo projeto:** Clique "New Project"
5. **Preencha:**
   - **Organization:** Selecione ou crie uma
   - **Name:** `qr-generator-areluna`
   - **Database Password:** Crie uma senha forte (guarde!)
   - **Region:** Europe West (London) - mais próximo
6. **Aguarde:** 2-3 minutos para criação

### **Passo 2: Obter Credenciais**

No dashboard do projeto criado:

1. **Vá para:** Settings (⚙️) → API
2. **Copie estas informações:**

```
Project URL: https://xxxxxxxxx.supabase.co
anon public key: eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...
```

### **Passo 3: Configurar Aplicação**

**Edite o arquivo:** `public/supabase-config.js`

**Substitua as linhas 3-4:**
```javascript
// ANTES:
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// DEPOIS (com suas credenciais reais):
const SUPABASE_URL = 'https://xxxxxxxxx.supabase.co';
const SUPABASE_ANON_KEY = 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...';
```

### **Passo 4: Criar Base de Dados**

No Supabase Dashboard:

1. **Vá para:** SQL Editor (📝)
2. **Clique:** "New query"
3. **Copie e cole** todo o conteúdo do arquivo `sample-data.sql`
4. **Execute:** Clique "Run" (▶️)

**O script irá:**
- ✅ Criar tabela `qr_items`
- ✅ Configurar políticas RLS
- ✅ Inserir 20 registos de teste
- ✅ Criar índices otimizados

### **Passo 5: Verificar Dados**

No Supabase Dashboard:
1. **Vá para:** Table Editor (📊)
2. **Selecione:** tabela `qr_items`
3. **Deve ver:** 20 registos com dados do Grupo AreLuna

### **Passo 6: Testar Aplicação**

1. **Reinicie o servidor:**
   ```bash
   # No terminal do QR-Code-Generator
   # Ctrl+C para parar
   npm start
   ```

2. **Acesse:** http://localhost:3001/data-view.html

3. **Deve ver:**
   - ✅ Interface com estilo completo
   - ✅ 20 registos na tabela
   - ✅ Filtros funcionais
   - ✅ Busca global
   - ✅ Estatísticas atualizadas

## 🔍 Verificação de Problemas

### **Console do Browser (F12):**
- ✅ Sem erros de conexão Supabase
- ✅ Dados carregados com sucesso

### **Se não funcionar:**

1. **Credenciais incorretas:**
   - Verifique URL e chave no `supabase-config.js`
   - Confirme que copiou completamente

2. **Script SQL não executado:**
   - Vá para Table Editor
   - Se não existir tabela `qr_items`, execute novamente

3. **Políticas RLS:**
   - No Supabase: Authentication → Policies
   - Deve ter políticas para `qr_items`

## 📊 Dados de Teste Incluídos

**20 registos distribuídos:**

### Por Empresa:
- **Instituto AreLuna:** 5 itens
- **ProStoral:** 4 itens  
- **Papagaio Fotogénico:** 5 itens
- **Pinklegion:** 3 itens
- **Nuvens Autóctones:** 2 itens
- **Vespasian Ventures:** 1 item

### Por Categoria:
- **Geral:** 8 itens (notebooks, impressoras, mesas)
- **Veículo:** 3 itens (Polo, Transit, BMW)
- **Computador:** 5 itens (iMac, PC Gaming, MacBook)
- **Móvel:** 4 itens (iPhone, iPad, Samsung)

### Por Status:
- **Ativo:** 15 itens
- **Manutenção:** 3 itens
- **Inativo:** 2 itens

## 🎯 Funcionalidades para Testar

Após configuração:

1. **Filtros:**
   - Por empresa (dropdown)
   - Por categoria (dropdown)
   - Por status (dropdown)

2. **Busca Global:**
   - Digite "Dell", "Apple", "BMW"
   - Busca em nome, modelo, série

3. **Exportação:**
   - Clique "Exportar CSV"
   - Arquivo com todos os dados

4. **Detalhes:**
   - Clique em qualquer linha
   - Modal com informações completas

5. **QR Codes:**
   - Download individual de cada QR

## 📞 Suporte

**Se persistirem problemas:**
1. Verifique console do browser (F12)
2. Confirme execução completa do SQL
3. Teste conexão no Supabase Dashboard
4. Verifique se o projeto está ativo

---

**✅ Após seguir este guia, a aplicação estará 100% funcional!**