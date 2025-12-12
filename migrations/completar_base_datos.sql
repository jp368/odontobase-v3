-- ============================================
-- Script para completar la base de datos de Odontobase
-- Ejecutar este script para agregar las tablas y columnas faltantes
-- ============================================

-- ============================================
-- 1. TABLA: historia_clinica (FALTA COMPLETAMENTE)
-- ============================================
CREATE TABLE IF NOT EXISTS `historia_clinica` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `paciente_id` INT NOT NULL,
    `dentista_id` INT NOT NULL,
    `profesion` VARCHAR(255) DEFAULT NULL,
    `motivo_consulta` TEXT DEFAULT NULL,
    `sintomas` TEXT DEFAULT NULL,
    `tiempo_evolucion` VARCHAR(255) DEFAULT NULL,
    `enfermedades_sistemicas` TEXT DEFAULT NULL,
    `alergias` TEXT DEFAULT NULL,
    `medicamentos_actuales` TEXT DEFAULT NULL,
    `antecedentes_quirurgicos` TEXT DEFAULT NULL,
    `antecedentes_familiares` TEXT DEFAULT NULL,
    `evaluacion_atm` TEXT DEFAULT NULL,
    `tejidos_blandos` TEXT DEFAULT NULL,
    `diagnostico` TEXT DEFAULT NULL,
    `plan_tratamiento` TEXT DEFAULT NULL,
    `presupuesto` DECIMAL(10,2) DEFAULT 0.00,
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`paciente_id`) REFERENCES `usuarios`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`dentista_id`) REFERENCES `odontologos`(`id`) ON DELETE CASCADE,
    UNIQUE KEY `unique_patient_history` (`paciente_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 2. TABLA: odontograma (FALTA COMPLETAMENTE)
-- ============================================
CREATE TABLE IF NOT EXISTS `odontograma` (
    `id` INT AUTO_INCREMENT PRIMARY KEY,
    `paciente_id` INT NOT NULL,
    `dentista_id` INT NOT NULL,
    `odontograma_data` LONGTEXT NOT NULL COMMENT 'Datos JSON del odontograma',
    `odontograma_image` LONGTEXT DEFAULT NULL COMMENT 'Imagen base64 del odontograma',
    `created_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    `updated_at` TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
    FOREIGN KEY (`paciente_id`) REFERENCES `usuarios`(`id`) ON DELETE CASCADE,
    FOREIGN KEY (`dentista_id`) REFERENCES `odontologos`(`id`) ON DELETE CASCADE,
    UNIQUE KEY `unique_patient_dentist` (`paciente_id`, `dentista_id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- ============================================
-- 3. COLUMNA FALTANTE: herramientas.alert_enviada
-- ============================================
-- Verificar si la columna ya existe antes de agregarla
SET @col_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.COLUMNS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'herramientas'
    AND COLUMN_NAME = 'alert_enviada'
);

SET @sql = IF(@col_exists = 0,
    'ALTER TABLE `herramientas` ADD COLUMN `alert_enviada` TINYINT(1) DEFAULT 0 COMMENT ''Controla si se ha enviado alerta de inventario bajo''',
    'SELECT ''La columna alert_enviada ya existe en la tabla herramientas'' AS message'
);

PREPARE stmt FROM @sql;
EXECUTE stmt;
DEALLOCATE PREPARE stmt;

-- ============================================
-- 4. ÍNDICES PARA OPTIMIZACIÓN
-- ============================================

-- Índice para herramientas (inventario bajo)
CREATE INDEX IF NOT EXISTS `idx_herramientas_inventory` 
ON `herramientas`(`cantidad`, `alert_enviada`, `dentista_id`);

-- Índice para citas (recordatorios)
-- Verificar si el índice ya existe
SET @idx_exists = (
    SELECT COUNT(*) 
    FROM INFORMATION_SCHEMA.STATISTICS 
    WHERE TABLE_SCHEMA = DATABASE()
    AND TABLE_NAME = 'citas'
    AND INDEX_NAME = 'idx_citas_reminder'
);

SET @sql_idx = IF(@idx_exists = 0,
    'CREATE INDEX `idx_citas_reminder` ON `citas`(`fecha`, `recordatorio_enviado`, `estado`)',
    'SELECT ''El índice idx_citas_reminder ya existe'' AS message'
);

PREPARE stmt_idx FROM @sql_idx;
EXECUTE stmt_idx;
DEALLOCATE PREPARE stmt_idx;

-- ============================================
-- VERIFICACIÓN FINAL
-- ============================================
SELECT 
    'Verificación de tablas y columnas' AS verificacion,
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.TABLES 
     WHERE TABLE_SCHEMA = DATABASE() 
     AND TABLE_NAME IN ('historia_clinica', 'odontograma')) AS tablas_creadas,
    (SELECT COUNT(*) FROM INFORMATION_SCHEMA.COLUMNS 
     WHERE TABLE_SCHEMA = DATABASE() 
     AND TABLE_NAME = 'herramientas' 
     AND COLUMN_NAME = 'alert_enviada') AS columna_alert_enviada;

