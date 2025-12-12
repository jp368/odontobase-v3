// Suprimir warning de deprecación de punycode (viene de whatsapp-web.js/puppeteer)
const originalEmitWarning = process.emitWarning;
process.emitWarning = function(warning, ...args) {
    if (typeof warning === 'string' && warning.includes('punycode')) {
        return; // Suprimir solo el warning de punycode
    }
    return originalEmitWarning.apply(process, [warning, ...args]);
};

const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');
const pool = require('./config/conn.js');
require('dotenv').config();
const nodemailer = require('nodemailer');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const whatsappService = require('./api/whatsapp/wwebjsService.js');
const reminderService = require('./api/scheduler/reminderService.js');

// Configuración de email (opcional, solo si se necesita)
let transporter = null;
if (process.env.EMAIL_USER && process.env.EMAIL_PASS) {
    transporter = nodemailer.createTransport({
        service: 'gmail',
        auth: {
            user: process.env.EMAIL_USER,
            pass: process.env.EMAIL_PASS
        }
    });
    
    transporter.verify(function(error, success) {
        if (error) {
            console.warn('⚠️ Configuración de correo no disponible:', error.message);
        } else {
            console.log('✅ Configuración de correo verificada');
        }
    });
} else {
    console.log('ℹ️ Email no configurado (opcional)');
}

const app = express();
const port = Number(process.env.PORT || 3004);

app.use(express.json());

// Configuración CORS
app.use((req, res, next) => {
    const allowedOrigin = process.env.CORS_ORIGIN || '*';
    res.header('Access-Control-Allow-Origin', allowedOrigin);
    res.header('Vary', 'Origin');
    res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
    res.header('Access-Control-Allow-Headers', 'Origin, X-Requested-With, Content-Type, Accept, Authorization');
    res.header('Access-Control-Allow-Credentials', 'true');

    if (req.method === 'OPTIONS') {
        return res.sendStatus(200);
    }
    next(); 
});



// Login odontólogo
app.post('/api/login', async (req, res) => {
    const { username, password } = req.body;
    
    // Validar que se envíen los datos requeridos
    if (!username || !password) {
        return res.status(400).json({ error: 'Usuario y contraseña son requeridos' });
    }
    
    try {
        const [rows] = await pool.execute('SELECT * FROM odontologos WHERE username = ?', [username]);
        if (rows.length === 0) {
            return res.status(401).json({ error: 'Usuario no encontrado' });
        }

        const user = rows[0];
        
        // Verificar que el usuario tenga una contraseña hash válida
        if (!user.password) {
            console.error('Usuario sin contraseña hash:', username);
            return res.status(500).json({ error: 'Error en la configuración del usuario' });
        }
        
        // Comparar contraseña
        const valid = await bcrypt.compare(password, user.password);
        if (!valid) {
            return res.status(401).json({ error: 'Contraseña incorrecta' });
        }

        // Generar token
        const token = jwt.sign({ id: user.id, username: user.username }, process.env.JWT_SECRET || 'tu_secreto', { expiresIn: '1h' });
        
        // Retornar datos del usuario
        res.json({ 
            token, 
            user: { 
                id: user.id, 
                nombre: user.nombre, 
                apellido: user.apellido, 
                username: user.username, 
                correo: user.correo, 
                telefono: user.telefono, 
                direccion: user.direccion 
            } 
        });
    } catch (err) {
        console.error('Error en login:', err);
        // En desarrollo, mostrar más detalles del error
        const errorMessage = process.env.NODE_ENV === 'production' 
            ? 'Error en login' 
            : err.message;
        res.status(500).json({ 
            error: 'Error en login',
            details: process.env.NODE_ENV !== 'production' ? err.message : undefined
        });
    }
});

// Middleware de autenticación
function auth(req, res, next) {
    const token = req.headers.authorization?.split(' ')[1];
    if (!token) return res.status(401).json({ error: 'No autorizado' });
    try {
        req.user = jwt.verify(token, process.env.JWT_SECRET || 'tu_secreto');
        next();
    } catch {
        res.status(401).json({ error: 'Token inválido' });
    }
}

// Perfil odontólogo
app.get('/api/perfil', auth, async (req, res) => {
    const [rows] = await pool.execute(
        'SELECT id, nombre, apellido, username, correo, telefono, direccion, genero FROM odontologos WHERE id = ?',
        [req.user.id]
    );
    res.json(rows[0]);
});

