# QR Code Generator - Grupo AreLuna

Sistema unificado de geração de QR Codes para catalogação de ativos do Grupo AreLuna, com base de dados integrada no Supabase.

## 🚀 Funcionalidades

### Geração de QR Codes
- **4 Categorias de Itens**: Geral, Veículos, Computadores, Mobile
- **Campos Específicos**: Cada categoria possui campos customizados
- **Empresa Obrigatória**: Dropdown com todas as empresas do grupo
- **UUID Único**: Cada QR Code possui identificador único
- **Download PNG**: Exportação em alta qualidade
- **Impressão Direta**: Interface otimizada para impressão

### Base de Dados (Supabase)
- **Armazenamento Automático**: Todos os QR Codes são salvos automaticamente
- **Interface Spreadsheet**: Visualização em formato tabela
- **Filtros Avançados**: Por categoria, empresa, data
- **Estatísticas**: Dashboard com métricas em tempo real
- **Exportação CSV**: Download completo dos dados
- **Busca**: Pesquisa por nome, modelo, empresa, responsável

## 📱 Geradores Disponíveis

### 1. Gerador Geral (`/qr-generator`)
- Para todos os tipos de equipamentos
- Campos básicos: nome, empresa, categoria, localização
- Upload de arquivos e documentos

### 2. Veículos (`/vehicles`)
- Matrícula, VIN, marca, modelo
- Especificações técnicas: combustível, cilindrada, potência
- Dados de seguro e inspeção
- Condutor habitual

### 3. Computadores (`/computers`)
- Hardware: CPU, RAM, armazenamento, GPU
- Software: Sistema operativo
- Rede: Endereço MAC
- Gestão: Asset Tag, utilizador, garantia

### 4. Telemóveis & SIM (`/mobile`)
- **Smartphones/Tablets**: IMEI, marca, modelo, capacidade
- **Cartões SIM**: ICCID, operadora, PIN/PUK, plano
- Alternância automática entre formulários

## 🛠 Instalação e Execução

### Pré-requisitos
- Node.js >= 16.0.0
- npm ou yarn

### Instalação
```bash
cd QR-Code-Generator
npm install
```

### Execução
```bash
# Modo desenvolvimento (com nodemon)
npm run dev

# Modo produção
npm start
```

O servidor estará disponível em: **http://localhost:3001**

## 📂 Estrutura do Projeto

```
QR-Code-Generator/
├── server.js              # Servidor Express principal
├── package.json           # Dependências e scripts
├── README.md              # Esta documentação
└── public/                # Arquivos estáticos
    ├── index.html         # Página inicial
    ├── qr-generator-enhanced.html    # Gerador geral
    ├── qr-generator-vehicles.html    # Gerador de veículos
    ├── qr-generator-computers.html   # Gerador de computadores
    ├── qr-generator-mobile.html      # Gerador mobile/SIM
    └── item-detail.html              # Página de detalhes do item
```

## 🌐 Rotas Disponíveis

### Páginas Principais
- `/` - Página inicial (redireciona para `/qr-generator`)
- `/qr-generator` - Gerador geral
- `/vehicles` - Gerador de veículos
- `/computers` - Gerador de computadores
- `/mobile` - Gerador de telemóveis e SIM

### Páginas de Destino (QR Codes)
- `/patrimonio/:id` - Detalhes de item geral
- `/vehicle/:id` - Detalhes de veículo
- `/computer/:id` - Detalhes de computador
- `/mobile/:id` - Detalhes de dispositivo móvel

### API Endpoints
- `GET /api/item/:id` - Obter dados de um item
- `POST /api/item` - Criar novo item

## 🔧 Configuração

### Variáveis de Ambiente
```bash
PORT=3001                    # Porta do servidor (padrão: 3001)
NODE_ENV=development         # Ambiente de execução
```

### Dependências Principais
- **Express** - Framework web
- **Helmet** - Segurança HTTP
- **CORS** - Cross-Origin Resource Sharing
- **Morgan** - Logging de requisições
- **Compression** - Compressão gzip

## 📋 Funcionalidades

### Geração de QR Codes
- Biblioteca QRCode.js integrada
- URLs únicas para cada item
- Dados estruturados em JSON
- Códigos de correção de erro

### Validação de Dados
- Campos obrigatórios por tipo
- Validação em tempo real
- Feedback visual de erros
- Preview instantâneo

### Upload de Arquivos
- Drag & drop interface
- Múltiplos formatos suportados
- Validação de tamanho (máx. 5MB)
- Preview de arquivos carregados

### Impressão e Download
- Download em PNG de alta qualidade
- Impressão de etiquetas formatadas
- Informações do item incluídas

## 🎨 Interface

### Design System
- **Tailwind CSS** para estilização
- **Font Awesome** para ícones
- **Gradientes AreLuna** (azul → âmbar)
- **Glass morphism** effects
- **Responsivo** para mobile e desktop

### Cores Principais
- Azul: `#1e40af` → `#3b82f6`
- Âmbar: `#f59e0b` → `#fbbf24`
- Verde: `#10b981` → `#34d399`
- Roxo: `#8b5cf6` → `#a78bfa`

## 🔒 Segurança

### Middleware de Segurança
- **Helmet.js** para headers de segurança
- **CORS** configurado
- **CSP** (Content Security Policy)
- Validação de entrada de dados

### Boas Práticas
- Sanitização de inputs
- Tratamento de erros
- Logs de segurança
- Rate limiting (recomendado para produção)

## 📊 Monitorização

### Logs
- Requisições HTTP (Morgan)
- Erros do servidor
- Status de inicialização

### Métricas
- Uptime do servidor
- Status de saúde
- Estatísticas de uso

## 🚀 Deploy

### Desenvolvimento Local
```bash
npm run dev
```

### Produção
```bash
npm start
```

### Docker (Opcional)
```dockerfile
FROM node:16-alpine
WORKDIR /app
COPY package*.json ./
RUN npm ci --only=production
COPY . .
EXPOSE 3001
CMD ["npm", "start"]
```

## 📝 Changelog

### v1.0.0 (2024-01-20)
- ✅ Servidor Express dedicado
- ✅ 4 geradores especializados
- ✅ Formulários dinâmicos
- ✅ Sistema de validação
- ✅ Preview em tempo real
- ✅ Upload de arquivos
- ✅ Formatação portuguesa
- ✅ Interface responsiva

## 🤝 Contribuição

1. Fork o projeto
2. Crie uma branch para sua feature (`git checkout -b feature/AmazingFeature`)
3. Commit suas mudanças (`git commit -m 'Add some AmazingFeature'`)
4. Push para a branch (`git push origin feature/AmazingFeature`)
5. Abra um Pull Request

## 📄 Licença

Este projeto está licenciado sob a Licença MIT - veja o arquivo [LICENSE](LICENSE) para detalhes.

## 👥 Equipa

- **Grupo AreLuna** - Desenvolvimento e manutenção
- **OmniLuner** - Agente de desenvolvimento

## 📞 Suporte

Para suporte técnico ou questões sobre o sistema:
- Email: suporte@areluna.pt
- Documentação: Este README
- Issues: GitHub Issues (se aplicável)

---

**© 2024 Grupo AreLuna - Sistema de Geração de QR Code para Inventário Patrimonial**