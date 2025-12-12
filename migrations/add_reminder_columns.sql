-- ============================================
-- Agregar columnas para rastrear recordatorios de citas
-- ============================================

-- Verificar y agregar columna para confirmación inmediata al agendar
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'citas'
    AND COLUMN_NAME = 'confirmacion_enviada'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `citas` ADD COLUMN `confirmacion_enviada` TINYINT(1) DEFAULT 0 COMMENT ''Indica si se envió confirmación inmediata al agendar''',
    'SELECT ''La columna confirmacion_enviada ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Verificar y agregar columna para recordatorio 3 días antes
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'citas'
    AND COLUMN_NAME = 'recordatorio_3dias'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `citas` ADD COLUMN `recordatorio_3dias` TINYINT(1) DEFAULT 0 COMMENT ''Indica si se envió recordatorio 3 días antes''',
    'SELECT ''La columna recordatorio_3dias ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Verificar y agregar columna para recordatorio 1 día antes
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'citas'
    AND COLUMN_NAME = 'recordatorio_1dia'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `citas` ADD COLUMN `recordatorio_1dia` TINYINT(1) DEFAULT 0 COMMENT ''Indica si se envió recordatorio 1 día antes''',
    'SELECT ''La columna recordatorio_1dia ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

