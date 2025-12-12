/**
 * Configuración de la aplicación Odontobase
 * Centraliza todas las URLs y configuraciones
 */

const CONFIG = {
    // URLs base de la API
    API_BASE_URL: '/api',
    
    // Endpoints específicos
    ENDPOINTS: {
        LOGIN: '/api/login',
        USUARIOS: '/api/usuarios',
        CITAS: '/api/citas',
        HERRAMIENTAS: '/api/herramienta',
        HISTORIA_CLINICA: '/api/historia-clinica',
        ODONTOGRAMA: '/api/odontograma',
        PERFIL: '/api/perfil'
    },
    
    // Configuración del calendario
    CALENDAR: {
        MAX_WIDTH: '900px',
        CELL_HEIGHT: '80px'
    },
    
    // Configuración de temas
    THEMES: {
        PURPLE: 'purple',
        BLUE: 'blue'
    },
    
    // Configuración de formularios
    FORMS: {
        DEBOUNCE_DELAY: 300, // ms para búsquedas
        AUTO_SAVE_DELAY: 2000 // ms para auto-guardado
    }
};

// Función helper para construir URLs completas
function buildApiUrl(endpoint, params = {}) {
    let url = CONFIG.API_BASE_URL + endpoint;
    
    // Reemplazar parámetros en la URL
    Object.keys(params).forEach(key => {
        url = url.replace(`:${key}`, params[key]);
    });
    
    return url;
}

// Función helper para hacer requests con autenticación
async function apiRequest(url, options = {}) {
    const token = localStorage.getItem('token');
    
    const defaultOptions = {
        headers: {
            'Content-Type': 'application/json',
            ...(token && { 'Authorization': `Bearer ${token}` })
        }
    };
    
    const finalOptions = {
        ...defaultOptions,
        ...options,
        headers: {
            ...defaultOptions.headers,
            ...options.headers
        }
    };
    
    try {
        const response = await fetch(url, finalOptions);
        
        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }
        
        return response;
    } catch (error) {
        console.error('API Request failed:', error);
        throw error;
    }
}
