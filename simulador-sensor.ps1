# Script para simular sensor de ruido
# Publica mensajes MQTT con valores aleatorios de decibelios

param(
    [int]$MinDb = 40,
    [int]$MaxDb = 100,
    [int]$Interval = 3,
    [string]$Broker = "localhost",
    [string]$Topic = "/iot/ruido/nivel"
)

Write-Host "========================================" -ForegroundColor Cyan
Write-Host "  Simulador de Sensor de Ruido IoT" -ForegroundColor Cyan
Write-Host "========================================" -ForegroundColor Cyan
Write-Host "Broker: $Broker" -ForegroundColor Yellow
Write-Host "Topic: $Topic" -ForegroundColor Yellow
Write-Host "Rango: $MinDb - $MaxDb dB" -ForegroundColor Yellow
Write-Host "Intervalo: $Interval segundos" -ForegroundColor Yellow
Write-Host "========================================`n" -ForegroundColor Cyan

# Verificar si mosquitto_pub está disponible
try {
    $null = Get-Command mosquitto_pub -ErrorAction Stop
} catch {
    Write-Host "ERROR: mosquitto_pub no encontrado" -ForegroundColor Red
    Write-Host "Instale Mosquitto desde: https://mosquitto.org/download/" -ForegroundColor Yellow
    exit 1
}

$count = 0

Write-Host "Iniciando simulación... (Ctrl+C para detener)`n" -ForegroundColor Green

while ($true) {
    $count++
    
    # Generar nivel de ruido aleatorio
    $decibelios = Get-Random -Minimum $MinDb -Maximum ($MaxDb + 1)
    
    # Crear timestamp ISO 8601
    $timestamp = (Get-Date).ToUniversalTime().ToString("yyyy-MM-ddTHH:mm:ss.fffZ")
    
    # Crear mensaje JSON
    $mensaje = @{
        decibelios = $decibelios
        timestamp = $timestamp
    } | ConvertTo-Json -Compress
    
    # Publicar mensaje
    mosquitto_pub -h $Broker -t $Topic -m $mensaje
    
    # Mostrar en consola
    $color = if ($decibelios -gt 70) { "Red" } else { "Green" }
    Write-Host "[$count] " -NoNewline -ForegroundColor Cyan
    Write-Host "$decibelios dB" -ForegroundColor $color
    
    # Esperar antes del próximo envío
    Start-Sleep -Seconds $Interval
}