app.put('/api/perfil', auth, async (req, res) => {
    const { nombre, apellido, correo, telefono, direccion, password, genero } = req.body; // agregamos genero

    let sql = 'UPDATE odontologos SET nombre=?, apellido=?, correo=?, telefono=?, direccion=?, genero=?';
    let params = [nombre, apellido, correo, telefono, direccion, genero]; // agregamos genero

    if (password) {
        const hash = await bcrypt.hash(password, 10);
        sql += ', password=?';
        params.push(hash);
    }

    sql += ' WHERE id=?';
    params.push(req.user.id);

    await pool.execute(sql, params);
    res.json({ message: 'Perfil actualizado' });
});



// Rutas para usuarios
app.post('/api/usuarios', auth, async (req, res) => {
    try {
        const userData = req.body;
        const dentista_id = req.user.id; // odontólogo autenticado

        const sql = `
            INSERT INTO usuarios (
                nombre, apellido, cedula, fecha_nacimiento, genero, telefono, correo, direccion,
                contacto_emergencia, telefono_emergencia, dentista_id
            ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
        `;
        const values = [
            userData.nombre, userData.apellido, userData.cedula, userData.fecha_nacimiento,
            userData.genero, userData.telefono, userData.correo, userData.direccion,
            userData.contacto_emergencia, userData.telefono_emergencia, dentista_id
        ];

        const [results] = await pool.execute(sql, values);
        res.status(201).json({ message: 'Usuario creado exitosamente', userId: results.insertId });
    } catch (err) {
        res.status(500).json({ error: 'Error al crear el usuario', details: err.message });
    }
});


// READ - Obtener todos los usuarios SOLO del odontólogo autenticado
app.get('/api/usuarios', auth, async (req, res) => {
    const dentista_id = req.user.id;
    const [rows] = await pool.execute('SELECT * FROM usuarios WHERE dentista_id = ?', [dentista_id]);
    res.json(rows);
});

// Búsqueda de usuario por cédula
app.get('/api/usuarios/cedula/:cedula', auth, async (req, res) => {
    try {
        const dentista_id = req.user.id;
        const [rows] = await pool.query(
            'SELECT * FROM usuarios WHERE cedula = ? AND dentista_id = ?',
            [req.params.cedula, dentista_id]
        );
        if (rows.length > 0) {
            res.json(rows[0]);
        } else {
            res.status(404).json({ error: 'Usuario no encontrado' });
        }
    } catch (err) {
        res.status(500).json({ error: 'Error al buscar usuario' });
    }
});

// READ - Obtener usuario por ID
app.get('/api/usuarios/:id', async (req, res) => {
    try {
        const [rows] = await pool.execute('SELECT * FROM usuarios WHERE id = ?', [req.params.id]);
        if (rows.length === 0) {
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }
        res.status(200).json(rows[0]);
    } catch (err) {
        console.error('Error al obtener usuario:', err);
        res.status(500).json({ error: 'Error al obtener usuario' });
    }
});

// PUT - Actualizar usuario
app.put('/api/usuarios/:id', async (req, res) => {
    try {
        const { id } = req.params;
        const { 
            nombre, 
            apellido, 
            cedula, 
            fecha_nacimiento, 
            genero, 
            telefono, 
            correo, 
            direccion, 
            contacto_emergencia, 
            telefono_emergencia 
        } = req.body;

        const sql = `
            UPDATE usuarios SET 
                nombre = COALESCE(?, nombre),
                apellido = COALESCE(?, apellido),
                cedula = COALESCE(?, cedula),
                fecha_nacimiento = COALESCE(?, fecha_nacimiento),
                genero = COALESCE(?, genero),
                telefono = COALESCE(?, telefono),
                correo = COALESCE(?, correo),
                direccion = COALESCE(?, direccion),
                contacto_emergencia = COALESCE(?, contacto_emergencia),
                telefono_emergencia = COALESCE(?, telefono_emergencia)
            WHERE id = ?`;
        
        const values = [
            nombre, 
            apellido, 
            cedula, 
            fecha_nacimiento, 
            genero, 
            telefono, 
            correo, 
            direccion, 
            contacto_emergencia, 
            telefono_emergencia, 
            id
        ];

        const [result] = await pool.query(sql, values);

        const [updated] = await pool.query('SELECT * FROM usuarios WHERE id = ?', [id]);
        res.json({ 
            message: 'Usuario actualizado exitosamente',
            updatedUser: updated[0]
        });
    } catch (err) {
        console.error('Error detallado al actualizar usuario:', err);
        res.status(500).json({ 
            error: 'Error al actualizar usuario',
            details: err.message 
        });
    }
});

