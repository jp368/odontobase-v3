-- ============================================
-- Script para completar la base de datos de Odontobase
-- Basado en el análisis del archivo SQL completo
-- Compatible con wwebjs (WhatsApp Web.js)
-- ============================================

-- ============================================
-- 1. COLUMNA FALTANTE: herramientas.alert_enviada
-- ============================================
-- Esta columna es necesaria para el servicio de recordatorios (reminderService.js)
-- que usa wwebjs para enviar alertas de inventario bajo

-- Verificar si la columna ya existe antes de agregarla
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'herramientas'
    AND COLUMN_NAME = 'alert_enviada'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `herramientas` ADD COLUMN `alert_enviada` TINYINT(1) DEFAULT 0 COMMENT ''Controla si se ha enviado alerta de inventario bajo'' AFTER `updated_at`',
    'SELECT ''La columna alert_enviada ya existe en la tabla herramientas'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ============================================
-- 2. COLUMNAS FALTANTES EN: historia_clinica
-- ============================================
-- La tabla historia_clinica existe pero le faltan campos que el código JavaScript necesita
-- El código en historia-clinica.js espera estos campos específicos

-- Agregar columna: profesion
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'historia_clinica'
    AND COLUMN_NAME = 'profesion'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `historia_clinica` ADD COLUMN `profesion` VARCHAR(255) DEFAULT NULL AFTER `dentista_id`',
    'SELECT ''La columna profesion ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Agregar columna: motivo_consulta
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'historia_clinica'
    AND COLUMN_NAME = 'motivo_consulta'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `historia_clinica` ADD COLUMN `motivo_consulta` TEXT DEFAULT NULL AFTER `profesion`',
    'SELECT ''La columna motivo_consulta ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Agregar columna: sintomas
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'historia_clinica'
    AND COLUMN_NAME = 'sintomas'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `historia_clinica` ADD COLUMN `sintomas` TEXT DEFAULT NULL AFTER `motivo_consulta`',
    'SELECT ''La columna sintomas ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Agregar columna: tiempo_evolucion
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'historia_clinica'
    AND COLUMN_NAME = 'tiempo_evolucion'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `historia_clinica` ADD COLUMN `tiempo_evolucion` VARCHAR(255) DEFAULT NULL AFTER `sintomas`',
    'SELECT ''La columna tiempo_evolucion ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Agregar columna: enfermedades_sistemicas
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'historia_clinica'
    AND COLUMN_NAME = 'enfermedades_sistemicas'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `historia_clinica` ADD COLUMN `enfermedades_sistemicas` TEXT DEFAULT NULL AFTER `tiempo_evolucion`',
    'SELECT ''La columna enfermedades_sistemicas ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Agregar columna: medicamentos_actuales
-- Nota: Ya existe 'medicamentos', pero el código busca 'medicamentos_actuales'
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'historia_clinica'
    AND COLUMN_NAME = 'medicamentos_actuales'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `historia_clinica` ADD COLUMN `medicamentos_actuales` TEXT DEFAULT NULL AFTER `alergias`',
    'SELECT ''La columna medicamentos_actuales ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Agregar columna: antecedentes_quirurgicos
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'historia_clinica'
    AND COLUMN_NAME = 'antecedentes_quirurgicos'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `historia_clinica` ADD COLUMN `antecedentes_quirurgicos` TEXT DEFAULT NULL AFTER `medicamentos_actuales`',
    'SELECT ''La columna antecedentes_quirurgicos ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Agregar columna: evaluacion_atm
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'historia_clinica'
    AND COLUMN_NAME = 'evaluacion_atm'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `historia_clinica` ADD COLUMN `evaluacion_atm` TEXT DEFAULT NULL AFTER `temperatura`',
    'SELECT ''La columna evaluacion_atm ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Agregar columna: tejidos_blandos
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'historia_clinica'
    AND COLUMN_NAME = 'tejidos_blandos'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `historia_clinica` ADD COLUMN `tejidos_blandos` TEXT DEFAULT NULL AFTER `evaluacion_atm`',
    'SELECT ''La columna tejidos_blandos ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Agregar columna: diagnostico
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'historia_clinica'
    AND COLUMN_NAME = 'diagnostico'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `historia_clinica` ADD COLUMN `diagnostico` TEXT DEFAULT NULL AFTER `tejidos_blandos`',
    'SELECT ''La columna diagnostico ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Agregar columna: plan_tratamiento
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'historia_clinica'
    AND COLUMN_NAME = 'plan_tratamiento'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `historia_clinica` ADD COLUMN `plan_tratamiento` TEXT DEFAULT NULL AFTER `diagnostico`',
    'SELECT ''La columna plan_tratamiento ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- Agregar columna: presupuesto
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'historia_clinica'
    AND COLUMN_NAME = 'presupuesto'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `historia_clinica` ADD COLUMN `presupuesto` DECIMAL(10,2) DEFAULT 0.00 AFTER `plan_tratamiento`',
    'SELECT ''La columna presupuesto ya existe'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ============================================
-- 3. ÍNDICES PARA OPTIMIZACIÓN
-- ============================================

-- Índice para herramientas (inventario bajo) - usado por reminderService.js
SET @idx_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.STATISTICS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'herramientas'
    AND INDEX_NAME = 'idx_herramientas_inventory'
);

SET @sql_idx = IF(@idx_exists = 0,
    'CREATE INDEX `idx_herramientas_inventory` ON `herramientas`(`cantidad`, `alert_enviada`, `dentista_id`)',
    'SELECT ''El índice idx_herramientas_inventory ya existe'' AS message'
);

PREPARE stmt_idx FROM @sql_idx;
EXECUTE stmt_idx;
DEALLOCATE PREPARE stmt_idx;

-- ============================================
-- VERIFICACIÓN FINAL
-- ============================================
SELECT 
    'Verificación de columnas y índices' AS verificacion,
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = DATABASE() 
     AND TABLE_NAME = 'herramientas' 
     AND COLUMN_NAME = 'alert_enviada') AS columna_alert_enviada,
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = DATABASE() 
     AND TABLE_NAME = 'historia_clinica' 
     AND COLUMN_NAME IN ('profesion', 'motivo_consulta', 'sintomas', 'tiempo_evolucion', 
                         'enfermedades_sistemicas', 'medicamentos_actuales', 'antecedentes_quirurgicos',
                         'evaluacion_atm', 'tejidos_blandos', 'diagnostico', 'plan_tratamiento', 'presupuesto')) AS columnas_historia_clinica,
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.STATISTICS 
     WHERE TABLE_SCHEMA = DATABASE() 
     AND TABLE_NAME = 'herramientas' 
     AND INDEX_NAME = 'idx_herramientas_inventory') AS indice_herramientas;

