const cron = require('node-cron');
const pool = require('../../config/conn.js');
const whatsappService = require('../whatsapp/wwebjsService.js');

class ReminderService {
    constructor() {
        this.reminderJob = null;
        this.inventoryJob = null;
        this.init();
    }

    async init() {
        // Inicializar WhatsApp solo si está habilitado en variables de entorno
        try {
            if (process.env.WHATSAPP_ENABLED === 'true') {
                await whatsappService.initialize();
            } else {
                console.log('ℹ️ WHATSAPP_ENABLED != true - WhatsApp service not initialized');
            }
        } catch (error) {
            console.error('Error inicializando WhatsApp:', error);
        }

        // Ejecutar todos los días a las 9:00 AM para verificar recordatorios
        this.reminderJob = cron.schedule('0 9 * * *', async () => {
            console.log('Ejecutando verificación de recordatorios...');
            await this.checkReminders();
        }, {
            scheduled: false,
            timezone: "America/Bogota"
        });

        // Ejecutar todos los días a las 10:00 AM para verificar inventario
        this.inventoryJob = cron.schedule('0 10 * * *', async () => {
            console.log('Ejecutando verificación de inventario...');
            await this.checkInventory();
        }, {
            scheduled: false,
            timezone: "America/Bogota"
        });

        this.reminderJob.start();
        this.inventoryJob.start();
        console.log('Servicio de recordatorios iniciado');
    }

    async checkReminders() {
        try {
            const today = new Date();
            today.setHours(0, 0, 0, 0);

            // Obtener citas que están en 3 días
            const threeDaysFromNow = new Date(today);
            threeDaysFromNow.setDate(threeDaysFromNow.getDate() + 3);
            
            // Obtener citas que están en 1 día
            const oneDayFromNow = new Date(today);
            oneDayFromNow.setDate(oneDayFromNow.getDate() + 1);

            // Recordatorios a 3 días
            const [citas3Dias] = await pool.execute(`
                SELECT 
                    c.*,
                    u.nombre as paciente_nombre,
                    u.apellido as paciente_apellido,
                    u.telefono as paciente_telefono,
                    o.nombre as odontologo_nombre,
                    o.apellido as odontologo_apellido
                FROM citas c
                INNER JOIN usuarios u ON c.paciente_id = u.id
                INNER JOIN odontologos o ON c.dentista_id = o.id
                WHERE DATE(c.fecha) = DATE(?)
                AND c.estado != 'cancelada'
                AND c.recordatorio_3dias = 0
            `, [threeDaysFromNow]);

            console.log(`📅 Encontradas ${citas3Dias.length} citas para recordatorio a 3 días`);

            for (const cita of citas3Dias) {
                try {
                    await whatsappService.sendCitaReminder(cita, {
                        nombre: cita.paciente_nombre,
                        apellido: cita.paciente_apellido,
                        telefono: cita.paciente_telefono
                    }, 3);
                    
                    // Marcar recordatorio de 3 días como enviado
                    await pool.execute(
                        'UPDATE citas SET recordatorio_3dias = 1 WHERE id = ?',
                        [cita.id]
                    );

                    console.log(`✅ Recordatorio a 3 días enviado para cita ${cita.id}`);
                } catch (error) {
                    console.error(`❌ Error enviando recordatorio a 3 días para cita ${cita.id}:`, error);
                }
            }

            // Recordatorios a 1 día
            const [citas1Dia] = await pool.execute(`
                SELECT 
                    c.*,
                    u.nombre as paciente_nombre,
                    u.apellido as paciente_apellido,
                    u.telefono as paciente_telefono,
                    o.nombre as odontologo_nombre,
                    o.apellido as odontologo_apellido
                FROM citas c
                INNER JOIN usuarios u ON c.paciente_id = u.id
                INNER JOIN odontologos o ON c.dentista_id = o.id
                WHERE DATE(c.fecha) = DATE(?)
                AND c.estado != 'cancelada'
                AND c.recordatorio_1dia = 0
            `, [oneDayFromNow]);

            console.log(`📅 Encontradas ${citas1Dia.length} citas para recordatorio a 1 día`);

            for (const cita of citas1Dia) {
                try {
                    await whatsappService.sendCitaReminder(cita, {
                        nombre: cita.paciente_nombre,
                        apellido: cita.paciente_apellido,
                        telefono: cita.paciente_telefono
                    }, 1);
                    
                    // Marcar recordatorio de 1 día como enviado
                    await pool.execute(
                        'UPDATE citas SET recordatorio_1dia = 1 WHERE id = ?',
                        [cita.id]
                    );

                    console.log(`✅ Recordatorio a 1 día enviado para cita ${cita.id}`);
                } catch (error) {
                    console.error(`❌ Error enviando recordatorio a 1 día para cita ${cita.id}:`, error);
                }
            }
        } catch (error) {
            console.error('❌ Error en verificación de recordatorios:', error);
        }
    }

