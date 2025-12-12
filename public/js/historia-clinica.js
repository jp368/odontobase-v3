let currentPatient = null;

// Listen for patient data from parent window
window.addEventListener('message', async (event) => {
    if (event.data.type === 'patientData') {
        currentPatient = event.data.data;
        await renderHistoriaClinica();
        loadExistingHistory();
    }
});

async function renderHistoriaClinica() {
    const container = document.querySelector('.clinical-history-container');
    
    // Calculate age
    const birthDate = new Date(currentPatient.fecha_nacimiento);
    const today = new Date();
    const age = today.getFullYear() - birthDate.getFullYear();



    container.innerHTML = `
        <!-- Sección I: Datos Personales -->
        <section class="clinical-section">
            <h3>I. Datos Personales</h3>
            <div class="form-group">
                <label>Nombre completo:</label>
                <p id="hc-nombre-completo">${currentPatient.nombre} ${currentPatient.apellido}</p>
            </div>
            <div class="form-group">
                <label>Fecha de nacimiento:</label>
                <p id="hc-fecha-nacimiento">${birthDate.toLocaleDateString()}</p>
            </div>
            <div class="form-group">
                <label>Edad:</label>
                <p id="hc-edad">${age} años</p>
            </div>
            <div class="form-group">
                <label>Sexo:</label>
                <p id="hc-sexo">${currentPatient.genero}</p>
            </div>
            <div class="form-group">
                <label>Dirección:</label>
                <p id="hc-direccion">${currentPatient.direccion}</p>
            </div>
            <div class="form-group">
                <label>Teléfono:</label>
                <p id="hc-telefono">${currentPatient.telefono}</p>
            </div>
            <div class="form-group">
                <label>Correo electrónico:</label>
                <p id="hc-correo">${currentPatient.correo}</p>
            </div>
            <div class="form-group">
                <label>Profesión:</label>
                <input type="text" id="hc-profesion" class="form-control">
            </div>
        </section>

        <!-- Sección II: Motivo de Consulta -->
        <section class="clinical-section">
            <h3>II. Motivo de Consulta</h3>
            <div class="form-group">
                <label>Motivo principal:</label>
                <textarea id="hc-motivo-consulta" rows="3" class="form-control"></textarea>
            </div>
            <div class="form-group">
                <label>Síntomas:</label>
                <textarea id="hc-sintomas" rows="3" class="form-control"></textarea>
            </div>
            <div class="form-group">
                <label>Tiempo de evolución:</label>
                <input type="text" id="hc-tiempo-evolucion" class="form-control">
            </div>
        </section>

        <!-- Sección III: Antecedentes Médicos -->
        <section class="clinical-section">
            <h3>III. Antecedentes Médicos</h3>
            <div class="form-group">
                <label>Enfermedades sistémicas:</label>
                <textarea id="hc-enfermedades-sistemicas" rows="3" class="form-control"></textarea>
            </div>
            <div class="form-group">
                <label>Alergias:</label>
                <textarea id="hc-alergias" rows="2" class="form-control"></textarea>
            </div>
            <div class="form-group">
                <label>Medicamentos actuales:</label>
                <textarea id="hc-medicamentos-actuales" rows="2" class="form-control"></textarea>
            </div>
            <div class="form-group">
                <label>Antecedentes quirúrgicos:</label>
                <textarea id="hc-antecedentes-quirurgicos" rows="2" class="form-control"></textarea>
            </div>
            <div class="form-group">
                <label>Antecedentes familiares:</label>
                <textarea id="hc-antecedentes-familiares" rows="2" class="form-control"></textarea>
            </div>
        </section>

        <!-- Sección IV: Exploración Clínica -->
        <section class="clinical-section">
            <h3>IV. Exploración Clínica</h3>
            <div class="form-group">
                <label>Evaluación ATM:</label>
                <textarea id="hc-evaluacion-atm" rows="2" class="form-control"></textarea>
            </div>
            <div class="form-group">
                <label>Tejidos blandos:</label>
                <textarea id="hc-tejidos-blandos" rows="2" class="form-control"></textarea>
            </div>
        </section>

        <!-- Sección V: Odontograma -->
        <section class="clinical-section">
            <h3>V. Odontograma</h3>
            <div class="odontograma-container">
                <div id="odontograma-display" class="odontograma-display">
                    <p class="no-odontograma">No hay odontograma disponible</p>
                </div>
                <div class="odontograma-actions no-print">
                    <button type="button" id="btn-actualizar-odontograma" class="btn-primary">
                        <i class="fas fa-tooth"></i> Actualizar Odontograma
                    </button>
                </div>
            </div>
        </section>

        <!-- Sección VI: Diagnóstico y Plan de Tratamiento -->
        <section class="clinical-section">
            <h3>VI. Diagnóstico y Plan de Tratamiento</h3>
            <div class="form-group">
                <label>Diagnóstico:</label>
                <textarea id="hc-diagnostico" rows="3" class="form-control"></textarea>
            </div>
            <div class="form-group">
                <label>Plan de tratamiento:</label>
                <textarea id="hc-plan-tratamiento" rows="3" class="form-control"></textarea>
            </div>
            <div class="form-group">
                <label>Presupuesto estimado:</label>
                <input type="number" id="hc-presupuesto" class="form-control" step="0.01" min="0">
            </div>
        </section>

        <!-- Sección VII: Historial de Citas -->
        <section class="clinical-section no-print">
            <h3>VII. Historial de Citas</h3>
            <div id="citas-historial-container">
                <p class="loading-text">Cargando citas...</p>
            </div>
        </section>

         
    <section class=" signature-section">
       
        <div class="signature-block">
            <div class="signature-line"></div>
            <p class="signature-label" id="odontologo-firma"></p>
        </div>
    </section>
        
    </div>

    

        <div class="button-group">
            <button type="button" id="btn-guardar-historia" class="btn-primary">Guardar Historia Clínica</button>
            <button type="button" id="btn-imprimir-historia" class="btn-secondary">Imprimir</button>
        </div>
    `;
    insertarFirmaOdontologo();

    function insertarFirmaOdontologo() {
        const odontologo = JSON.parse(localStorage.getItem("user") || "{}");
    
        const nombre = odontologo.nombre || "";
        const apellido = odontologo.apellido || "";
    
        const nombreCompleto = `Dr. ${nombre} ${apellido}`.trim();
    
        const firma = document.getElementById("odontologo-firma");
        if (firma) firma.textContent = nombreCompleto;
    }
    
    
    


    // Add event listeners
    document.getElementById('btn-guardar-historia').addEventListener('click', saveHistoriaClinica);
    document.getElementById('btn-imprimir-historia').addEventListener('click', () => window.print());
    document.getElementById('btn-actualizar-odontograma').addEventListener('click', openOdontograma);
    
    // Cargar odontograma y citas después de renderizar
    // Usar setTimeout para asegurar que el DOM esté completamente renderizado
    setTimeout(async () => {
        await loadOdontograma();
        await loadCitasPaciente();
    }, 100);
}

