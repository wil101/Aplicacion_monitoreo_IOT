/**
 * Script de inicialización de la base de datos
 * Ejecutar con: npm run init-db
 */

require('dotenv').config();
const Database = require('./database');

const dbPath = process.env.DB_PATH || './data/iot_ruido.db';
const db = new Database(dbPath);

console.log('Base de datos inicializada correctamente');
console.log(`Ubicación: ${dbPath}`);

// Cerrar conexión después de 2 segundos
setTimeout(() => {
  db.close();
  process.exit(0);
}, 2000);
