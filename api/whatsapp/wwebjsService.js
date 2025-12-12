/**
 * Servicio de WhatsApp usando wwebjs
 * Maneja recordatorios de citas y alertas de inventario
 */

const { Client, LocalAuth, MessageMedia } = require('whatsapp-web.js');
const qrcode = require('qrcode-terminal');

class WhatsAppService {
    constructor() {
        this.client = null;
        this.isReady = false;
        this.isConnecting = false;
        this.enabled = process.env.WHATSAPP_ENABLED === 'true';
        if (!this.enabled) {
            console.log('ℹ️ WhatsApp disabled (WHATSAPP_ENABLED != true) - skipping initialization');
        }
    }

    /**
     * Inicializar el cliente de WhatsApp
     */
    async initialize() {
        if (!this.enabled) return; // No inicializar si está deshabilitado

        if (this.isReady || this.isConnecting) {
            return;
        }

        this.isConnecting = true;
        console.log('🔧 Inicializando WhatsApp con wwebjs...');

        try {
            this.client = new Client({
                authStrategy: new LocalAuth({
                    clientId: "odontobase-whatsapp"
                }),
                puppeteer: {
                    headless: true,
                    args: [
                        '--no-sandbox',
                        '--disable-setuid-sandbox',
                        '--disable-dev-shm-usage',
                        '--disable-accelerated-2d-canvas',
                        '--no-first-run',
                        '--no-zygote',
                        '--disable-gpu'
                    ]
                }
            });

            // Eventos del cliente
            this.client.on('qr', (qr) => {
                console.log('📱 Escanea este QR con WhatsApp:');
                qrcode.generate(qr, { small: true });
            });

            this.client.on('ready', () => {
                console.log('✅ WhatsApp conectado exitosamente');
                this.isReady = true;
                this.isConnecting = false;
            });

            this.client.on('authenticated', () => {
                console.log('🔐 WhatsApp autenticado');
            });

            this.client.on('auth_failure', (msg) => {
                console.error('❌ Error de autenticación:', msg);
                this.isConnecting = false;
            });

            this.client.on('disconnected', (reason) => {
                console.log('📴 WhatsApp desconectado:', reason);
                this.isReady = false;
            });

            // Inicializar cliente
            await this.client.initialize();

        } catch (error) {
            console.error('❌ Error inicializando WhatsApp:', error);
            this.isConnecting = false;
            throw error;
        }
    }

    /**
     * Verificar si el servicio está listo
     */
    isServiceReady() {
        return this.isReady && this.client;
    }

    /**
     * Enviar mensaje de texto
     * @param {string} phoneNumber - Número de teléfono (formato: 573001234567)
     * @param {string} message - Mensaje a enviar
     */
    async sendMessage(phoneNumber, message) {
        if (!this.enabled) {
            console.log('ℹ️ WhatsApp disabled - skipping sendMessage to', phoneNumber);
            return null;
        }

        if (!this.isServiceReady()) {
            throw new Error('WhatsApp no está conectado');
        }

        try {
            // Formatear número de teléfono
            const formattedNumber = this.formatPhoneNumber(phoneNumber);
            
            console.log(`📤 Enviando mensaje a ${formattedNumber}: ${message.substring(0, 50)}...`);
            
            const result = await this.client.sendMessage(formattedNumber, message);
            console.log('✅ Mensaje enviado exitosamente');
            return result;
        } catch (error) {
            console.error('❌ Error enviando mensaje:', error);
        }
    }

    /**
     * Enviar confirmación inmediata al agendar cita
     * @param {Object} paciente - Datos del paciente
     * @param {Object} odontologo - Datos del odontólogo
     * @param {Object} cita - Datos de la cita (fecha, hora, tipo_cita)
     */
    async sendCitaConfirmation(paciente, odontologo, cita) {
        const message = `🦷 *Odontobase - Confirmación de Cita*

Hola ${paciente.nombre} ${paciente.apellido || ''},

Te confirmamos que tu cita ha sido agendada exitosamente:

📅 *Fecha:* ${cita.fecha}
🕐 *Hora:* ${cita.hora}
👨‍⚕️ *Odontólogo:* ${odontologo.nombre} ${odontologo.apellido || ''}
🦷 *Tipo de cita:* ${cita.tipo_cita}

Por favor, llega 10 minutos antes de tu cita.

Recibirás recordatorios 3 días antes y 1 día antes de tu cita.

¡Te esperamos!

---
*Odontobase - Sistema de Gestión Dental*`;

        if (!this.enabled) {
            console.log('ℹ️ WhatsApp disabled - skipping sendCitaConfirmation for', paciente.telefono);
            return null;
        }
        return await this.sendMessage(paciente.telefono, message);
    }