async function loadExistingHistory() {
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            console.error('No hay token de autenticación');
            return;
        }

        const url = `${CONFIG.ENDPOINTS.HISTORIA_CLINICA}/${currentPatient.id}`;
        console.log('Cargando historia clínica desde:', url);
        
        const response = await fetch(url, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });
        
        if (response.ok) {
            const historiaClinica = await response.json();
            console.log('✅ Historia clínica cargada:', historiaClinica);
            fillFormWithData(historiaClinica);
        } else if (response.status === 404) {
            console.log('ℹ️ No hay historia clínica guardada para este paciente');
        } else {
            console.error('❌ Error al cargar historia clínica:', response.status, response.statusText);
        }
        
        // Cargar odontograma y citas
        await loadOdontograma();
        await loadCitasPaciente();
    } catch (error) {
        console.error('❌ Error al cargar historia clínica:', error);
    }
}

function fillFormWithData(data) {
    const fields = {
        'profesion': 'profesion',
        'motivo-consulta': 'motivo_consulta',
        'sintomas': 'sintomas',
        'tiempo-evolucion': 'tiempo_evolucion',
        'enfermedades-sistemicas': 'enfermedades_sistemicas',
        'alergias': 'alergias',
        'medicamentos-actuales': 'medicamentos_actuales',
        'antecedentes-quirurgicos': 'antecedentes_quirurgicos',
        'antecedentes-familiares': 'antecedentes_familiares',
        'evaluacion-atm': 'evaluacion_atm',
        'tejidos-blandos': 'tejidos_blandos',
        'diagnostico': 'diagnostico',
        'plan-tratamiento': 'plan_tratamiento',
        'presupuesto': 'presupuesto'
    };

    Object.entries(fields).forEach(([elementId, dbField]) => {
        const element = document.getElementById(`hc-${elementId}`);
        if (element && data[dbField] !== undefined) {
            element.value = data[dbField];
        }
    });
}

