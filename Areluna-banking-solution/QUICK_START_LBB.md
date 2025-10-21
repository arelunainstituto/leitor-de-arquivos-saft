# 🚀 Guia Rápido - LunaBotBank

## Início Rápido em 3 Passos

### 1️⃣ Instalação

```bash
cd frontend
npm install
```

### 2️⃣ Configuração

Crie um arquivo `.env.local` na pasta `frontend`:

```env
NEXT_PUBLIC_REVOLUT_API_BASE=https://sandbox-b2b.revolut.com/api/1.0
NEXT_PUBLIC_REVOLUT_API_TOKEN=seu_token_aqui
NEXT_PUBLIC_REVOLUT_ENV=sandbox
```

> **Nota:** Em desenvolvimento, o MSW (Mock Service Worker) irá interceptar as requisições e retornar dados mockados, então você pode deixar valores placeholder nos tokens.

### 3️⃣ Executar

```bash
npm run dev
```

Acesse: **http://localhost:3000**

## 📱 Navegação

### Páginas Disponíveis

- **/** - Dashboard principal com saldos e transações
- **/pagamentos** - Criar e gerenciar pagamentos
- **/transferencias** - Transferências entre contas
- **/cambio** - Conversão de moedas

### Funcionalidades Principais

#### 🏠 Dashboard
- Visualize saldos consolidados em todas as moedas
- Acompanhe transações recentes
- Acesse atalhos rápidos
- Veja alertas importantes
- **Auto-refresh:** Dados atualizados a cada 60 segundos

#### 💸 Pagamentos
1. Preencha o formulário ou faça upload de fatura
2. Valide IBAN automaticamente
3. Revise os dados
4. Confirme o pagamento
5. Acompanhe o status na lista

#### 🔄 Transferências
1. Selecione conta de origem
2. Selecione conta de destino
3. Informe valor e moeda
4. Revise o resumo
5. Execute a transferência

#### 💱 Câmbio
1. Veja cotações em tempo real (atualiza a cada 30s)
2. Selecione moedas de origem e destino
3. Use o swap button para inverter
4. Calcule o valor estimado
5. Execute a conversão

## 🎨 Personalização

### Alterar Tema
Clique no ícone de lua/sol no canto superior direito:
- ☀️ **Claro** - Tema light
- 🌙 **Escuro** - Tema dark
- 💻 **Sistema** - Segue preferência do OS

### Exportar Dados
Em qualquer tabela com dados, clique em **Exportar** e escolha:
- **CSV** - Para Excel/Sheets
- **JSON** - Para processamento
- **PDF** - Para impressão

## 🔑 Atalhos de Teclado

- `Esc` - Fechar modais/dropdowns
- `Tab` - Navegar entre campos
- `Enter` - Submeter formulários
- `/` - Focar busca (quando disponível)

## 🛠️ Desenvolvimento

### Estrutura de Pastas

```
frontend/src/
├── app/              # Páginas Next.js
├── components/       # Componentes React
│   ├── ui/          # Componentes base
│   ├── dashboard/   # Específicos do dashboard
│   ├── payments/    # Pagamentos
│   ├── transfers/   # Transferências
│   └── exchange/    # Câmbio
├── hooks/           # Custom hooks
├── lib/             # Utilitários e API
└── contexts/        # React contexts
```

### Comandos Úteis

```bash
# Desenvolvimento
npm run dev              # Inicia servidor dev

# Build
npm run build            # Build de produção
npm run start            # Inicia prod server

# Qualidade
npm run lint             # Verifica código
npm run test             # Executa testes
npm run test:e2e         # Testes E2E
```

## 🐛 Troubleshooting

### Problema: "MSW não está pronto"
**Solução:** Aguarde alguns segundos e recarregue a página. O MSW precisa registrar o service worker.

### Problema: "Erro ao carregar dados"
**Solução:** 
1. Verifique se o servidor backend está rodando
2. Confirme as variáveis de ambiente
3. Verifique a conexão de rede

### Problema: "Tema não persiste"
**Solução:** Limpe o localStorage e recarregue: `localStorage.clear()`

### Problema: "Componente não renderiza"
**Solução:** Verifique o console do navegador para erros específicos

## 📚 Recursos Adicionais

- **README Completo:** `frontend/README_LBB.md`
- **Changelog:** `frontend/CHANGELOG.md`
- **Resumo da Implementação:** `IMPLEMENTATION_SUMMARY.md`
- **Documentação Revolut:** https://developer.revolut.com/docs/business-api

## 💡 Dicas

### Performance
- Use auto-refresh com moderação (ajuste intervalos conforme necessário)
- Ative paginação em listas grandes
- Use skeleton loaders para melhor UX

### Segurança
- **NUNCA** commite tokens reais
- Use variáveis de ambiente
- Valide sempre no backend também

### UX
- Sempre forneça feedback visual (toasts)
- Use loading states
- Valide inputs em tempo real
- Mostre mensagens de erro claras

## 🆘 Suporte

### Problemas?
1. Consulte a documentação completa
2. Verifique os logs do console
3. Revise as configurações de ambiente
4. Entre em contato com a equipe

### Reportar Bugs
Ao reportar um bug, inclua:
- Passos para reproduzir
- Comportamento esperado vs atual
- Screenshots se aplicável
- Console logs
- Versão do navegador

---

## 🎉 Pronto para Começar!

Você agora tem tudo que precisa para usar o LunaBotBank. Explore as funcionalidades, customize conforme necessário e aproveite a integração com Revolut Business!

**Desenvolvido com ❤️ pela equipe LunaBotBank**

---

### Links Rápidos

- [Documentação Completa](./frontend/README_LBB.md)
- [Histórico de Mudanças](./frontend/CHANGELOG.md)
- [Resumo da Implementação](./IMPLEMENTATION_SUMMARY.md)
- [Revolut Business API](https://developer.revolut.com/docs/business-api)

