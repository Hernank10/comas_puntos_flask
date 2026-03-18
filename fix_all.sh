#!/bin/bash

echo "🔧 Arreglando estructura y subiendo a GitHub"
echo "============================================"

# Paso 1: Mostrar estructura actual
echo "📁 Estructura actual:"
pwd
ls -la

# Paso 2: Mover archivos de la subcarpeta
if [ -d "comas_puntos_flask" ]; then
    echo "📂 Moviendo archivos de la subcarpeta..."
    mv comas_puntos_flask/* . 2>/dev/null
    mv comas_puntos_flask/.* . 2>/dev/null
    
    # Paso 3: Eliminar subcarpeta vacía
    echo "🗑️ Eliminando subcarpeta vacía..."
    rmdir comas_puntos_flask
fi

# Paso 4: Eliminar git anterior
if [ -d ".git" ]; then
    echo "🧹 Eliminando git anterior..."
    rm -rf .git
fi

# Paso 5: Eliminar entorno virtual si existe
if [ -d "venv" ]; then
    echo "🧹 Eliminando entorno virtual..."
    rm -rf venv
fi

# Paso 6: Crear nuevo .gitignore
echo "📝 Creando .gitignore..."
cat > .gitignore << 'EOL'
# Entornos virtuales
venv/
env/
__pycache__/
*.py[cod]
*.db
*.sqlite
*.log
.DS_Store
.vscode/
.idea/
instance/
logs/
*.bak
EOL

# Paso 7: Inicializar git
echo "📦 Inicializando git..."
git init
git branch -m main

# Paso 8: Agregar archivos
echo "📦 Agregando archivos..."
git add .

# Paso 9: Mostrar qué se agregó
echo "📋 Archivos preparados:"
git status --short

# Paso 10: Hacer commit
echo "💾 Haciendo commit..."
git commit -m "Initial commit: Comas y Puntos aplicación educativa"

# Paso 11: Configurar remote
echo "🔗 Configurando remote GitHub..."
git remote add origin https://github.com/Hernank10/comas_puntos_flask.git

echo ""
echo "✅ Estructura arreglada y git configurado"
echo ""
echo "Archivos en el proyecto:"
find . -type f -not -path "*/\.*" | sort
echo ""
echo "Para subir a GitHub ejecuta:"
echo "  git push -u origin main"
echo ""
echo "O con GitHub CLI:"
echo "  gh repo create Hernank10/comas_puntos_flask --public --source=. --remote=origin --push"