// DELETE - Eliminar usuario
app.delete('/api/usuarios/:id', async (req, res) => {
    const connection = await pool.getConnection();
    await connection.beginTransaction();
    
    try {
        const { id } = req.params;
        
        // Primero eliminar registros relacionados (si existen)
        await connection.query('DELETE FROM citas WHERE paciente_id = ?', [id]);
        
        // Luego eliminar el usuario
        const [result] = await connection.query('DELETE FROM usuarios WHERE id = ?', [id]);
        
        if (result.affectedRows === 0) {
            await connection.rollback();
            return res.status(404).json({ error: 'Usuario no encontrado' });
        }

        await connection.commit();
        res.json({ message: 'Usuario eliminado exitosamente' });
    } catch (err) {
        await connection.rollback();
        console.error('Error al eliminar usuario:', err);
        res.status(500).json({ error: 'Error al eliminar usuario' });
    } finally {
        connection.release();
    }
});

// CREATE - Crear cita
app.post('/api/citas', auth, async (req, res) => {
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
        console.log('Received appointment data:', req.body);

        // Use authenticated dentist ID
        const appointmentData = {
            ...req.body,
            dentista_id: req.user.id
        };

        console.log('Processed appointment data:', appointmentData);

        // Verify patient exists
        const [patient] = await connection.query(
            'SELECT id FROM usuarios WHERE id = ?',
            [appointmentData.paciente_id]
        );

        console.log('Patient check result:', patient);

        if (!patient.length) {
            await connection.rollback();
            return res.status(404).json({ error: 'Paciente no encontrado' });
        }

        try {
            console.log('Attempting to insert:', appointmentData);
            
            const [result] = await connection.query(
                'INSERT INTO citas SET ?',
                [appointmentData]
            );

            console.log('Insert result:', result);

            // Obtener datos completos de la cita para enviar WhatsApp
            const [citaCompleta] = await connection.query(`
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
            `, [result.insertId]);

            await connection.commit();

            // Enviar mensaje de confirmación inmediata por WhatsApp
            if (citaCompleta.length > 0) {
                try {
                    const cita = citaCompleta[0];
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
                        [result.insertId]
                    );

                    console.log('✅ Confirmación inmediata enviada por WhatsApp');
                } catch (whatsappError) {
                    console.error('❌ Error enviando confirmación por WhatsApp:', whatsappError);
                    // No fallar la creación de la cita si falla WhatsApp
                }
            }

            res.status(201).json({
                message: 'Cita agendada exitosamente',
                id: result.insertId
            });
        } catch (sqlError) {
            console.error('SQL Error details:', {
                message: sqlError.message,
                code: sqlError.code,
                sqlState: sqlError.sqlState,
                sql: sqlError.sql
            });
            throw sqlError;
        }
    } catch (err) {
        await connection.rollback();
        console.error('Complete error:', {
            message: err.message,
            stack: err.stack,
            code: err.code,
            sqlState: err?.sqlState
        });
        res.status(500).json({ 
            error: 'Error al agendar cita',
            details: err.message 
        });
    } finally {
        connection.release();
    }
});

// READ - Obtener todas las citas
app.get('/api/citas', auth, async (req, res) => {
    try {
        const dentista_id = req.user.id;
        const paciente_id = req.query.paciente_id; // Opcional: filtrar por paciente
        
        let query = `
            SELECT 
                c.*,
                u.nombre,
                u.apellido,
                u.telefono,
                u.correo,
                CONCAT(u.nombre, ' ', u.apellido) as nombre_completo
            FROM citas c
            INNER JOIN usuarios u ON c.paciente_id = u.id
            WHERE c.dentista_id = ?
        `;
        
        const params = [dentista_id];
        
        if (paciente_id) {
            query += ' AND c.paciente_id = ?';
            params.push(paciente_id);
        }
        
        query += ' ORDER BY c.fecha DESC';
        
        const [rows] = await pool.execute(query, params);

        res.status(200).json(rows);
    } catch (err) {
        console.error('Error al obtener citas:', err);
        res.status(500).json({ error: 'Error al obtener citas' });
    }
});