    async sendImmediateReminder(citaId) {
        try {
            const [citas] = await pool.execute(`
                SELECT 
                    c.*,
                    u.nombre as paciente_nombre,
                    u.apellido as paciente_apellido,
                    u.telefono as paciente_telefono,
                    o.nombre as odontologo_nombre,
                    o.apellido as odontologo_apellido
                FROM citas c
                INNER JOIN usuarios u ON c.paciente_id = u.id
                INNER JOIN odontologos o ON c.dentista_id = o.id
                WHERE c.id = ?
            `, [citaId]);

            if (citas.length === 0) {
                throw new Error('Cita no encontrada');
            }

            const cita = citas[0];
            const fechaFormateada = new Date(cita.fecha).toLocaleDateString('es-CO');
            const horaFormateada = new Date(cita.fecha).toLocaleTimeString('es-CO', { 
                hour: '2-digit', 
                minute: '2-digit' 
            });

            await whatsappService.sendCitaConfirmation({
                nombre: cita.paciente_nombre,
                apellido: cita.paciente_apellido,
                telefono: cita.paciente_telefono
            }, {
                nombre: cita.odontologo_nombre,
                apellido: cita.odontologo_apellido
            }, {
                fecha: fechaFormateada,
                hora: horaFormateada,
                tipo_cita: cita.tipo_cita
            });

            // Marcar confirmación como enviada
            await pool.execute(
                'UPDATE citas SET confirmacion_enviada = 1 WHERE id = ?',
                [citaId]
            );

            console.log(`✅ Confirmación inmediata enviada para cita ${citaId}`);
        } catch (error) {
            console.error('❌ Error enviando confirmación inmediata:', error);
            throw error;
        }
    }

    /**
     * Verificar inventario bajo y enviar alertas
     * Solo envía alerta cuando cantidad <= 3 y solo una vez por herramienta
     */
    async checkInventory() {
        try {
            // Obtener herramientas con inventario crítico (3 unidades o menos) que no han recibido alerta
            const [herramientas] = await pool.execute(`
                SELECT 
                    h.*, 
                    o.nombre as odontologo_nombre, 
                    o.apellido as odontologo_apellido, 
                    o.telefono as odontologo_telefono
                FROM herramientas h
                INNER JOIN odontologos o ON h.dentista_id = o.id
                WHERE h.cantidad <= 3
                AND h.alert_enviada = 0
            `);

            console.log(`🔧 Encontradas ${herramientas.length} herramientas con inventario crítico (≤3 unidades)`);

            for (const herramienta of herramientas) {
                try {
                    await whatsappService.sendInventoryAlert({
                        nombre: herramienta.nombre,
                        cantidad: herramienta.cantidad
                    }, {
                        nombre: herramienta.odontologo_nombre,
                        apellido: herramienta.odontologo_apellido,
                        telefono: herramienta.odontologo_telefono
                    });
                    
                    // Marcar alerta como enviada para evitar bucles
                    await pool.execute(
                        'UPDATE herramientas SET alert_enviada = 1 WHERE id = ?',
                        [herramienta.id]
                    );

                    console.log(`✅ Alerta de inventario enviada para herramienta ${herramienta.id} (${herramienta.nombre})`);
                } catch (error) {
                    console.error(`❌ Error enviando alerta para herramienta ${herramienta.id}:`, error);
                }
            }
        } catch (error) {
            console.error('❌ Error en verificación de inventario:', error);
        }
    }

    stop() {
        if (this.reminderJob) {
            this.reminderJob.stop();
        }
        if (this.inventoryJob) {
            this.inventoryJob.stop();
        }
    }
}

module.exports = new ReminderService();


