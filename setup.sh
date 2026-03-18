#!/bin/bash

echo "🚀 Instalando dependencias para Comas y Puntos..."

# Instalar dependencias Python
pip install --upgrade pip
pip install -r requirements.txt

# Crear directorios adicionales
mkdir -p static/sounds
mkdir -p static/images
mkdir -p logs

# Descargar sonidos (opcional)
echo "📥 Descargando recursos adicionales..."

# Crear archivo de configuración
cat > config.py << EOF
# Configuración de la aplicación
import os

class Config:
    SECRET_KEY = os.environ.get('SECRET_KEY') or 'clave-secreta-muy-segura-2024'
    SQLALCHEMY_DATABASE_URI = 'sqlite:///comas_puntos.db'
    SQLALCHEMY_TRACK_MODIFICATIONS = False
    
    # Configuración de email
    MAIL_SERVER = 'smtp.gmail.com'
    MAIL_PORT = 587
    MAIL_USE_TLS = True
    MAIL_USERNAME = os.environ.get('MAIL_USERNAME')
    MAIL_PASSWORD = os.environ.get('MAIL_PASSWORD')
    
    # Límites
    MAX_EXAMPLES_PER_USER = 100
    EXERCISES_PER_PAGE = 20
    
    # Cache
    CACHE_TYPE = 'simple'
    CACHE_DEFAULT_TIMEOUT = 300
EOF

echo "✅ Instalación completada!"
echo "📝 Para ejecutar: python app.py"
echo "🌐 Abrir en navegador: http://localhost:5000"

chmod +x setup.sh