async function saveHistoriaClinica() {

    if (!currentPatient || !currentPatient.id) {
        await Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'No se ha seleccionado un paciente válido.',
            confirmButtonText: 'Aceptar'
        });
        return;
    }

    try {
        const historiaClinica = {
            paciente_id: currentPatient.id,
            profesion: document.getElementById('hc-profesion').value,
            motivo_consulta: document.getElementById('hc-motivo-consulta').value,
            sintomas: document.getElementById('hc-sintomas').value,
            tiempo_evolucion: document.getElementById('hc-tiempo-evolucion').value,
            enfermedades_sistemicas: document.getElementById('hc-enfermedades-sistemicas').value,
            alergias: document.getElementById('hc-alergias').value,
            medicamentos_actuales: document.getElementById('hc-medicamentos-actuales').value,
            antecedentes_quirurgicos: document.getElementById('hc-antecedentes-quirurgicos').value,
            antecedentes_familiares: document.getElementById('hc-antecedentes-familiares').value,
            evaluacion_atm: document.getElementById('hc-evaluacion-atm').value,
            tejidos_blandos: document.getElementById('hc-tejidos-blandos').value,
            diagnostico: document.getElementById('hc-diagnostico').value,
            plan_tratamiento: document.getElementById('hc-plan-tratamiento').value,
            presupuesto: document.getElementById('hc-presupuesto').value || 0
        };

         console.log('Datos enviados al servidor:', JSON.stringify(historiaClinica, null, 2));

        const token = localStorage.getItem('token');
        if (!token) {
            throw new Error('No hay sesión activa. Por favor, inicia sesión nuevamente.');
        }

        const response = await fetch(CONFIG.ENDPOINTS.HISTORIA_CLINICA, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify(historiaClinica)
        });

        if (!response.ok) {
            let errorMessage = 'Error al guardar historia clínica';
            try {
                const responseData = await response.text();
                console.log('Respuesta del servidor (error):', responseData);
                const errorData = JSON.parse(responseData);
                errorMessage = errorData.error || errorMessage;
            } catch (e) {
                console.error('Error al parsear respuesta:', e);
                const responseText = await response.text();
                errorMessage = responseText || errorMessage;
            }
            throw new Error(errorMessage);
        }

        const responseData = await response.json();
        console.log('✅ Respuesta del servidor:', responseData);

        await Swal.fire({
            icon: 'success',
            title: '¡Éxito!',
            text: responseData.message || 'Historia clínica guardada exitosamente',
            confirmButtonText: 'Aceptar',
            timer: 2000,
            timerProgressBar: true
        });
        
        // Recargar la historia clínica y el odontograma
        await loadExistingHistory();
    } catch (error) {
        console.error('Error completo:', error);
        await Swal.fire({
            icon: 'error',
            title: 'Error',
            text: `Error al guardar historia clínica: ${error.message}`,
            confirmButtonText: 'Aceptar'
        });
    }
}

