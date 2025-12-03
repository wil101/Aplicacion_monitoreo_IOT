/**
 * Cliente MQTT para recibir mensajes del sensor de ruido
 * Se suscribe al tópico configurado y procesa los mensajes
 */

const mqtt = require('mqtt');

class MQTTClient {
  constructor(brokerUrl, topic, threshold, database) {
    this.brokerUrl = brokerUrl;
    this.topic = topic;
    this.threshold = threshold;
    this.database = database;
    this.client = null;
  }

  /**
   * Conecta al broker MQTT y se suscribe al tópico
   */
  connect() {
    console.log(`Conectando al broker MQTT: ${this.brokerUrl}`);
    
    this.client = mqtt.connect(this.brokerUrl, {
      clientId: `iot-noise-monitor-${Math.random().toString(16).slice(2, 8)}`,
      clean: true,
      reconnectPeriod: 1000,
    });

    // Evento: Conexión exitosa
    this.client.on('connect', () => {
      console.log('✓ Conectado al broker MQTT');
      
      // Suscribirse al tópico
      this.client.subscribe(this.topic, (err) => {
        if (err) {
          console.error('Error al suscribirse al tópico:', err);
        } else {
          console.log(`✓ Suscrito al tópico: ${this.topic}`);
        }
      });
    });

    // Evento: Mensaje recibido
    this.client.on('message', (topic, message) => {
      this.handleMessage(topic, message);
    });

    // Evento: Error
    this.client.on('error', (error) => {
      console.error('Error en cliente MQTT:', error);
    });

    // Evento: Desconexión
    this.client.on('close', () => {
      console.log('Desconectado del broker MQTT');
    });

    // Evento: Reconexión
    this.client.on('reconnect', () => {
      console.log('Intentando reconectar al broker MQTT...');
    });
  }

  /**
   * Procesa los mensajes recibidos del sensor
   * @param {string} topic - Tópico del mensaje
   * @param {Buffer} message - Contenido del mensaje
   */
  async handleMessage(topic, message) {
    try {
      // Parsear el mensaje JSON
      const payload = JSON.parse(message.toString());
      const { decibelios, timestamp } = payload;

      // Validar datos recibidos
      if (typeof decibelios !== 'number' || !timestamp) {
        console.error('Mensaje con formato inválido:', payload);
        return;
      }

      // Determinar si se debe activar música
      const musicaActivada = decibelios > this.threshold;

      console.log(`📊 Ruido detectado: ${decibelios} dB | Música: ${musicaActivada ? 'SÍ' : 'NO'} | ${timestamp}`);

      // Guardar en base de datos
      const recordId = await this.database.insertRecord(timestamp, decibelios, musicaActivada);
      console.log(`✓ Registro guardado con ID: ${recordId}`);

    } catch (error) {
      console.error('Error al procesar mensaje MQTT:', error);
    }
  }

  /**
   * Publica un mensaje de prueba (útil para testing)
   * @param {number} decibelios - Nivel de decibelios
   */
  publishTestMessage(decibelios) {
    const message = {
      decibelios: decibelios,
      timestamp: new Date().toISOString()
    };

    this.client.publish(this.topic, JSON.stringify(message), (err) => {
      if (err) {
        console.error('Error al publicar mensaje de prueba:', err);
      } else {
        console.log(`✓ Mensaje de prueba publicado: ${decibelios} dB`);
      }
    });
  }

  /**
   * Desconecta del broker MQTT
   */
  disconnect() {
    if (this.client) {
      this.client.end();
    }
  }
}

module.exports = MQTTClient;
