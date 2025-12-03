/**
 * Módulo de configuración de la base de datos SQLite
 * Maneja la conexión y operaciones CRUD para registros de ruido
 */

const sqlite3 = require('sqlite3').verbose();
const path = require('path');
const fs = require('fs');

class Database {
  constructor(dbPath) {
    // Crear directorio data si no existe
    const dir = path.dirname(dbPath);
    if (!fs.existsSync(dir)) {
      fs.mkdirSync(dir, { recursive: true });
    }

    this.db = new sqlite3.Database(dbPath, (err) => {
      if (err) {
        console.error('Error al conectar con la base de datos:', err.message);
      } else {
        console.log('✓ Conexión exitosa a la base de datos SQLite');
      }
    });

    this.initializeDatabase();
  }

  /**
   * Inicializa la estructura de la base de datos
   * Crea la tabla de registros de ruido si no existe
   */
  initializeDatabase() {
    const createTableSQL = `
      CREATE TABLE IF NOT EXISTS registros_ruido (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        timestamp TEXT NOT NULL,
        decibelios REAL NOT NULL,
        musica_activada BOOLEAN NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
      )
    `;

    this.db.run(createTableSQL, (err) => {
      if (err) {
        console.error('Error al crear la tabla:', err.message);
      } else {
        console.log('✓ Tabla registros_ruido inicializada correctamente');
      }
    });
  }

  /**
   * Inserta un nuevo registro de ruido en la base de datos
   * @param {string} timestamp - Timestamp en formato ISO
   * @param {number} decibelios - Nivel de ruido en decibelios
   * @param {boolean} musicaActivada - Si se activó música relajante
   * @returns {Promise} Promesa que resuelve con el ID del registro insertado
   */
  insertRecord(timestamp, decibelios, musicaActivada) {
    return new Promise((resolve, reject) => {
      const sql = `
        INSERT INTO registros_ruido (timestamp, decibelios, musica_activada)
        VALUES (?, ?, ?)
      `;

      this.db.run(sql, [timestamp, decibelios, musicaActivada ? 1 : 0], function(err) {
        if (err) {
          reject(err);
        } else {
          resolve(this.lastID);
        }
      });
    });
  }

  /**
   * Obtiene los últimos N registros ordenados por fecha
   * @param {number} limit - Cantidad de registros a obtener
   * @returns {Promise} Promesa que resuelve con array de registros
   */
  getLatestRecords(limit = 50) {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT id, timestamp, decibelios, musica_activada, created_at
        FROM registros_ruido
        ORDER BY created_at DESC
        LIMIT ?
      `;

      this.db.all(sql, [limit], (err, rows) => {
        if (err) {
          reject(err);
        } else {
          // Convertir el campo booleano
          const records = rows.map(row => ({
            ...row,
            musica_activada: Boolean(row.musica_activada)
          }));
          resolve(records);
        }
      });
    });
  }

  /**
   * Obtiene estadísticas generales de los registros
   * @returns {Promise} Promesa que resuelve con objeto de estadísticas
   */
  getStatistics() {
    return new Promise((resolve, reject) => {
      const sql = `
        SELECT 
          COUNT(*) as total_registros,
          AVG(decibelios) as promedio_db,
          MAX(decibelios) as max_db,
          MIN(decibelios) as min_db,
          SUM(CASE WHEN musica_activada = 1 THEN 1 ELSE 0 END) as veces_activada
        FROM registros_ruido
      `;

      this.db.get(sql, [], (err, row) => {
        if (err) {
          reject(err);
        } else {
          resolve(row);
        }
      });
    });
  }

  /**
   * Cierra la conexión con la base de datos
   */
  close() {
    this.db.close((err) => {
      if (err) {
        console.error('Error al cerrar la base de datos:', err.message);
      } else {
        console.log('✓ Conexión a base de datos cerrada');
      }
    });
  }
}

module.exports = Database;