// Funciones para manejar el odontograma
async function loadOdontograma() {
    if (!currentPatient || !currentPatient.id) {
        console.warn('No hay paciente seleccionado para cargar odontograma');
        displayOdontograma(null);
        return;
    }
    
    try {
        const token = localStorage.getItem('token');
        if (!token) {
            console.error('No hay token de autenticación');
            displayOdontograma(null);
            return;
        }
        
        // Usar CONFIG para construir la URL correcta
        const url = `${CONFIG.ENDPOINTS.ODONTOGRAMA}/${currentPatient.id}`;
        console.log('Cargando odontograma desde:', url);
        
        const response = await fetch(url, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });
        
        if (response.ok) {
            const odontograma = await response.json();
            console.log('✅ Odontograma cargado:', {
                id: odontograma.id,
                paciente_id: odontograma.paciente_id,
                dentista_id: odontograma.dentista_id,
                tiene_data: !!odontograma.odontograma_data,
                tiene_image: !!odontograma.odontograma_image,
                image_length: odontograma.odontograma_image ? odontograma.odontograma_image.length : 0
            });
            
            if (odontograma.odontograma_image) {
                // Asegurar que la imagen tenga el formato correcto
                let imageData = odontograma.odontograma_image;
                if (!imageData.startsWith('data:')) {
                    imageData = 'data:image/jpeg;base64,' + imageData;
                }
                console.log('🖼️ Mostrando imagen del odontograma');
                displayOdontograma(imageData);
            } else if (odontograma.odontograma_data) {
                console.log('⚠️ Odontograma tiene datos pero no imagen');
                displayOdontograma(null);
            } else {
                console.log('⚠️ Odontograma no tiene imagen ni datos');
                displayOdontograma(null);
            }
        } else if (response.status === 404) {
            const errorData = await response.json().catch(() => ({}));
            console.log('❌ No hay odontograma guardado para este paciente:', errorData);
            displayOdontograma(null);
        } else {
            const errorText = await response.text();
            console.error('❌ Error al cargar odontograma:', response.status, response.statusText, errorText);
            displayOdontograma(null);
        }
    } catch (error) {
        console.error('Error al cargar odontograma:', error);
        displayOdontograma(null);
    }
}

function displayOdontograma(imageData) {
    const display = document.getElementById('odontograma-display');
    
    if (!display) {
        console.warn('⚠️ Elemento odontograma-display no encontrado');
        return;
    }
    
    if (imageData) {
        // Asegurar que la imagen tenga el formato correcto
        let imageSrc = imageData;
        if (!imageSrc.startsWith('data:') && !imageSrc.startsWith('http')) {
            imageSrc = 'data:image/jpeg;base64,' + imageSrc;
        }
        
        // Crear imagen con mejor manejo de errores y optimización para impresión
        const img = document.createElement('img');
        img.src = imageSrc;
        img.alt = 'Odontograma del paciente';
        img.style.width = '80%';
        img.style.height = '80%';
        
        // Zoom opcional
        img.style.transform = 'scale(1.75)';
        img.style.transformOrigin = 'center';
        
        // Recorte arriba y abajo sin contenedor
        img.style.clipPath = 'inset(110px 0 100px 0)';
        
       
        img.onerror = function() {
            display.innerHTML = '<p class="no-odontograma">Error al cargar imagen del odontograma</p>';
            console.error('❌ Error al cargar imagen del odontograma');
        };
        
        img.onload = function() {
            console.log('🖼️ Odontograma cargado y mostrado correctamente');
        };
        
        // Limpiar y mostrar solo la imagen (sin controles)
        display.innerHTML = '';
        display.appendChild(img);
    } else {
        display.innerHTML = '<p class="no-odontograma">No hay odontograma disponible</p>';
        console.log('ℹ️ No hay imagen de odontograma para mostrar');
    }
}

// Listener global para actualizaciones del odontograma
window.addEventListener('message', (event) => {
    // Verificar que el mensaje viene de la ventana del odontograma
    if (event.data && event.data.type === 'odontogramaUpdated') {
        console.log('Odontograma actualizado recibido:', event.data);
        // Recargar el odontograma desde el servidor para asegurar que tenemos la versión más reciente
        if (currentPatient && currentPatient.id) {
            loadOdontograma();
        }
    }
});

function openOdontograma() {
    // Abrir el odontograma en una nueva ventana con el paciente cargado
    const odontogramaWindow = window.open('odontograma.html', '_blank');
    
    // Enviar datos del paciente al odontograma después de que se cargue
    setTimeout(() => {
        if (odontogramaWindow && !odontogramaWindow.closed) {
            odontogramaWindow.postMessage({ 
                type: 'patientData', 
                data: currentPatient 
            }, '*');
        }
    }, 1000);
}

async function saveOdontograma(odontogramaData, imageData) {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch(CONFIG.ENDPOINTS.ODONTOGRAMA, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
                'Authorization': 'Bearer ' + token
            },
            body: JSON.stringify({
                paciente_id: currentPatient.id,
                odontograma_data: JSON.stringify(odontogramaData),
                odontograma_image: imageData
            })
        });

        if (response.ok) {
            console.log('Odontograma guardado exitosamente');
            // Recargar el odontograma después de guardar
            await loadOdontograma();
        } else {
            console.error('Error al guardar odontograma');
        }
    } catch (error) {
        console.error('Error al guardar odontograma:', error);
    }
}

