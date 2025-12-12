#!/bin/bash

# Script de inicio para Odontobase
echo "🚀 Iniciando Odontobase..."

# Verificar si existe el archivo .env
if [ ! -f .env ]; then
    echo "❌ Error: No se encontró el archivo .env"
    echo "📝 Copia el archivo env.example a .env y configura las variables:"
    echo "   cp env.example .env"
    echo "   nano .env"
    exit 1
fi

# Verificar si node_modules existe
if [ ! -d "node_modules" ]; then
    echo "📦 Instalando dependencias..."
    npm install
fi

# Verificar conexión a la base de datos
echo "🔍 Verificando conexión a la base de datos..."
node -e "
const pool = require('./config/conn.js');
pool.getConnection()
    .then(conn => {
        console.log('✅ Conexión a la base de datos exitosa');
        conn.release();
        process.exit(0);
    })
    .catch(err => {
        console.error('❌ Error de conexión a la base de datos:', err.message);
        process.exit(1);
    });
"

if [ $? -eq 0 ]; then
    echo "🌟 Iniciando servidor..."
    npm start
else
    echo "❌ No se pudo conectar a la base de datos. Verifica tu configuración."
    exit 1
fi
