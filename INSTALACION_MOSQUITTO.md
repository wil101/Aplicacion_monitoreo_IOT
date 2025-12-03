# Guía de Instalación de Mosquitto en Windows

## Opción 1: Instalación Manual (Recomendada)

### Pasos:

1. **Descargar Mosquitto:**
   - Visita: https://mosquitto.org/download/
   - Descarga el instalador para Windows (mosquitto-X.X.X-install-windows-x64.exe)

2. **Instalar:**
   - Ejecuta el instalador descargado
   - Sigue el asistente de instalación
   - Instala en la ruta por defecto: C:\Program Files\mosquitto

3. **Configurar variables de entorno:**
   - Busca "variables de entorno" en el menú de Windows
   - Edita la variable PATH del sistema
   - Agrega: C:\Program Files\mosquitto

4. **Verificar instalación:**
   ```powershell
   mosquitto -h
   ```

5. **Iniciar Mosquitto:**
   ```powershell
   # Como servicio (se inicia automáticamente)
   net start mosquitto
   
   # O manualmente en una terminal separada:
   cd "C:\Program Files\mosquitto"
   .\mosquitto.exe -v
   ```

---

## Opción 2: Instalar Chocolatey primero (Opcional)

Si prefieres usar Chocolatey para gestionar paquetes:

### 1. Instalar Chocolatey:

**Abre PowerShell como Administrador** y ejecuta:

```powershell
Set-ExecutionPolicy Bypass -Scope Process -Force; [System.Net.ServicePointManager]::SecurityProtocol = [System.Net.ServicePointManager]::SecurityProtocol -bor 3072; iex ((New-Object System.Net.WebClient).DownloadString('https://community.chocolatey.org/install.ps1'))
```

### 2. Cerrar y reabrir PowerShell como Administrador

### 3. Instalar Mosquitto:

```powershell
choco install mosquitto -y
```

---

## Opción 3: Usar Docker (Alternativa)

Si tienes Docker instalado:

```powershell
# Ejecutar Mosquitto en contenedor
docker run -d --name mosquitto -p 1883:1883 eclipse-mosquitto

# Verificar que está corriendo
docker ps
```

---

## Opción 4: Usar broker MQTT público (Solo para pruebas)

Puedes modificar el archivo `.env` para usar un broker público temporalmente:

```env
# Cambiar esta línea:
MQTT_BROKER=mqtt://test.mosquitto.org:1883
```

⚠️ **ADVERTENCIA:** Los brokers públicos son solo para pruebas. No son seguros ni confiables para producción.

---

## Verificar que Mosquitto funciona

Una vez instalado, prueba:

```powershell
# Terminal 1 - Suscriptor
mosquitto_sub -h localhost -t /iot/ruido/nivel

# Terminal 2 - Publicador
mosquitto_pub -h localhost -t /iot/ruido/nivel -m "test"
```

---

## Problemas comunes

### "mosquitto no se reconoce como comando"

**Solución:** Agrega Mosquitto al PATH del sistema o usa la ruta completa:
```powershell
& "C:\Program Files\mosquitto\mosquitto.exe" -v
```

### Error de permisos

**Solución:** Ejecuta PowerShell como Administrador

### Puerto 1883 ocupado

**Solución:** Verifica qué proceso usa el puerto:
```powershell
netstat -ano | findstr :1883
```

---

## ¿Cuál opción elegir?

- **Desarrollo local:** Opción 1 (Instalación manual)
- **Múltiples herramientas:** Opción 2 (Chocolatey)
- **Tengo Docker:** Opción 3 (Docker)
- **Prueba rápida:** Opción 4 (Broker público)
