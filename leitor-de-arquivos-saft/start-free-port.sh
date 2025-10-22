#!/bin/bash

# Script para iniciar o servidor em uma porta livre

echo "🔍 Procurando porta livre..."

# Função para verificar se porta está livre
is_port_free() {
    ! lsof -Pi :$1 -sTCP:LISTEN -t >/dev/null 2>&1
}

# Tentar portas de 3000 a 3100
for port in {3000..3100}; do
    if is_port_free $port; then
        echo "✅ Porta $port está livre!"
        export PORT=$port
        
        echo ""
        echo "🚀 Iniciando servidor na porta $port..."
        echo "🌐 URL: http://localhost:$port"
        echo ""
        
        # Iniciar servidor
        npm run dev
        exit 0
    fi
done

echo "❌ Nenhuma porta livre encontrada entre 3000-3100"
exit 1

