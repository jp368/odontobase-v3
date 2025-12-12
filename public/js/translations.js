/**
 * Traducciones al español para el odontograma
 */

const TRANSLATIONS = {
    // Botones principales
    ADULT: "Adulto",
    CHILD: "Niño", 
    RESET: "Limpiar",
    SAVE: "Guardar",
    CLEAR: "Limpiar",
    
    // Header del odontograma
    ODONTOGRAM: "Odontograma",
    OFFICE: "Consultorio",
    PATIENT: "Paciente",
    APPOINTMENT_NUMBER: "Cita No.",
    DATE: "Fecha",
    DENTIST: "Odontólogo",
    
    // Símbolos y tratamientos
    SYMBOLS: {
        CARIES: "Caries",
        DEFINITIVE_CROWN: "Corona Definitiva",
        TEMPORARY_CROWN: "Corona Temporal",
        MISSING_TOOTH: "Diente Ausente",
        FRACTURE: "Fractura",
        IMPLANT: "Implante",
        DIASTEMA: "Diastema",
        EXTRUDED_TOOTH: "Diente Extruido",
        TOOTH_IN_PIN: "Diente en Clavija",
        CURE: "Curación",
        REMOVABLE_PROSTHESIS: "Prótesis Removible",
        MIGRATION: "Migración",
        ROTATION: "Giroversión",
        FUSION: "Fusión",
        ROOT_REMNANT: "Remanente Radicular",
        INTRUDED_TOOTH: "Diente Intruido",
        REMOVABLE_ORTHODONTIC: "Ortodóncico Removible",
        ERUPTING_TOOTH: "Diente en Erupción",
        TRANSPOSITION: "Transposición",
        SUPERNUMERARY: "Supernumerario",
        PULPAL: "Pulpar",
        TOTAL_PROSTHESIS: "Prótesis Total",
        POST_CORE: "Perno Muñón",
        TOTAL_EDENTULOUS: "Edéntulo Total",
        FIXED_ORTHODONTIC: "Ortodóncico Fijo",
        FIXED_PROSTHESIS: "Prótesis Fija",
        MACRODONTIA: "Macrodoncia",
        MICRODONTIA: "Microdoncia",
        IMPACTION: "Impactación",
        ECTOPIC_TOOTH: "Diente Ectópico",
        DISCHROMIC_TOOTH: "Diente Discrómico",
        WORN_SURFACE: "Superficie Desgastada",
        SEMI_IMPACTION: "Semi Impactación"
    },
    
    // Superficies dentales
    SURFACES: {
        MESIAL: "Mesial",
        DISTAL: "Distal",
        VESTIBULAR: "Vestibular",
        LINGUAL: "Lingual",
        OCCLUSAL: "Oclusal",
        INCISAL: "Incisal",
        CERVICAL: "Cervical"
    },
    
    // Mensajes del sistema
    MESSAGES: {
        NO_PATIENT_SELECTED: "No hay paciente seleccionado",
        SEARCH_BY_ID: "Buscar por cédula...",
        SEARCH: "Buscar",
        HOW_TO_USE: "¿Cómo usar?",
        SAVE_ODONTOGRAM: "Guardar Odontograma",
        CLEAR_ODONTOGRAM: "Limpiar Odontograma",
        PATIENT_FOUND: "Paciente encontrado",
        NO_ODONTOGRAM_SAVED: "No hay odontograma guardado para este paciente",
        SAVE_SUCCESS: "Odontograma guardado exitosamente",
        SAVE_ERROR: "Error al guardar el odontograma",
        CLEAR_CONFIRM: "¿Estás seguro de que quieres limpiar todo el odontograma?",
        CLEAR_SUCCESS: "Odontograma limpiado",
        IMPORTANT_REMINDER: "IMPORTANTE: Recuerde que es OBLIGATORIO dar click en 'Guardar Odontograma' para que los cambios se guarden en el historial del paciente."
    },
    
    // Guía de ayuda
    HELP_GUIDE: {
        TITLE: "Guía de Uso del Odontograma",
        SUBTITLE: "Sistema Odontobase",
        DESCRIPTION: "Manual completo para odontólogos",
        INDEX: "Índice",
        INTRODUCTION: "Introducción",
        SYMBOLS_MEANINGS: "Símbolos y Significados",
        BASIC_USE: "Uso Básico",
        ADVANCED_FUNCTIONS: "Funciones Avanzadas",
        TIPS_PRACTICES: "Consejos y Mejores Prácticas",
        TECHNICAL_SUPPORT: "Soporte Técnico"
    }
};

// Función para obtener traducción
function getTranslation(key, subKey = null) {
    if (subKey) {
        return TRANSLATIONS[key] && TRANSLATIONS[key][subKey] ? TRANSLATIONS[key][subKey] : key;
    }
    return TRANSLATIONS[key] || key;
}

// Función para obtener símbolo traducido
function getSymbolTranslation(symbolKey) {
    return TRANSLATIONS.SYMBOLS[symbolKey] || symbolKey;
}

// Función para obtener superficie traducida
function getSurfaceTranslation(surfaceKey) {
    return TRANSLATIONS.SURFACES[surfaceKey] || surfaceKey;
}

// Función para obtener mensaje traducido
function getMessageTranslation(messageKey) {
    return TRANSLATIONS.MESSAGES[messageKey] || messageKey;
}