// UPDATE - Actualizar cita
app.put('/api/citas/:id', async (req, res) => {
    try {
        const { fecha, duracion, estado, observaciones } = req.body;
        
        const [cita] = await pool.query(
            'SELECT id FROM citas WHERE id = ? AND dentista_id = ?',
            [req.params.id, 1]  // Using fixed dentist ID
        );

        if (!cita.length) {
            return res.status(404).json({ error: 'Cita no encontrada' });
        }

        const sql = 'UPDATE citas SET fecha = ?, duracion = ?, estado = ?, observaciones = ? WHERE id = ? AND dentista_id = ?';
        const values = [fecha, duracion, estado, observaciones, req.params.id, 1];  // Using fixed dentist ID
        
        const [result] = await pool.execute(sql, values);
        res.status(200).json({ message: 'Cita actualizada exitosamente' });
    } catch (err) {
        console.error('Error al actualizar cita:', err);
        res.status(500).json({ error: 'Error al actualizar cita' });
    }
});

// DELETE - Eliminar cita
app.delete('/api/citas/:id', async (req, res) => {
    try {
        const [cita] = await pool.query(
            'SELECT id FROM citas WHERE id = ? AND dentista_id = ?',
            [req.params.id, 1]  // Using fixed dentist ID
        );

        if (!cita.length) {
            return res.status(404).json({ error: 'Cita no encontrada' });
        }

        const [result] = await pool.execute(
            'DELETE FROM citas WHERE id = ? AND dentista_id = ?', 
            [req.params.id, 1]  // Using fixed dentist ID
        );
        res.status(200).json({ message: 'Cita eliminada exitosamente' });
    } catch (err) {
        console.error('Error al eliminar cita:', err);
        res.status(500).json({ error: 'Error al eliminar cita' });
    }
});

// Ruta para obtener una herramienta por ID (debe ir antes de las rutas generales)
app.get('/api/herramienta/:id', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM herramientas WHERE id = ? AND dentista_id = ?', 
            [req.params.id, 1]
        );
        
        if (rows.length > 0) {
            res.json(rows[0]);
        } else {
            res.status(404).json({ error: 'Herramienta no encontrada' });
        }
    } catch (error) {
        console.error('Error al obtener herramienta:', error);
        res.status(500).json({ error: 'Error al obtener herramienta' });
    }
});

// Ruta para obtener todas las herramientas
app.get('/api/herramienta', async (req, res) => {
    try {
        const [rows] = await pool.query(
            'SELECT * FROM herramientas WHERE dentista_id = ?',
            [1]
        );
        res.json(rows);
    } catch (error) {
        console.error('Error al obtener herramientas:', error);
        res.status(500).json({ error: 'Error al obtener herramientas' });
    }
});

// Ruta para añadir una nueva herramienta
app.post('/api/herramienta', async (req, res) => {
    const { nombre, cantidad } = req.body;
    try {
        const [result] = await pool.query(
            'INSERT INTO herramientas (nombre, cantidad, dentista_id) VALUES (?, ?, ?)',
            [nombre, cantidad, 1]
        );
        const [newTool] = await pool.query(
            'SELECT * FROM herramientas WHERE id = ? AND dentista_id = ?',
            [result.insertId, 1]
        );
        res.json(newTool[0]);
    } catch (error) {
        console.error('Error al añadir herramienta:', error);
        res.status(500).json({ error: 'Error al añadir herramienta' });
    }
});

