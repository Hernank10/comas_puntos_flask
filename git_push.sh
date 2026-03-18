#!/bin/bash

echo "🚀 Subiendo Comas y Puntos a GitHub"
echo "==================================="

# Verificar si estamos en un repo git
if [ ! -d ".git" ]; then
    echo "📦 Inicializando repositorio..."
    git init
fi

# Agregar archivos
echo "📦 Agregando archivos..."
git add .

# Hacer commit
echo "💾 Haciendo commit..."
git commit -m "Initial commit: Comas y Puntos aplicación educativa"

# Configurar remote
echo "🔗 Configurando remote..."
git remote add origin https://github.com/Hernank10/comas_puntos_flask.git 2>/dev/null || git remote set-url origin https://github.com/Hernank10/comas_puntos_flask.git

# Cambiar a main
git branch -M main

# Subir
echo "📤 Subiendo a GitHub..."
git push -u origin main

if [ $? -eq 0 ]; then
    echo "✅ ¡Subido exitosamente!"
    echo "📎 URL: https://github.com/Hernank10/comas_puntos_flask"
else
    echo "❌ Error al subir"
    echo ""
    echo "Posibles soluciones:"
    echo "1. Usar token en lugar de contraseña:"
    echo "   https://github.com/settings/tokens"
    echo ""
    echo "2. Verificar que el repositorio no existe ya:"
    echo "   gh repo delete Hernank10/comas_puntos_flask"
    echo ""
    echo "3. Usar GitHub CLI:"
    echo "   gh auth login"
    echo "   gh repo create Hernank10/comas_puntos_flask --public --source=. --remote=origin --push"
fi
