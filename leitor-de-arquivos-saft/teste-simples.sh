#!/bin/bash

# Script de teste simples - Upload SAF-T (SEM AUTENTICAÇÃO)

echo "🚀 Testando upload do arquivo SAF-T..."
echo "📁 Arquivo: SAFTPT1_04_01_516562240_20250701_20250731.xml"
echo "🏢 Empresa: INST (Instituto AreLuna)"
echo "📅 Período: 2025-07"
echo ""

curl -X POST http://localhost:3004/api/saft/import \
  -F "file=@SAFTPT1_04_01_516562240_20250701_20250731.xml" \
  -F "companyCode=INST" \
  -F "periodLabel=2025-07" \
  | python3 -m json.tool

echo ""
echo "✅ Teste concluído!"
echo ""
echo "💡 Dica: Veja o resultado completo acima"
echo "🌐 Interface web: http://localhost:3004"

