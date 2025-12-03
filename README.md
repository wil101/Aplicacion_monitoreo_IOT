# 🔊 Monitor de Ruido IoT - Capa de Aplicación

Sistema de monitoreo de niveles de ruido con arquitectura IoT completa, incluyendo servidor MQTT, base de datos SQLite y visualización web en tiempo real.

## 📋 Descripción del Proyecto

Este proyecto implementa la **capa de aplicación** de un sistema IoT para monitoreo de ruido ambiental. El sistema:

- Recibe datos de un sensor de ruido a través de MQTT
- Almacena los registros en una base de datos SQLite
- Presenta una interfaz web con visualización en tiempo real
- Muestra gráficos históricos de niveles de decibelios
- Indica cuándo se activó música relajante (cuando se supera el umbral)

## 🏗️ Arquitectura

```
┌─────────────────────────────────────────────────┐
│         Capa de Percepción (Sensor)             │
│      Sensor de Ruido → Reproduce Música         │
└───────────────────┬─────────────────────────────┘
                    │ MQTT
                    ▼
┌─────────────────────────────────────────────────┐
│          Capa de Aplicación (Este Proyecto)     │
│  ┌──────────────┐  ┌──────────────┐            │
│  │ Broker MQTT  │  │  Servidor    │            │
│  │  (Mosquitto) │  │   Express    │            │
│  └──────┬───────┘  └──────┬───────┘            │
│         │                 │                     │
│         ▼                 ▼                     │
│  ┌──────────────┐  ┌──────────────┐            │
│  │ Base de Datos│  │  Interfaz    │            │
│  │   (SQLite)   │  │     Web      │            │
│  └──────────────┘  └──────────────┘            │
└─────────────────────────────────────────────────┘
```

## 📁 Estructura del Proyecto

```
Aplicacion IOT/
├── src/
│   ├── server.js                 # Servidor principal Express
│   ├── database/
│   │   ├── database.js           # Clase para manejo de SQLite
│   │   └── init.js               # Script de inicialización DB
│   └── mqtt/
│       └── mqttClient.js         # Cliente MQTT
├── public/
│   ├── index.html                # Interfaz web principal
│   ├── css/
│   │   └── styles.css            # Estilos de la interfaz
│   └── js/
│       └── app.js                # Lógica del cliente web
├── data/
│   └── iot_ruido.db              # Base de datos SQLite (generada)
├── .env                          # Variables de entorno
├── .gitignore                    # Archivos ignorados por Git
├── package.json                  # Dependencias del proyecto
└── README.md                     # Este archivo
```

## 🚀 Instalación y Configuración

### Prerrequisitos

- **Node.js** v14 o superior
- **npm** (incluido con Node.js)
- **Mosquitto** (broker MQTT)

### 1. Instalar Node.js

Si no tienes Node.js instalado:

**Windows:**
```powershell
# Descargar desde https://nodejs.org/
# O usar chocolatey:
choco install nodejs
```

### 2. Instalar Mosquitto (Broker MQTT)

**Windows:**
```powershell
# Opción 1: Descargar desde https://mosquitto.org/download/
# Opción 2: Usar chocolatey:
choco install mosquitto

# Verificar instalación
mosquitto -v
```

**Iniciar Mosquitto:**
```powershell
# Iniciar el servicio
net start mosquitto

# O ejecutar directamente (en una terminal separada):
mosquitto -v
```

### 3. Instalar Dependencias del Proyecto

```powershell
# Navegar a la carpeta del proyecto
cd "c:\Users\wilmar\Desktop\Aplicacion IOT"

# Instalar dependencias
npm install
```

### 4. Configuración

El archivo `.env` ya está configurado con valores predeterminados:

```env
PORT=3000                          # Puerto del servidor web
MQTT_BROKER=mqtt://localhost:1883  # Dirección del broker MQTT
MQTT_TOPIC=/iot/ruido/nivel        # Tópico MQTT
NOISE_THRESHOLD=70                 # Umbral de ruido en dB
DB_PATH=./data/iot_ruido.db        # Ruta de la base de datos
```

Puedes modificar estos valores según tus necesidades.

### 5. Inicializar Base de Datos

```powershell
npm run init-db
```

## ▶️ Ejecución

### Paso 1: Iniciar Mosquitto (si no está como servicio)

En una terminal:
```powershell
mosquitto -v
```

### Paso 2: Iniciar la Aplicación

En otra terminal:
```powershell
npm start
```

O para desarrollo con auto-reinicio:
```powershell
npm run dev
```

Deberías ver:
```
========================================
🚀 Servidor IoT Noise Monitor iniciado
========================================
📡 Servidor web: http://localhost:3000
📊 Base de datos: ./data/iot_ruido.db
🔊 Umbral de ruido: 70 dB
📨 Tópico MQTT: /iot/ruido/nivel
========================================
```

### Paso 3: Acceder a la Interfaz Web

Abre tu navegador en: **http://localhost:3000**

## 📡 Uso con el Sensor (Capa de Percepción)

### Formato de Mensajes MQTT

El sensor debe publicar mensajes JSON en el tópico `/iot/ruido/nivel`:

```json
{
  "decibelios": 75.5,
  "timestamp": "2025-12-02T10:30:45.123Z"
}
```

**Campos:**
- `decibelios` (número): Nivel de ruido medido
- `timestamp` (string): Fecha/hora en formato ISO 8601

### Ejemplo de Publicación con Mosquitto

Para pruebas, puedes publicar mensajes manualmente:

