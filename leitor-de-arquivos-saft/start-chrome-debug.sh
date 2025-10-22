#!/bin/bash

# Script para iniciar Chrome com Remote Debugging para MCP

echo "🌐 Iniciando Chrome com Remote Debugging..."

# Porta para remote debugging
PORT=9222

# Verificar se já existe uma instância rodando
if lsof -Pi :$PORT -sTCP:LISTEN -t >/dev/null ; then
    echo "⚠️  Chrome já está rodando na porta $PORT"
    echo "Fechando instância existente..."
    pkill -f "Chrome.*remote-debugging-port=$PORT"
    sleep 2
fi

# URL para abrir
URL="http://localhost:4001/test-results.html"

# Iniciar Chrome com remote debugging
echo "🚀 Abrindo Chrome com debugging na porta $PORT..."
echo "📄 URL: $URL"

# macOS - Google Chrome
/Applications/Google\ Chrome.app/Contents/MacOS/Google\ Chrome \
  --remote-debugging-port=$PORT \
  --user-data-dir=/tmp/chrome-debug-profile \
  "$URL" &

sleep 3

echo ""
echo "✅ Chrome iniciado!"
echo ""
echo "📋 Informações:"
echo "   Remote Debugging: http://localhost:$PORT"
echo "   Página aberta: $URL"
echo ""
echo "💡 Agora o MCP Chrome DevTools pode se conectar automaticamente!"
echo ""