    /**
     * Enviar recordatorio de cita (3 días o 1 día antes)
     * @param {Object} cita - Datos de la cita
     * @param {Object} paciente - Datos del paciente
     * @param {number} diasAntes - Días antes de la cita (3 o 1)
     */
    async sendCitaReminder(cita, paciente, diasAntes = 3) {
        const diasTexto = diasAntes === 3 ? '3 días' : '1 día';
        const urgencia = diasAntes === 1 ? '⚠️ *URGENTE* - ' : '';
        
        const message = `🦷 ${urgencia}*Recordatorio de Cita - Odontobase*

Hola ${paciente.nombre} ${paciente.apellido || ''},

Te recordamos que tienes una cita en ${diasTexto}:

📅 *Fecha:* ${new Date(cita.fecha).toLocaleDateString('es-CO')}
🕐 *Hora:* ${new Date(cita.fecha).toLocaleTimeString('es-CO', { 
    hour: '2-digit', 
    minute: '2-digit' 
})}
👨‍⚕️ *Odontólogo:* ${cita.odontologo_nombre || 'Dr. Odontólogo'} ${cita.odontologo_apellido || ''}
🦷 *Tipo:* ${cita.tipo_cita || 'Consulta general'}

Por favor, confirma tu asistencia respondiendo a este mensaje.

¡Te esperamos!

---
*Odontobase - Sistema de Gestión Dental*`;

        if (!this.enabled) {
            console.log('ℹ️ WhatsApp disabled - skipping sendCitaReminder for', paciente.telefono);
            return null;
        }
        return await this.sendMessage(paciente.telefono, message);
    }

    /**
     * Enviar alerta de inventario bajo
     * @param {Object} herramienta - Datos de la herramienta (nombre, cantidad)
     * @param {Object} odontologo - Datos del odontólogo (nombre, apellido, telefono)
     */
    async sendInventoryAlert(herramienta, odontologo) {
        const message = `⚠️ *Alerta de Inventario - Odontobase*

Dr. ${odontologo.nombre} ${odontologo.apellido || ''},

Te informamos que el inventario está crítico:

🔧 *Herramienta:* ${herramienta.nombre}
📊 *Cantidad actual:* ${herramienta.cantidad} unidades
🚨 *Estado:* CRÍTICO (3 unidades o menos)

Por favor, revisa y repone el inventario lo antes posible.

---
*Odontobase - Sistema de Gestión Dental*`;

        if (!this.enabled) {
            console.log('ℹ️ WhatsApp disabled - skipping sendInventoryAlert for', odontologo.telefono);
            return null;
        }
        return await this.sendMessage(odontologo.telefono, message);
    }

    /**
     * Formatear número de teléfono para WhatsApp
     * @param {string} phoneNumber - Número de teléfono
     */
    formatPhoneNumber(phoneNumber) {
        // remover espacios y caracteres comunes
        let cleanNumber = phoneNumber.replace(/[\s\-\(\)]/g, '');
        
        // Si empieza por 0 (formato local Ecuador), eliminar el 0
        if (cleanNumber.startsWith('0')) {
            cleanNumber = cleanNumber.substring(1);
        }
    
        // Si no tiene código de país, agregar 593
        if (!cleanNumber.startsWith('593')) {
            cleanNumber = '593' + cleanNumber;
        }
        
        // Formato final para WhatsApp
        return cleanNumber + '@c.us';
    }

    /**
     * Cerrar conexión
     */
    async close() {
        if (this.client) {
            await this.client.destroy();
            this.isReady = false;
            console.log('📴 Conexión de WhatsApp cerrada');
        }
    }
}

// Instancia singleton
const whatsappService = new WhatsAppService();

module.exports = whatsappService;
