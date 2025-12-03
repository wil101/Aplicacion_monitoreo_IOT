/**
 * Aplicación cliente para visualización de datos IoT
 * Maneja la actualización en tiempo real de estadísticas y gráficos
 */

// Configuración
const API_BASE_URL = window.location.origin;
const UPDATE_INTERVAL = 5000; // 5 segundos
let noiseChart = null;
let updateTimer = null;

// ===== INICIALIZACIÓN =====

document.addEventListener('DOMContentLoaded', () => {
  console.log('🚀 Aplicación IoT iniciada');
  
  initializeChart();
  loadConfiguration();
  loadData();
  
  // Configurar actualización automática
  startAutoUpdate();
  
  // Event listeners
  document.getElementById('refreshBtn').addEventListener('click', loadData);
  document.getElementById('sendTestBtn').addEventListener('click', sendTestMessage);
});

// ===== CONFIGURACIÓN =====

/**
 * Carga la configuración del servidor
 */
async function loadConfiguration() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/config`);
    const result = await response.json();
    
    if (result.success) {
      document.getElementById('threshold').textContent = result.data.threshold;
    }
  } catch (error) {
    console.error('Error al cargar configuración:', error);
  }
}

// ===== CARGA DE DATOS =====

/**
 * Carga todos los datos (estadísticas y registros)
 */
async function loadData() {
  await Promise.all([
    loadStatistics(),
    loadRecords()
  ]);
  
  updateLastUpdateTime();
}

/**
 * Carga y muestra las estadísticas generales
 */
async function loadStatistics() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/statistics`);
    const result = await response.json();
    
    if (result.success) {
      const stats = result.data;
      
      document.getElementById('totalRecords').textContent = stats.total_registros || 0;
      document.getElementById('avgDb').textContent = stats.promedio_db 
        ? stats.promedio_db.toFixed(1) 
        : '0.0';
      document.getElementById('musicActivated').textContent = stats.veces_activada || 0;
    }
  } catch (error) {
    console.error('Error al cargar estadísticas:', error);
  }
}

/**
 * Carga y muestra los registros recientes
 */
async function loadRecords() {
  try {
    const response = await fetch(`${API_BASE_URL}/api/records?limit=50`);
    const result = await response.json();
    
    if (result.success) {
      displayRecords(result.data);
      updateChart(result.data);
    }
  } catch (error) {
    console.error('Error al cargar registros:', error);
    displayError();
  }
}

/**
 * Muestra los registros en la tabla
 */
function displayRecords(records) {
  const tbody = document.getElementById('recordsBody');
  
  if (records.length === 0) {
    tbody.innerHTML = '<tr><td colspan="5" class="loading">No hay registros disponibles</td></tr>';
    return;
  }
  
  tbody.innerHTML = records.map(record => {
    const isHigh = record.decibelios > parseFloat(document.getElementById('threshold').textContent);
    
    return `
      <tr>
        <td>${record.id}</td>
        <td>${formatTimestamp(record.timestamp)}</td>
        <td class="${isHigh ? 'db-high' : 'db-normal'}">
          ${record.decibelios.toFixed(1)} dB
        </td>
        <td>
          <span class="badge ${record.musica_activada ? 'badge-yes' : 'badge-no'}">
            ${record.musica_activada ? 'SÍ' : 'NO'}
          </span>
        </td>
        <td>${formatDate(record.created_at)}</td>
      </tr>
    `;
  }).join('');
}

/**
 * Muestra mensaje de error en la tabla
 */
function displayError() {
  const tbody = document.getElementById('recordsBody');
  tbody.innerHTML = '<tr><td colspan="5" class="loading">Error al cargar datos. Intente nuevamente.</td></tr>';
}

// ===== GRÁFICO =====

/**
 * Inicializa el gráfico de Chart.js
 */
