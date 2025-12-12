# Configuración de WhatsApp Business para Odontobase

## Funcionalidades Implementadas

### 1. Mensajes de Confirmación de Citas
- Al agendar una cita, se envía automáticamente un mensaje de confirmación al paciente
- El mensaje incluye fecha, hora, tipo de cita y datos del odontólogo
- **Enviado desde el número de empresa de Odontobase**

### 2. Recordatorios Automáticos
- Se envían recordatorios 3 días antes de cada cita
- Los recordatorios se ejecutan automáticamente todos los días a las 9:00 AM
- Se evitan recordatorios duplicados
- **Enviado desde el número de empresa de Odontobase**

### 3. Alertas de Inventario
- Cuando una herramienta tiene 5 unidades o menos, se envía una alerta por WhatsApp
- **Enviado al odontólogo desde el número de empresa de Odontobase**
- Si WhatsApp no está disponible, se usa correo electrónico como respaldo

## Instalación

### 1. Instalar Dependencias
```bash
npm install
```

### 2. Configurar Variables de Entorno
Copia el archivo `env.example` a `.env` y configura las variables:

```env
# Configuración de la Base de Datos
DB_HOST=localhost
DB_USER=tu_usuario_db
DB_PASSWORD=tu_password_db
DB_NAME=odontobase
DB_PORT=3306
DB_CONN_LIMIT=10

# Configuración del Servidor
PORT=3000
CORS_ORIGIN=*

# Configuración de Email (para alertas de inventario - fallback)
EMAIL_USER=tu_email@gmail.com
EMAIL_PASS=tu_app_password

# Configuración de WhatsApp Business API
WHATSAPP_ACCESS_TOKEN=tu_access_token_aqui
WHATSAPP_PHONE_NUMBER_ID=tu_phone_number_id_aqui
WHATSAPP_BUSINESS_NUMBER=+573001234567
WHATSAPP_VERIFY_TOKEN=tu_verify_token_aqui
WHATSAPP_API_URL=https://graph.facebook.com/v18.0

# JWT Secret (cambiar por uno más seguro en producción)
JWT_SECRET=tu_secreto_jwt_muy_seguro
```

### 3. Ejecutar Migración de Base de Datos
```sql
-- Ejecutar en tu base de datos MySQL
ALTER TABLE citas ADD COLUMN recordatorio_enviado TINYINT(1) DEFAULT 0;
CREATE INDEX idx_citas_reminder ON citas(fecha, recordatorio_enviado, estado);
```

### 4. Iniciar el Servidor
```bash
npm start
```

## Configuración de WhatsApp Business API

### 1. Crear Cuenta de WhatsApp Business
1. Descarga WhatsApp Business en tu teléfono
2. Regístrate con el número que quieres usar para Odontobase
3. Completa la verificación de tu negocio

### 2. Configurar WhatsApp Business API
1. Ve a [Meta for Developers](https://developers.facebook.com/)
2. Crea una nueva aplicación
3. Agrega el producto "WhatsApp Business API"
4. Configura tu número de teléfono de negocio
5. Obtén tu Access Token y Phone Number ID

### 3. Configurar Variables de Entorno
Agrega las credenciales obtenidas al archivo `.env`:

```env
WHATSAPP_ACCESS_TOKEN=EAAxxxxxxxxxxxxx  # Tu Access Token
WHATSAPP_PHONE_NUMBER_ID=123456789012345  # Tu Phone Number ID
WHATSAPP_BUSINESS_NUMBER=+573001234567  # Tu número de empresa
WHATSAPP_VERIFY_TOKEN=mi_token_secreto  # Token de verificación (opcional)
```

### 4. Verificar Configuración
- El indicador de WhatsApp en la aplicación mostrará el estado
- Si está configurado correctamente, mostrará "WhatsApp (+573001234567)"
- Si no está configurado, mostrará "Configurar WhatsApp"

## Funcionamiento

### Mensajes de Citas
Los mensajes se envían automáticamente cuando:

1. **Confirmación inmediata**: Al agendar una nueva cita
2. **Recordatorio**: 3 días antes de la cita (todos los días a las 9:00 AM)

### Alertas de Inventario
Las alertas se envían cuando:
- Una herramienta tiene 5 unidades o menos
- Se envía al odontólogo registrado en el sistema

### Modo Simulación
Si no configuras la API de WhatsApp:
- Los mensajes se registran en la consola del servidor
- El sistema sigue funcionando normalmente
- Puedes ver qué mensajes se enviarían

## Estructura de Mensajes

### Confirmación de Cita
```
🦷 Odontobase - Confirmación de Cita

Hola [Nombre] [Apellido],

Te confirmamos que tienes una cita agendada:

📅 Fecha: [Fecha]
🕐 Hora: [Hora]
👨‍⚕️ Odontólogo: [Dr. Nombre]
🦷 Tipo de cita: [Tipo]

Por favor, llega 10 minutos antes de tu cita.

¡Te esperamos!

---
Odontobase - Sistema de Gestión Dental
📞 [Número de empresa]
```

### Recordatorio de Cita
```
🦷 Odontobase - Recordatorio de Cita

Hola [Nombre] [Apellido],

Te recordamos que tienes una cita en 3 días:

📅 Fecha: [Fecha]
🕐 Hora: [Hora]
👨‍⚕️ Odontólogo: [Dr. Nombre]
🦷 Tipo de cita: [Tipo]

Por favor, confirma tu asistencia respondiendo a este mensaje.

¡Te esperamos!

---
Odontobase - Sistema de Gestión Dental
📞 [Número de empresa]
```

### Alerta de Inventario
```
🔧 Odontobase - Alerta de Inventario

Hola [Dr. Nombre],

Te informamos que la herramienta "[Nombre]" se está agotando.

📊 Cantidad actual: [Cantidad]
⚠️ Estado: Necesita reabastecimiento

Por favor, realiza el reabastecimiento correspondiente lo antes posible.

---
Odontobase - Sistema de Gestión Dental
📞 [Número de empresa]
```

## Solución de Problemas

### WhatsApp no se conecta
1. Verifica que las variables de entorno estén configuradas correctamente
2. Asegúrate de que el Access Token sea válido
3. Verifica que el Phone Number ID sea correcto

### Los mensajes no se envían
1. Revisa los logs del servidor para ver errores
2. Verifica que los números de teléfono estén en formato correcto
3. Asegúrate de que la API de WhatsApp esté funcionando

### Recordatorios no se envían
1. Verifica que la columna `recordatorio_enviado` exista en la tabla `citas`
2. Revisa que el servicio de recordatorios esté iniciado
3. Verifica los logs para ver si hay errores en la programación

## Soporte

Para más información sobre WhatsApp Business API:
- [Documentación oficial de Meta](https://developers.facebook.com/docs/whatsapp)
- [Guía de configuración](https://developers.facebook.com/docs/whatsapp/getting-started)