// Ruta para actualizar una herramienta
app.put('/api/herramienta/:id', async (req, res) => {
    const { id } = req.params;
    const { nombre, cantidad } = req.body;
    
    try {
        // Verificar que la herramienta pertenece al dentista
        const [tool] = await pool.query(
            'SELECT * FROM herramientas WHERE id = ? AND dentista_id = ?',
            [id, 1]
        );

        if (!tool.length) {
            return res.status(404).json({ error: 'Herramienta no encontrada' });
        }

        await pool.query(
            'UPDATE herramientas SET nombre = ?, cantidad = ?, updated_at = CURRENT_TIMESTAMP WHERE id = ? AND dentista_id = ?',
            [nombre, cantidad, id, 1]
        );

        // Alerta cuando quedan 3 o menos unidades y no se ha enviado alerta
        if (parseInt(cantidad) <= 3) {
            try {
                // Verificar si ya se envió la alerta
                const [tool] = await pool.query(
                    'SELECT alert_enviada FROM herramientas WHERE id = ?',
                    [id]
                );

                if (tool.length > 0 && tool[0].alert_enviada === 0) {
                    // Obtener datos del odontólogo
                    const [odontologo] = await pool.query(
                        'SELECT nombre, apellido, telefono FROM odontologos WHERE id = ?',
                        [1] // ID fijo del odontólogo
                    );

                    if (odontologo.length > 0) {
                        await whatsappService.sendInventoryAlert({
                            nombre: nombre,
                            cantidad: cantidad
                        }, {
                            nombre: odontologo[0].nombre,
                            apellido: odontologo[0].apellido,
                            telefono: odontologo[0].telefono
                        });

                        // Marcar alerta como enviada
                        await pool.query(
                            'UPDATE herramientas SET alert_enviada = 1 WHERE id = ?',
                            [id]
                        );

                        console.log('✅ Alerta de inventario enviada por WhatsApp');
                    }
                }
            } catch (whatsappError) {
                console.error('❌ Error enviando alerta de herramienta por WhatsApp:', whatsappError);
            }
        } else if (parseInt(cantidad) > 3) {
            // Si la cantidad sube por encima de 3, resetear la alerta para que pueda enviarse de nuevo si baja
            await pool.query(
                'UPDATE herramientas SET alert_enviada = 0 WHERE id = ?',
                [id]
            );
        }

        const [updatedTool] = await pool.query(
            'SELECT * FROM herramientas WHERE id = ? AND dentista_id = ?',
            [id, 1]
        );
        res.json(updatedTool[0]);
    } catch (error) {
        console.error('Error al actualizar herramienta:', error);
        res.status(500).json({ error: 'Error al actualizar herramienta' });
    }
});

// Ruta para eliminar una herramienta
app.delete('/api/herramienta/:id', async (req, res) => {
    try {
        // Verificar que la herramienta pertenece al dentista
        const [tool] = await pool.query(
            'SELECT id FROM herramientas WHERE id = ? AND dentista_id = ?',
            [req.params.id, 1]
        );

        if (!tool.length) {
            return res.status(404).json({ error: 'Herramienta no encontrada' });
        }

        await pool.query(
            'DELETE FROM herramientas WHERE id = ? AND dentista_id = ?',
            [req.params.id, 1]
        );
        res.status(204).send();
    } catch (error) {
        console.error('Error al eliminar herramienta:', error);
        res.status(500).json({ error: 'Error al eliminar herramienta' });
    }
});

// Historia Clínica routes
// POST - Crear/Actualizar Historia Clínica
app.post('/api/historia-clinica', auth, async (req, res) => {
    const connection = await pool.getConnection();
    await connection.beginTransaction();

    try {
        console.log('📝 Guardando historia clínica:', {
            paciente_id: req.body.paciente_id,
            dentista_id: req.user.id
        });
        
        const historiaData = { ...req.body, dentista_id: req.user.id };
        const { paciente_id } = historiaData;

        // Verificar que el paciente existe
        const [patient] = await connection.query(
            'SELECT id FROM usuarios WHERE id = ?',
            [paciente_id]
        );

        if (!patient.length) {
            await connection.rollback();
            return res.status(404).json({ error: 'Paciente no encontrado' });
        }

        // Verificar si ya existe una historia clínica
        const [existing] = await connection.query(
            'SELECT id FROM historia_clinica WHERE paciente_id = ?',
            [paciente_id]
        );

        let result;
        try {
            if (existing.length > 0) {
                result = await connection.query(
                    'UPDATE historia_clinica SET ? WHERE paciente_id = ?',
                    [historiaData, paciente_id]
                );
            } else {
                result = await connection.query(
                    'INSERT INTO historia_clinica SET ?',
                    [historiaData]
                );
            }
        } catch (sqlError) {
            console.error('Error SQL:', sqlError.message);
            console.error('Query:', sqlError.sql);
            throw sqlError;
        }

        await connection.commit();
        console.log('✅ Historia clínica guardada exitosamente');
        res.status(201).json({
            message: 'Historia clínica guardada exitosamente',
            success: true
        });
    } catch (err) {
        await connection.rollback();
        console.error('Error detallado:', {
            message: err.message,
            stack: err.stack,
            sql: err.sql
        });
        res.status(500).json({ error: `Error al guardar historia clínica: ${err.message}` });
    } finally {
        connection.release();
    }
});