function initializeChart() {
  const ctx = document.getElementById('noiseChart').getContext('2d');
  const threshold = parseFloat(document.getElementById('threshold').textContent);
  
  noiseChart = new Chart(ctx, {
    type: 'line',
    data: {
      labels: [],
      datasets: [
        {
          label: 'Nivel de Ruido (dB)',
          data: [],
          borderColor: '#667eea',
          backgroundColor: 'rgba(102, 126, 234, 0.1)',
          borderWidth: 2,
          tension: 0.4,
          fill: true,
          pointRadius: 4,
          pointHoverRadius: 6
        },
        {
          label: 'Umbral',
          data: [],
          borderColor: '#f44336',
          borderWidth: 2,
          borderDash: [5, 5],
          pointRadius: 0,
          fill: false
        }
      ]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          display: true,
          position: 'top'
        },
        tooltip: {
          mode: 'index',
          intersect: false
        }
      },
      scales: {
        y: {
          beginAtZero: true,
          title: {
            display: true,
            text: 'Decibelios (dB)'
          }
        },
        x: {
          title: {
            display: true,
            text: 'Tiempo'
          },
          ticks: {
            maxRotation: 45,
            minRotation: 45
          }
        }
      }
    }
  });
}

/**
 * Actualiza el gráfico con nuevos datos
 */
function updateChart(records) {
  if (!noiseChart || records.length === 0) return;
  
  // Invertir para mostrar cronológicamente
  const sortedRecords = [...records].reverse();
  
  // Limitar a últimos 30 registros para mejor visualización
  const limitedRecords = sortedRecords.slice(-30);
  
  const labels = limitedRecords.map(r => formatTime(r.timestamp));
  const data = limitedRecords.map(r => r.decibelios);
  const threshold = parseFloat(document.getElementById('threshold').textContent);
  const thresholdData = new Array(limitedRecords.length).fill(threshold);
  
  noiseChart.data.labels = labels;
  noiseChart.data.datasets[0].data = data;
  noiseChart.data.datasets[1].data = thresholdData;
  noiseChart.update();
}

// ===== ACTUALIZACIÓN AUTOMÁTICA =====

/**
 * Inicia la actualización automática de datos
 */
function startAutoUpdate() {
  updateTimer = setInterval(() => {
    loadData();
  }, UPDATE_INTERVAL);
  
  console.log(`✓ Actualización automática activada (cada ${UPDATE_INTERVAL / 1000}s)`);
}

/**
 * Detiene la actualización automática
 */
function stopAutoUpdate() {
  if (updateTimer) {
    clearInterval(updateTimer);
    updateTimer = null;
  }
}

// ===== PRUEBAS =====

/**
 * Envía un mensaje de prueba al servidor MQTT
 */
async function sendTestMessage() {
  const dbValue = parseFloat(document.getElementById('testDb').value);
  const resultDiv = document.getElementById('testResult');
  
  if (isNaN(dbValue) || dbValue < 0 || dbValue > 120) {
    showTestResult('Error: Valor inválido (0-120 dB)', false);
    return;
  }
  
  try {
    const response = await fetch(`${API_BASE_URL}/api/test`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({ decibelios: dbValue })
    });
    
    const result = await response.json();
    
    if (result.success) {
      showTestResult(`✓ Mensaje enviado: ${dbValue} dB`, true);
      // Actualizar datos después de 1 segundo
      setTimeout(loadData, 1000);
    } else {
      showTestResult('Error al enviar mensaje', false);
    }
  } catch (error) {
    console.error('Error:', error);
    showTestResult('Error de conexión', false);
  }
}

/**
 * Muestra el resultado de la prueba
 */
function showTestResult(message, success) {
  const resultDiv = document.getElementById('testResult');
  resultDiv.textContent = message;
  resultDiv.className = `test-result ${success ? 'success' : 'error'}`;
  
  setTimeout(() => {
    resultDiv.textContent = '';
    resultDiv.className = 'test-result';
  }, 3000);
}

// ===== UTILIDADES =====

/**
 * Formatea un timestamp ISO a formato legible
 */
function formatTimestamp(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

/**
 * Formatea solo la hora de un timestamp
 */
function formatTime(timestamp) {
  const date = new Date(timestamp);
  return date.toLocaleTimeString('es-ES', {
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit'
  });
}

/**
 * Formatea una fecha SQL
 */
function formatDate(dateString) {
  const date = new Date(dateString);
  return date.toLocaleString('es-ES', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit'
  });
}

/**
 * Actualiza el tiempo de última actualización
 */
function updateLastUpdateTime() {
  const now = new Date();
  document.getElementById('lastUpdate').textContent = now.toLocaleTimeString('es-ES');
}

// Limpiar al cerrar
window.addEventListener('beforeunload', () => {
  stopAutoUpdate();
});
