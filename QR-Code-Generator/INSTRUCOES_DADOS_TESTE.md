# Instruções para Inserir Dados de Teste

## 📋 Dados Modelo Criados

Foram criados **20 registos de teste** representativos das empresas do Grupo AreLuna:

### 📊 Distribuição por Categoria:
- **Geral:** 8 itens (notebooks, impressoras, mesas, cadeiras, projetores, etc.)
- **Veículo:** 3 itens (Polo, Transit Van, BMW X3)
- **Computador:** 5 itens (iMac, PC Gaming, MacBook Pro, Servidor, Monitor)
- **Móvel:** 4 itens (iPhone, iPad, Samsung Galaxy)

### 🏢 Distribuição por Empresa:
- **Instituto AreLuna:** 5 itens
- **ProStoral:** 4 itens
- **Papagaio Fotogénico:** 5 itens
- **Pinklegion:** 3 itens
- **Nuvens Autóctones:** 2 itens
- **Vespasian Ventures:** 1 item

### 📈 Distribuição por Status:
- **Ativo:** 15 itens
- **Manutenção:** 3 itens
- **Inativo:** 2 itens

## 🚀 Como Inserir os Dados

### Opção 1: Via Supabase Dashboard (Recomendado)
1. Acesse o [Supabase Dashboard](https://supabase.com/dashboard)
2. Selecione seu projeto
3. Vá para **SQL Editor**
4. Copie e cole o conteúdo do arquivo `sample-data.sql`
5. Clique em **Run** para executar

### Opção 2: Via Interface do Sistema
1. Acesse `http://localhost:3001/qr-generator-unified.html`
2. Preencha manualmente alguns itens para testar a funcionalidade
3. Use o botão "Gerar QR Code" para cada item

## 🔍 Verificar Inserção

Após inserir os dados, execute esta query no SQL Editor:

```sql
SELECT 
  COUNT(*) as total_items,
  category,
  company,
  status
FROM qr_items 
GROUP BY category, company, status
ORDER BY company, category, status;
```

## 🎯 Testar Funcionalidades

Com os dados inseridos, você pode testar:

1. **Visualização:** `http://localhost:3001/data-view.html`
2. **Filtros por categoria:** Geral, Veículo, Computador, Móvel
3. **Filtros por empresa:** Todas as empresas do grupo
4. **Filtros por status:** Ativo, Manutenção, Inativo
5. **Busca global:** Procurar por "Dell", "Apple", "BMW", etc.
6. **Exportação CSV:** Testar download dos dados
7. **Detalhes do item:** Clicar em qualquer registro

## 📱 Dados Realistas Incluídos

Os dados incluem informações realistas como:
- **Valores:** De €199.99 a €45.000
- **Datas:** Compras entre 2018-2024
- **Garantias:** Períodos variados (1-10 anos)
- **Localizações:** Salas específicas de cada empresa
- **Números de série:** Formatos realistas por marca
- **Descrições:** Detalhadas e contextualizadas

## ✅ Checklist de Teste

- [ ] Dados inseridos com sucesso
- [ ] Interface `data-view.html` carrega os 20 itens
- [ ] Filtros funcionam corretamente
- [ ] Busca retorna resultados
- [ ] Estatísticas mostram números corretos
- [ ] Exportação CSV funciona
- [ ] Modal de detalhes abre
- [ ] QR codes individuais podem ser baixados

---

**Nota:** Estes dados são apenas para teste. Em produção, use dados reais das empresas do Grupo AreLuna.