// GET - Obtener Historia Clínica por ID de paciente
app.get('/api/historia-clinica/:pacienteId', auth, async (req, res) => {
    try {
        const { pacienteId } = req.params;
        const dentista_id = req.user.id;
        
        console.log('🔍 Buscando historia clínica:', {
            paciente_id: pacienteId,
            dentista_id: dentista_id
        });

        const [rows] = await pool.query(
            'SELECT * FROM historia_clinica WHERE paciente_id = ? AND dentista_id = ?',
            [pacienteId, dentista_id]
        );

        if (rows.length > 0) {
            console.log('✅ Historia clínica encontrada');
            res.json(rows[0]);
        } else {
            console.log('ℹ️ No hay historia clínica guardada para este paciente');
            res.status(404).json({ error: 'Historia clínica no encontrada' });
        }
    } catch (err) {
        console.error('❌ Error al obtener historia clínica:', err);
        res.status(500).json({ 
            error: 'Error al obtener historia clínica',
            details: process.env.NODE_ENV !== 'production' ? err.message : undefined
        });
    }
});

// Ruta para obtener estado de WhatsApp
app.get('/api/whatsapp/status', async (req, res) => {
    try {
        const isReady = whatsappService.isServiceReady();
        res.json({ 
            isReady: isReady,
            service: 'wwebjs'
        });
    } catch (error) {
        res.status(500).json({ error: 'Error obteniendo estado de WhatsApp' });
    }
});

// Ruta para enviar recordatorio manual
app.post('/api/whatsapp/send-reminder/:citaId', async (req, res) => {
    try {
        const { citaId } = req.params;
        await reminderService.sendImmediateReminder(citaId);
        res.json({ message: 'Recordatorio enviado exitosamente' });
    } catch (error) {
        console.error('Error enviando recordatorio manual:', error);
        res.status(500).json({ error: 'Error enviando recordatorio' });
    }
});

// ==================== RUTAS PARA ODONTOGRAMA ====================

// GET - Obtener odontograma de un paciente
app.get('/api/odontograma/:paciente_id', auth, async (req, res) => {
    try {
        const { paciente_id } = req.params;
        const dentista_id = req.user.id; // ID del dentista autenticado

        console.log('🔍 Buscando odontograma:', {
            paciente_id,
            dentista_id
        });

        const [rows] = await pool.query(
            'SELECT * FROM odontograma WHERE paciente_id = ? AND dentista_id = ?',
            [paciente_id, dentista_id]
        );

        console.log('📊 Resultado de búsqueda:', {
            encontrados: rows.length,
            tiene_data: rows.length > 0 ? !!rows[0].odontograma_data : false,
            tiene_image: rows.length > 0 ? !!rows[0].odontograma_image : false
        });

        if (rows.length > 0) {
            const odontograma = rows[0];
            // Asegurar que la imagen tenga el formato correcto (data:image si no lo tiene)
            if (odontograma.odontograma_image && !odontograma.odontograma_image.startsWith('data:')) {
                odontograma.odontograma_image = 'data:image/jpeg;base64,' + odontograma.odontograma_image;
            }
            res.json(odontograma);
        } else {
            // También buscar sin filtro de dentista para debugging
            const [allRows] = await pool.query(
                'SELECT * FROM odontograma WHERE paciente_id = ?',
                [paciente_id]
            );
            console.log('🔍 Búsqueda sin filtro de dentista:', {
                encontrados: allRows.length,
                dentistas: allRows.map(r => r.dentista_id)
            });
            
            res.status(404).json({ error: 'No hay odontograma guardado para este paciente' });
        }
    } catch (error) {
        console.error('❌ Error al obtener odontograma:', error);
        res.status(500).json({ 
            error: 'Error al obtener odontograma',
            details: process.env.NODE_ENV !== 'production' ? error.message : undefined
        });
    }
});

