# Leitor de Arquivos SAF-T

## Descrição
Este diretório contém ferramentas e utilitários para leitura, processamento e análise de arquivos SAF-T (Standard Audit File for Tax) do Grupo AreLuna.

## Objetivo
Centralizar todas as funcionalidades relacionadas ao processamento de ficheiros SAF-T, incluindo:
- Parsing e validação de arquivos XML
- Extração de dados fiscais
- Análise de conformidade
- Relatórios de importação
- Utilitários de conversão

## Estrutura
```
leitor-de-arquivos-saft/
├── README.md              # Este arquivo
├── parsers/               # Módulos de parsing XML
├── validators/            # Validadores SAF-T
├── extractors/            # Extratores de dados
├── reports/               # Geradores de relatórios
├── utils/                 # Utilitários auxiliares
├── tests/                 # Testes unitários
├── samples/               # Arquivos SAF-T de exemplo
└── docs/                  # Documentação técnica
```

## Tecnologias
- Node.js/TypeScript
- XML Parsing (fast-xml-parser)
- Validação de esquemas
- Processamento assíncrono

## Uso
Este módulo será integrado com o sistema de gestão de IVA do Grupo AreLuna para automatizar o processamento de declarações fiscais mensais.

---
*Criado em: $(date)*
*Grupo AreLuna - Sistema de Gestão Fiscal*