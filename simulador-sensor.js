/**
 * Simulador de Sensor de Ruido IoT
 * Publica mensajes MQTT con valores aleatorios de decibelios
 * No requiere mosquitto_pub instalado, usa mqtt.js directamente
 */

const mqtt = require('mqtt');

// Configuración
const config = {
  broker: process.env.MQTT_BROKER || 'mqtt://test.mosquitto.org:1883',
  topic: process.env.MQTT_TOPIC || '/iot/ruido/nivel',
  minDb: 40,
  maxDb: 100,
  interval: 2000 // milisegundos
};

console.log('========================================');
console.log('  Simulador de Sensor de Ruido IoT');
console.log('========================================');
console.log(`Broker: ${config.broker}`);
console.log(`Topic: ${config.topic}`);
console.log(`Rango: ${config.minDb} - ${config.maxDb} dB`);
console.log(`Intervalo: ${config.interval / 1000} segundos`);
console.log('========================================\n');

// Conectar al broker MQTT
console.log('Conectando al broker MQTT...');
const client = mqtt.connect(config.broker);

let count = 0;
let intervalId = null;

client.on('connect', () => {
  console.log('✓ Conectado al broker MQTT\n');
  console.log('Iniciando simulación... (Ctrl+C para detener)\n');
  
  // Iniciar envío de mensajes
  intervalId = setInterval(publishMessage, config.interval);
  
  // Publicar el primer mensaje inmediatamente
  publishMessage();
});

client.on('error', (error) => {
  console.error('Error de conexión MQTT:', error.message);
});

client.on('close', () => {
  console.log('\nDesconectado del broker MQTT');
});

/**
 * Publica un mensaje con nivel de ruido aleatorio
 */
function publishMessage() {
  count++;
  
  // Generar nivel de ruido aleatorio
  const decibelios = Math.floor(Math.random() * (config.maxDb - config.minDb + 1)) + config.minDb;
  
  // Crear timestamp ISO 8601
  const timestamp = new Date().toISOString();
  
  // Crear mensaje JSON
  const mensaje = {
    decibelios: decibelios,
    timestamp: timestamp
  };
  
  // Publicar mensaje
  client.publish(config.topic, JSON.stringify(mensaje), (err) => {
    if (err) {
      console.error(`[${count}] ❌ Error al publicar:`, err.message);
    } else {
      // Determinar color según umbral
      const isHigh = decibelios > 70;
      const symbol = isHigh ? '🔴' : '🟢';
      const status = isHigh ? '(MÚSICA ACTIVADA)' : '(Normal)';
      
      console.log(`[${count}] ${symbol} ${decibelios} dB ${status} - ${timestamp}`);
    }
  });
}

// Manejo de cierre graceful
process.on('SIGINT', () => {
  console.log('\n\n🛑 Deteniendo simulador...');
  
  if (intervalId) {
    clearInterval(intervalId);
  }
  
  client.end(() => {
    console.log('✓ Simulador detenido');
    process.exit(0);
  });
});

process.on('SIGTERM', () => {
  if (intervalId) {
    clearInterval(intervalId);
  }
  client.end();
  process.exit(0);
});