// POST - Crear o actualizar odontograma
app.post('/api/odontograma', auth, async (req, res) => {
    try {
        const { paciente_id, odontograma_data, odontograma_image } = req.body;
        const dentista_id = req.user.id; // ID del dentista autenticado

        console.log('📝 Guardando odontograma:', {
            paciente_id,
            dentista_id,
            tiene_data: !!odontograma_data,
            tiene_image: !!odontograma_image
        });

        // Validar datos requeridos
        if (!paciente_id) {
            return res.status(400).json({ error: 'ID de paciente es requerido' });
        }

        if (!odontograma_data && !odontograma_image) {
            return res.status(400).json({ error: 'Se requiere al menos odontograma_data o odontograma_image' });
        }

        // Validar tamaño de la imagen (máximo 2MB)
        if (odontograma_image) {
            const imageSizeKB = (odontograma_image.length * 3) / 4 / 1024;
            console.log(`Tamaño de imagen recibida: ${imageSizeKB.toFixed(2)} KB`);
            
            if (imageSizeKB > 2048) { // 2MB
                return res.status(400).json({ 
                    error: 'La imagen es demasiado grande. Máximo permitido: 2MB' 
                });
            }
        }

        // Verificar que el paciente existe
        const [paciente] = await pool.query(
            'SELECT id FROM usuarios WHERE id = ?',
            [paciente_id]
        );

        if (!paciente.length) {
            return res.status(404).json({ error: 'Paciente no encontrado' });
        }

        // Verificar si ya existe un odontograma para este paciente
        const [existing] = await pool.query(
            'SELECT id FROM odontograma WHERE paciente_id = ? AND dentista_id = ?',
            [paciente_id, dentista_id]
        );

        if (existing.length > 0) {
            // Actualizar odontograma existente
            console.log('🔄 Actualizando odontograma existente ID:', existing[0].id);
            const [result] = await pool.query(
                'UPDATE odontograma SET odontograma_data = ?, odontograma_image = ?, updated_at = CURRENT_TIMESTAMP WHERE paciente_id = ? AND dentista_id = ?',
                [odontograma_data || null, odontograma_image || null, paciente_id, dentista_id]
            );
            console.log('✅ Odontograma actualizado:', result.affectedRows, 'filas afectadas');
            res.json({ message: 'Odontograma actualizado exitosamente', id: existing[0].id });
        } else {
            // Crear nuevo odontograma
            console.log('➕ Creando nuevo odontograma');
            const [result] = await pool.query(
                'INSERT INTO odontograma (paciente_id, dentista_id, odontograma_data, odontograma_image) VALUES (?, ?, ?, ?)',
                [paciente_id, dentista_id, odontograma_data || null, odontograma_image || null]
            );
            console.log('✅ Odontograma creado con ID:', result.insertId);
            res.json({ message: 'Odontograma creado exitosamente', id: result.insertId });
        }
    } catch (error) {
        console.error('❌ Error al guardar odontograma:', error);
        console.error('Detalles del error:', {
            message: error.message,
            code: error.code,
            sqlState: error.sqlState,
            sql: error.sql
        });
        res.status(500).json({ 
            error: 'Error al guardar odontograma',
            details: process.env.NODE_ENV !== 'production' ? error.message : undefined
        });
    }
});

// DELETE - Eliminar odontograma
app.delete('/api/odontograma/:paciente_id', auth, async (req, res) => {
    try {
        const { paciente_id } = req.params;
        const dentista_id = req.user.id; // ID del dentista autenticado

        const [result] = await pool.query(
            'DELETE FROM odontograma WHERE paciente_id = ? AND dentista_id = ?',
            [paciente_id, dentista_id]
        );

        if (result.affectedRows > 0) {
            res.json({ message: 'Odontograma eliminado exitosamente' });
        } else {
            res.status(404).json({ error: 'Odontograma no encontrado' });
        }
    } catch (error) {
        console.error('Error al eliminar odontograma:', error);
        res.status(500).json({ error: 'Error al eliminar odontograma' });
    }
});

// Servir archivos estáticos
app.use(express.static('public'));



// Iniciar servidor
app.listen(port, '0.0.0.0', () => {
    console.log(`Servidor corriendo en http://72.60.3.165:${port}`);
    
});

