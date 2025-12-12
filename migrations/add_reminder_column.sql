-- Agregar columna para controlar recordatorios enviados
ALTER TABLE citas ADD COLUMN recordatorio_enviado TINYINT(1) DEFAULT 0;

-- Crear índice para mejorar performance en consultas de recordatorios
CREATE INDEX idx_citas_reminder ON citas(fecha, recordatorio_enviado, estado);


