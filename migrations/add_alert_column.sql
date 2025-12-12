-- Agregar columna para controlar alertas de inventario enviadas
ALTER TABLE herramientas ADD COLUMN alert_enviada TINYINT(1) DEFAULT 0;

-- Crear índice para optimizar consultas de inventario bajo
CREATE INDEX idx_herramientas_inventory ON herramientas(cantidad, alert_enviada, dentista_id);
