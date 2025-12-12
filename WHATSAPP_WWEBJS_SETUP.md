# Configuración de WhatsApp con wwebjs

## 📱 **Instalación de Dependencias**

Ejecuta los siguientes comandos para instalar las dependencias necesarias:

```bash
# Instalar whatsapp-web.js
npm install whatsapp-web.js

# Instalar qrcode-terminal para mostrar QR
npm install qrcode-terminal

# Instalar puppeteer (si no está instalado)
npm install puppeteer
```

## 🔧 **Configuración**

### 1. **Primera Configuración**
- Al iniciar el servidor, se mostrará un código QR en la consola
- Escanea el QR con WhatsApp desde tu teléfono
- Una vez autenticado, se guardará la sesión automáticamente

### 2. **Migración de Base de Datos**
Ejecuta el siguiente SQL en tu base de datos:

```sql
-- Agregar columna para controlar alertas de inventario
ALTER TABLE herramientas ADD COLUMN alert_enviada TINYINT(1) DEFAULT 0;

-- Crear índice para optimizar consultas
CREATE INDEX idx_herramientas_inventory ON herramientas(cantidad, alert_enviada, dentista_id);
```

## 🚀 **Funcionalidades**

### ✅ **Recordatorios de Citas**
- **Automático**: Todos los días a las 9:00 AM
- **Manual**: Desde la interfaz de citas
- **Contenido**: Fecha, hora, odontólogo, tipo de cita

### ✅ **Alertas de Inventario**
- **Automático**: Todos los días a las 10:00 AM
- **Condición**: Herramientas con ≤ 5 unidades
- **Destinatario**: Odontólogo propietario

## 📋 **Mensajes de Ejemplo**

### **Recordatorio de Cita:**
```
🦷 *Recordatorio de Cita - Odontobase*

Hola Juan,

Te recordamos que tienes una cita programada:

📅 *Fecha:* 25/10/2024
🕐 *Hora:* 10:30 AM
👨‍⚕️ *Odontólogo:* Dr. García
📋 *Tipo:* Limpieza dental

Por favor, confirma tu asistencia respondiendo a este mensaje.

¡Te esperamos!

---
*Odontobase - Sistema de Gestión Dental*
```

### **Alerta de Inventario:**
```
⚠️ *Alerta de Inventario - Odontobase*

Dr. García,

Te informamos que el inventario está bajo:

🔧 *Herramienta:* Fresa de diamante
📊 *Cantidad actual:* 3 unidades
🚨 *Estado:* CRÍTICO (menos de 5 unidades)

Por favor, revisa y repone el inventario lo antes posible.

---
*Odontobase - Sistema de Gestión Dental*
```

## 🔒 **Seguridad**

- **Autenticación única**: Solo necesitas escanear el QR una vez
- **Sesión persistente**: Se mantiene entre reinicios del servidor
- **Control de envíos**: Evita mensajes duplicados

## 🛠️ **Troubleshooting**

### **Problema: No se muestra el QR**
- Verifica que `qrcode-terminal` esté instalado
- Revisa los logs del servidor

### **Problema: No se envían mensajes**
- Verifica que WhatsApp esté conectado
- Revisa el formato de los números de teléfono
- Verifica que los números tengan código de país (+57 para Colombia)

### **Problema: Mensajes duplicados**
- Verifica que las columnas `recordatorio_enviado` y `alert_enviada` existan
- Revisa los logs para identificar errores

## 📊 **Monitoreo**

El sistema registra todos los envíos en los logs:
- ✅ Mensajes enviados exitosamente
- ❌ Errores de envío
- 📊 Estadísticas de recordatorios y alertas