```powershell
# Mensaje con ruido alto (activa música)
mosquitto_pub -h localhost -t /iot/ruido/nivel -m "{\"decibelios\": 85, \"timestamp\": \"2025-12-02T10:30:00.000Z\"}"

# Mensaje con ruido normal
mosquitto_pub -h localhost -t /iot/ruido/nivel -m "{\"decibelios\": 55, \"timestamp\": \"2025-12-02T10:31:00.000Z\"}"
```

### Pruebas desde la Interfaz Web

La interfaz incluye un **Panel de Pruebas** donde puedes:
1. Ingresar un valor de decibelios
2. Hacer clic en "Enviar Mensaje de Prueba"
3. Ver el resultado inmediatamente en la tabla y gráfico

## 🎯 Funcionalidades

### API REST

- **GET /api/records** - Obtiene últimos registros
  ```
  Query params: ?limit=50 (opcional)
  ```

- **GET /api/statistics** - Obtiene estadísticas generales
  ```json
  {
    "total_registros": 150,
    "promedio_db": 68.5,
    "max_db": 95.2,
    "min_db": 45.0,
    "veces_activada": 23
  }
  ```

- **GET /api/config** - Obtiene configuración del sistema

- **POST /api/test** - Envía mensaje de prueba
  ```json
  {
    "decibelios": 75
  }
  ```

### Interfaz Web

1. **Panel de Estadísticas**
   - Total de registros
   - Promedio de decibelios
   - Veces que se activó música
   - Umbral configurado

2. **Gráfico de Líneas**
   - Muestra últimos 30 registros
   - Línea de umbral
   - Actualización automática cada 5 segundos

3. **Tabla de Registros**
   - Últimos 50 registros
   - Indicadores visuales (colores, badges)
   - Botón de actualización manual

4. **Panel de Pruebas**
   - Envío de mensajes de prueba
   - Útil para desarrollo y demostración

## 🗄️ Base de Datos

### Esquema de la Tabla `registros_ruido`

| Campo           | Tipo    | Descripción                          |
|-----------------|---------|--------------------------------------|
| id              | INTEGER | ID autoincremental (Primary Key)     |
| timestamp       | TEXT    | Timestamp del sensor (ISO 8601)      |
| decibelios      | REAL    | Nivel de ruido en decibelios         |
| musica_activada | BOOLEAN | Si se activó música (1=Sí, 0=No)     |
| created_at      | DATETIME| Fecha de inserción en BD             |

### Consultar la Base de Datos

```powershell
# Instalar sqlite3 CLI (si no lo tienes)
# Windows: descargar desde https://www.sqlite.org/download.html

# Abrir la base de datos
sqlite3 data/iot_ruido.db

# Consultas de ejemplo
SELECT * FROM registros_ruido ORDER BY created_at DESC LIMIT 10;
SELECT AVG(decibelios) FROM registros_ruido;
SELECT COUNT(*) FROM registros_ruido WHERE musica_activada = 1;
```

## 🔧 Comandos Disponibles

```powershell
npm start       # Inicia el servidor
npm run dev     # Inicia con nodemon (auto-reinicio)
npm run init-db # Inicializa la base de datos
```

## 🛠️ Tecnologías Utilizadas

- **Backend:**
  - Node.js
  - Express.js
  - mqtt.js (cliente MQTT)
  - sqlite3 (base de datos)
  - dotenv (variables de entorno)

- **Frontend:**
  - HTML5
  - CSS3
  - JavaScript (Vanilla)
  - Chart.js (gráficos)

- **Infraestructura:**
  - Mosquitto (broker MQTT)
  - SQLite (base de datos)

## 📚 Conceptos Académicos IoT

Este proyecto demuestra:

1. **Arquitectura en Capas:**
   - Capa de Percepción: Sensor de ruido
   - Capa de Red: Protocolo MQTT
   - Capa de Aplicación: Este sistema

2. **Protocolo MQTT:**
   - Patrón Publisher/Subscriber
   - Topics y mensajes
   - QoS (Quality of Service)

3. **Persistencia de Datos:**
   - Almacenamiento estructurado
   - Consultas y estadísticas
   - Histórico de eventos

4. **Visualización en Tiempo Real:**
   - Actualización automática
   - Gráficos dinámicos
   - Dashboard interactivo

## 🐛 Solución de Problemas

### Error: ECONNREFUSED al conectar a MQTT

**Causa:** Mosquitto no está corriendo

**Solución:**
```powershell
# Verificar si Mosquitto está corriendo
tasklist | findstr mosquitto

# Iniciar Mosquitto
net start mosquitto
# O
mosquitto -v
```

### Error: Cannot find module 'xxx'

**Causa:** Dependencias no instaladas

**Solución:**
```powershell
npm install
```

### La interfaz no muestra datos

**Causa:** El servidor no está recibiendo mensajes MQTT

**Solución:**
1. Verificar que Mosquitto esté corriendo
2. Usar el Panel de Pruebas en la interfaz web
3. Verificar que el tópico MQTT sea correcto

### Puerto 3000 ya en uso

**Solución:**
```powershell
# Cambiar el puerto en .env
PORT=3001

# O detener el proceso en el puerto 3000
netstat -ano | findstr :3000
taskkill /PID <PID> /F
```

## 📝 Notas para el Proyecto Académico

- Todo el código está **comentado** para fines educativos
- Estructura **modular** para fácil comprensión
- Uso de **promesas** y **async/await** (JavaScript moderno)
- **Separación de responsabilidades** (MVC simplificado)
- **API RESTful** bien estructurada
- **Manejo de errores** implementado

## 📄 Licencia

MIT License - Proyecto académico para fines educativos

## 👨‍💻 Autor

Proyecto desarrollado para la materia de Internet de las Cosas (IoT)

---

**Última actualización:** Diciembre 2, 2025
