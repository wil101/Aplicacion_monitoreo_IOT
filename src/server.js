/**
 * Servidor principal de la aplicación IoT
 * Integra Express, MQTT y base de datos SQLite
 */

require('dotenv').config();
const express = require('express');
const path = require('path');
const cors = require('cors');
const Database = require('./database/database');
const MQTTClient = require('./mqtt/mqttClient');

// Configuración desde variables de entorno
const PORT = process.env.PORT || 3000;
const MQTT_BROKER = process.env.MQTT_BROKER || 'mqtt://localhost:1883';
const MQTT_TOPIC = process.env.MQTT_TOPIC || '/iot/ruido/nivel';
const NOISE_THRESHOLD = parseFloat(process.env.NOISE_THRESHOLD) || 70;
const DB_PATH = process.env.DB_PATH || './data/iot_ruido.db';

// Inicializar componentes
const app = express();
const database = new Database(DB_PATH);
const mqttClient = new MQTTClient(MQTT_BROKER, MQTT_TOPIC, NOISE_THRESHOLD, database);

// Middleware
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, '../public')));

// ===== RUTAS API =====

/**
 * GET /api/records
 * Obtiene los últimos registros de ruido
 */
app.get('/api/records', async (req, res) => {
  try {
    const limit = parseInt(req.query.limit) || 50;
    const records = await database.getLatestRecords(limit);
    
    res.json({
      success: true,
      count: records.length,
      data: records
    });
  } catch (error) {
    console.error('Error al obtener registros:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener registros de la base de datos'
    });
  }
});

/**
 * GET /api/statistics
 * Obtiene estadísticas generales
 */
app.get('/api/statistics', async (req, res) => {
  try {
    const stats = await database.getStatistics();
    
    res.json({
      success: true,
      data: stats
    });
  } catch (error) {
    console.error('Error al obtener estadísticas:', error);
    res.status(500).json({
      success: false,
      message: 'Error al obtener estadísticas'
    });
  }
});

/**
 * GET /api/config
 * Obtiene la configuración actual del sistema
 */
app.get('/api/config', (req, res) => {
  res.json({
    success: true,
    data: {
      threshold: NOISE_THRESHOLD,
      topic: MQTT_TOPIC,
      broker: MQTT_BROKER
    }
  });
});

/**
 * POST /api/test
 * Publica un mensaje de prueba en MQTT (útil para desarrollo)
 */
app.post('/api/test', (req, res) => {
  const { decibelios } = req.body;
  
  if (typeof decibelios !== 'number') {
    return res.status(400).json({
      success: false,
      message: 'Decibelios debe ser un número'
    });
  }

  mqttClient.publishTestMessage(decibelios);
  
  res.json({
    success: true,
    message: 'Mensaje de prueba publicado',
    data: { decibelios }
  });
});

/**
 * GET /
 * Sirve la interfaz web principal
 */
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, '../public/index.html'));
});

// ===== INICIALIZACIÓN =====

/**
 * Inicia el servidor y conecta los componentes
 */
function startServer() {
  // Conectar al broker MQTT
  mqttClient.connect();

  // Iniciar servidor Express
  app.listen(PORT, () => {
    console.log('\n========================================');
    console.log('🚀 Servidor IoT Noise Monitor iniciado');
    console.log('========================================');
    console.log(`📡 Servidor web: http://localhost:${PORT}`);
    console.log(`📊 Base de datos: ${DB_PATH}`);
    console.log(`🔊 Umbral de ruido: ${NOISE_THRESHOLD} dB`);
    console.log(`📨 Tópico MQTT: ${MQTT_TOPIC}`);
    console.log('========================================\n');
  });
}

// Manejo de cierre graceful
process.on('SIGINT', () => {
  console.log('\n\n🛑 Cerrando aplicación...');
  mqttClient.disconnect();
  database.close();
  process.exit(0);
});

process.on('SIGTERM', () => {
  console.log('\n\n🛑 Cerrando aplicación...');
  mqttClient.disconnect();
  database.close();
  process.exit(0);
});

// Iniciar servidor
startServer();

module.exports = app;
