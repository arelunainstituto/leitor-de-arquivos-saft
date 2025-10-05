# 🔧 Configuração Supabase - QR Code Generator

## ⚠️ ATENÇÃO: Configuração Necessária

A interface está incompleta porque **o Supabase não está configurado**. Os dados modelo não aparecem porque não há conexão com a base de dados.

## 📋 Passos para Configurar:

### 1. Criar Projeto Supabase
1. Acesse [supabase.com](https://supabase.com)
2. Crie uma conta (se não tiver)
3. Clique em "New Project"
4. Escolha organização e nome do projeto
5. Defina uma senha forte para a base de dados
6. Aguarde a criação (2-3 minutos)

### 2. Obter Credenciais
No dashboard do projeto:
1. Vá para **Settings** → **API**
2. Copie:
   - **Project URL** (algo como: `https://xxxxx.supabase.co`)
   - **anon public key** (chave longa começando com `eyJ...`)

### 3. Configurar Credenciais
Edite o arquivo `public/supabase-config.js`:

```javascript
// Substitua estas linhas:
const SUPABASE_URL = 'YOUR_SUPABASE_URL';
const SUPABASE_ANON_KEY = 'YOUR_SUPABASE_ANON_KEY';

// Por:
const SUPABASE_URL = 'https://seu-projeto.supabase.co';
const SUPABASE_ANON_KEY = 'sua-chave-anon-aqui';
```

### 4. Criar Tabela e Políticas
No Supabase Dashboard:
1. Vá para **SQL Editor**
2. Execute o script `sample-data.sql` (que já inclui a criação da tabela)

### 5. Inserir Dados Modelo
O arquivo `sample-data.sql` já contém:
- ✅ Criação da tabela `qr_items`
- ✅ Políticas RLS (Row Level Security)
- ✅ 20 registos de teste
- ✅ Índices otimizados

## 🚀 Verificar Funcionamento

Após configurar:
1. Reinicie o servidor: `npm start`
2. Acesse: `http://localhost:3001/data-view.html`
3. Deve ver os 20 registos de teste
4. Teste filtros, busca e exportação

## 📊 Dados Incluídos

**20 registos distribuídos por:**
- **Empresas:** Instituto AreLuna, ProStoral, Papagaio Fotogénico, etc.
- **Categorias:** Geral, Veículo, Computador, Móvel
- **Status:** Ativo (15), Manutenção (3), Inativo (2)

## 🔍 Resolução de Problemas

### Interface sem estilo:
✅ **RESOLVIDO** - Criado `styles.css` local

### Dados não aparecem:
❌ **PENDENTE** - Configure Supabase conforme acima

### Erro de conexão:
- Verifique URL e chave no `supabase-config.js`
- Confirme que o projeto Supabase está ativo
- Verifique console do browser para erros

## 📞 Suporte

Se persistirem problemas:
1. Verifique console do browser (F12)
2. Confirme que executou todo o script SQL
3. Teste conexão no Supabase Dashboard

---

**Status Atual:**
- ✅ CSS corrigido
- ❌ Supabase não configurado
- ❌ Dados modelo não visíveis