async function loadCitasPaciente() {
    if (!currentPatient) {
        console.warn('⚠️ No hay paciente seleccionado');
        return;
    }

    try {
        const token = localStorage.getItem('token');
        if (!token) {
            console.error('No hay token de autenticación');
            return;
        }

        const container = document.getElementById('citas-historial-container');
        if (!container) {
            console.warn('⚠️ Contenedor de citas no encontrado');
            return;
        }

        container.innerHTML = '<p class="loading-text">Cargando citas...</p>';

        const url = `${CONFIG.ENDPOINTS.CITAS}?paciente_id=${currentPatient.id}`;
        console.log('Cargando citas del paciente desde:', url);

        const response = await fetch(url, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });

        if (response.ok) {
            const citas = await response.json();
            console.log('✅ Citas cargadas:', citas);
            displayCitasPaciente(citas);
        } else if (response.status === 404) {
            container.innerHTML = '<p class="no-citas">No hay citas registradas para este paciente</p>';
        } else {
            console.error('❌ Error al cargar citas:', response.status, response.statusText);
            container.innerHTML = '<p class="error-text">Error al cargar las citas</p>';
        }
    } catch (error) {
        console.error('❌ Error al cargar citas del paciente:', error);
        const container = document.getElementById('citas-historial-container');
        if (container) {
            container.innerHTML = '<p class="error-text">Error al cargar las citas</p>';
        }
    }
}

function displayCitasPaciente(citas) {
    const container = document.getElementById('citas-historial-container');
    
    if (!citas || citas.length === 0) {
        container.innerHTML = '<p class="no-citas">No hay citas registradas para este paciente</p>';
        return;
    }

    // Calcular total de ingresos
    const totalIngresos = citas.reduce((sum, cita) => {
        const costo = parseFloat(cita.costo_estimado || 0);
        return sum + costo;
    }, 0);

    const citasHtml = citas.map(cita => {
        const fecha = new Date(cita.fecha);
        const fechaStr = fecha.toLocaleDateString('es-CO', { 
            year: 'numeric', 
            month: 'long', 
            day: 'numeric' 
        });
        const horaStr = fecha.toLocaleTimeString('es-CO', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        const costo = parseFloat(cita.costo_estimado || 0);
        const estadoClass = cita.estado === 'completada' ? 'completada' : 
                           cita.estado === 'cancelada' ? 'cancelada' : 
                           cita.estado === 'confirmada' ? 'confirmada' : 'pendiente';
        
        return `
            <div class="cita-item ${estadoClass}">
                <div class="cita-header">
                    <div class="cita-fecha-hora">
                        <i class="fas fa-calendar"></i>
                        <strong>${fechaStr}</strong>
                        <span class="cita-hora">${horaStr}</span>
                    </div>
                    <span class="cita-estado ${estadoClass}">${cita.estado || 'pendiente'}</span>
                </div>
                <div class="cita-detalles">
                    ${cita.tipo_cita ? `<div class="cita-detail"><i class="fas fa-stethoscope"></i> ${cita.tipo_cita}</div>` : ''}
                    ${cita.motivo ? `<div class="cita-detail"><i class="fas fa-comment"></i> ${cita.motivo}</div>` : ''}
                    ${costo > 0 ? `<div class="cita-detail costo"><i class="fas fa-dollar-sign"></i> <strong>Costo: $${costo.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></div>` : ''}
                </div>
            </div>
        `;
    }).join('');

    const summaryHtml = totalIngresos > 0 ? `
        <div class="citas-summary">
            <div class="summary-item">
                <span class="summary-label">Total de Citas:</span>
                <span class="summary-value">${citas.length}</span>
            </div>
            <div class="summary-item">
                <span class="summary-label">Total Ingresos:</span>
                <span class="summary-value total-ingresos">$${totalIngresos.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</span>
            </div>
        </div>
    ` : '';

    container.innerHTML = summaryHtml + '<div class="citas-list">' + citasHtml + '</div>';
}