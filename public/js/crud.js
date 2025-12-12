const contentContainer = document.getElementById('content-container');
const buttons = document.querySelectorAll('.nav-link');

// Toggle de tema
document.addEventListener('DOMContentLoaded', function() {
    const themeToggle = document.getElementById('theme-toggle');
    const body = document.body;
    
    // Cargar tema guardado
    const savedTheme = localStorage.getItem('theme') || 'purple';
    if (savedTheme === 'blue') {
        body.setAttribute('data-theme', 'blue');
        themeToggle.classList.add('active');
    }
    
    // Event listener para el toggle
    themeToggle.addEventListener('click', function() {
        if (body.getAttribute('data-theme') === 'blue') {
            body.removeAttribute('data-theme');
            themeToggle.classList.remove('active');
            localStorage.setItem('theme', 'purple');
        } else {
            body.setAttribute('data-theme', 'blue');
            themeToggle.classList.add('active');
            localStorage.setItem('theme', 'blue');
        }
    });
});

async function fetchUsers() {
    try {
        const response = await fetch('/api/usuarios');
        const users = await response.json();
        return users;
    } catch (error) {
        console.error('Error fetching users:', error);
        return [];
    }
}

document.addEventListener('DOMContentLoaded', () => {
    const contentContainer = document.getElementById('content-container');
    const buttons = document.querySelectorAll('.nav-link');

    // Hamburger menu functionality
    const hamburgerMenu = document.querySelector('.hamburger-menu');
    const navContainer = document.querySelector('.nav-container');
    const hamburgerIcon = document.querySelector('.hamburger-icon');

    if (hamburgerMenu) {
        hamburgerMenu.addEventListener('click', () => {
            navContainer.classList.toggle('open');
            hamburgerIcon.classList.toggle('open');
        });

        // Close menu when clicking outside
        document.addEventListener('click', (e) => {
            if (!navContainer.contains(e.target) && !hamburgerMenu.contains(e.target)) {
                navContainer.classList.remove('open');
                hamburgerIcon.classList.remove('open');
            }
        });
    }

    // Close menu when clicking a nav link on mobile
    const navLinks = document.querySelectorAll('.nav-link');
    navLinks.forEach(link => {
        link.addEventListener('click', () => {
            if (window.innerWidth <= 768) {
                navContainer.classList.remove('open');
                hamburgerIcon.classList.remove('open');
            }
        });
    });


 

// Agregar manejador de estado activo
buttons.forEach(button => {
    button.addEventListener('click', () => {
        // Remover clase active de todos los botones
        buttons.forEach(btn => btn.classList.remove('active'));
        // Agregar clase active al botón clickeado
        button.classList.add('active');
    });
});


    // Event listeners for all buttons
    buttons.forEach(button => {
        button.addEventListener('click', async (event) => {
            const buttonId = event.currentTarget.id;
            contentContainer.innerHTML = '';

        switch (buttonId) {
            case 'btn-add-user':
    contentContainer.innerHTML = `
        <form id="add-user-form" class="user-form">
            <h2>Agregar Paciente</h2>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="nombre">Nombres:</label>
                    <input type="text" id="nombre" name="nombre" required>
                </div>
                <div class="form-group">
                    <label for="apellido">Apellidos:</label>
                    <input type="text" id="apellido" name="apellido" required>
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="cedula">Número de Identificación:</label>
                    <input type="text" id="cedula" name="cedula" required>
                </div>
                <div class="form-group">
                    <label for="fecha_nacimiento">Fecha de Nacimiento:</label>
                    <input type="date" id="fecha_nacimiento" name="fecha_nacimiento" required>
                </div>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="genero">Género:</label>
                    <select id="genero" name="genero" required>
                        <option value="">Seleccione...</option>
                        <option value="Masculino">Masculino</option>
                        <option value="Femenino">Femenino</option>
                        <option value="Otro">Otro</option>
                    </select>
                </div>
                <div class="form-group">
                    <label for="telefono">Teléfono:</label>
                    <input type="tel" id="telefono" name="telefono" required>
                </div>
            </div>
            
            <div class="form-group">
                <label for="correo">Correo Electrónico:</label>
                <input type="email" id="correo" name="correo" required>
            </div>
            
            <div class="form-group">
                <label for="direccion">Dirección:</label>
                <input type="text" id="direccion" name="direccion" required>
            </div>
            
            <div class="form-row">
                <div class="form-group">
                    <label for="contacto_emergencia">Contacto de Emergencia:</label>
                    <input type="text" id="contacto_emergencia" name="contacto_emergencia" required>
                </div>
                <div class="form-group">
                    <label for="telefono_emergencia">Teléfono de Emergencia:</label>
                    <input type="tel" id="telefono_emergencia" name="telefono_emergencia" required>
                </div>
            </div>
            
            <button type="submit" class="btn-primary">Guardar</button>
        </form>
    `;

    // Event listener for form submission
    const form = document.getElementById('add-user-form');
    if (form) {
        form.addEventListener('submit', async (e) => {
            e.preventDefault();
            
            try {
                const formData = {
                    nombre: document.getElementById('nombre').value,
                    apellido: document.getElementById('apellido').value,
                    cedula: document.getElementById('cedula').value,
                    fecha_nacimiento: document.getElementById('fecha_nacimiento').value,
                    genero: document.getElementById('genero').value,
                    telefono: document.getElementById('telefono').value,
                    correo: document.getElementById('correo').value,
                    direccion: document.getElementById('direccion').value,
                    contacto_emergencia: document.getElementById('contacto_emergencia').value,
                    telefono_emergencia: document.getElementById('telefono_emergencia').value
                };

                console.log('Enviando datos:', formData); // Debug log

             const token = localStorage.getItem('token');
            const response = await fetch('/api/usuarios', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify(formData)
            });

                const data = await response.json();

                if (response.ok) {
                    await Swal.fire({
                        icon: 'success',
                        title: '¡Éxito!',
                        text: 'Paciente agregado exitosamente',
                        confirmButtonText: 'Aceptar'
                    });
                    form.reset();
                } else {
                    throw new Error(data.error || 'Error al agregar paciente');
                }
            } catch (error) {
                console.error('Error:', error);
                await Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: `Error al agregar paciente: ${error.message}`,
                    confirmButtonText: 'Aceptar'
                });
            }
        });
    } else {
        console.error('Form element not found');
    }
    break;

             // ...existing code...

             case 'btn-search-user':
                contentContainer.innerHTML = `
                    <form id="search-user-form">
                        <h2>Buscar Paciente</h2>
                        <div class="form-group">
                            <label for="search-user-cedula">Número de Identificación:</label>
                            <input type="text" id="search-user-cedula" required>
                        </div>
                        <button type="submit">Buscar</button>
            
                        <div id="user-info" style="display:none;">
                            <h3>Información del Paciente</h3>
                            <div class="user-details">
                                <div class="form-group">
                                    <label>Nombres:</label>
                                    <p id="user-nombre"></p>
                                </div>
                                <div class="form-group">
                                    <label>Apellidos:</label>
                                    <p id="user-apellido"></p>
                                </div>
                                <div class="form-group">
                                    <label>Número de Identificación:</label>
                                    <p id="user-cedula"></p>
                                </div>
                                <div class="form-group">
                                    <label>Fecha de Nacimiento:</label>
                                    <p id="user-fecha-nacimiento"></p>
                                </div>
                                <div class="form-group">
                                    <label>Género:</label>
                                    <p id="user-genero"></p>
                                </div>
                                <div class="form-group">
                                    <label>Teléfono:</label>
                                    <p id="user-telefono"></p>
                                </div>
                                <div class="form-group">
                                    <label>Correo Electrónico:</label>
                                    <p id="user-correo"></p>
                                </div>
                                <div class="form-group">
                                    <label>Dirección:</label>
                                    <p id="user-direccion"></p>
                                </div>
                                <div class="form-group">
                                    <label>Contacto de Emergencia:</label>
                                    <p id="user-contacto-emergencia"></p>
                                </div>
                                <div class="form-group">
                                    <label>Teléfono de Emergencia:</label>
                                    <p id="user-telefono-emergencia"></p>
                                </div>
                            </div>
                            <div class="button-group">
                                <button type="button" class="nav-link" id="btn-actualizar-user">Actualizar Paciente</button>
                                <button type="button" class="nav-link" id="btn-borrar-user">Eliminar Paciente</button>
                            </div>
                        </div>
                    </form>
                `;
            
                document.getElementById('search-user-form').addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const cedula = document.getElementById('search-user-cedula').value;
                    const userInfo = document.getElementById('user-info');
            
                    try {
                        const token = localStorage.getItem('token');
                            const response = await fetch(`/api/usuarios/cedula/${cedula}`, {
                                headers: {
                                    'Authorization': 'Bearer ' + token
                                }
                            });                        
                    if (response.ok) {
                            const user = await response.json();
                            const fechaNacimiento = new Date(user.fecha_nacimiento).toLocaleDateString();
            
                            document.getElementById('user-nombre').textContent = user.nombre;
                            document.getElementById('user-apellido').textContent = user.apellido;
                            document.getElementById('user-cedula').textContent = user.cedula;
                            document.getElementById('user-fecha-nacimiento').textContent = fechaNacimiento;
                            document.getElementById('user-genero').textContent = user.genero;
                            document.getElementById('user-telefono').textContent = user.telefono;
                            document.getElementById('user-correo').textContent = user.correo;
                            document.getElementById('user-direccion').textContent = user.direccion;
                            document.getElementById('user-contacto-emergencia').textContent = user.contacto_emergencia;
                            document.getElementById('user-telefono-emergencia').textContent = user.telefono_emergencia;
                            
                            userInfo.style.display = 'block';
                            userInfo.dataset.userId = user.id;
            
                            // Event listener for update button
                            document.getElementById('btn-actualizar-user').addEventListener('click', async () => {
                                // Llamar directamente a la función de actualización con el usuario encontrado
                                try {
                                    // Crear modal para el formulario de actualización
                                    const modal = document.createElement('div');
                                    modal.className = 'modal';
                                    modal.id = 'update-user-modal';
                                    modal.innerHTML = `
                                        <div class="modal-content">
                                            <div class="modal-header">
                                                <h2>Actualizar Información del Paciente</h2>
                                                <span class="close">&times;</span>
                                            </div>
                                            <div class="modal-body">
                                                <form id="update-user-form">
                                                    <input type="hidden" id="user-id" value="${user.id}">
                                                    
                                                    <div class="form-row">
                                                        <div class="form-group">
                                                            <label for="update-nombre">Nombres:</label>
                                                            <input type="text" id="update-nombre" value="${user.nombre}" required>
                                                        </div>
                                                        <div class="form-group">
                                                            <label for="update-apellido">Apellidos:</label>
                                                            <input type="text" id="update-apellido" value="${user.apellido}" required>
                                                        </div>
                                                    </div>
                                                    
                                                    <div class="form-row">
                                                        <div class="form-group">
                                                            <label for="update-cedula">Número de Identificación:</label>
                                                            <input type="text" id="update-cedula" value="${user.cedula}" required>
                                                        </div>
                                                        <div class="form-group">
                                                            <label for="update-fecha_nacimiento">Fecha de Nacimiento:</label>
                                                            <input type="date" id="update-fecha_nacimiento" value="${user.fecha_nacimiento.split('T')[0]}" required>
                                                        </div>
                                                    </div>
                                                    
                                                    <div class="form-row">
                                                        <div class="form-group">
                                                            <label for="update-genero">Género:</label>
                                                            <select id="update-genero" required>
                                                                <option value="Masculino" ${user.genero === 'Masculino' ? 'selected' : ''}>Masculino</option>
                                                                <option value="Femenino" ${user.genero === 'Femenino' ? 'selected' : ''}>Femenino</option>
                                                                <option value="Otro" ${user.genero === 'Otro' ? 'selected' : ''}>Otro</option>
                                                            </select>
                                                        </div>
                                                        <div class="form-group">
                                                            <label for="update-telefono">Teléfono:</label>
                                                            <input type="tel" id="update-telefono" value="${user.telefono}" required>
                                                        </div>
                                                    </div>
                                                    
                                                    <div class="form-group">
                                                        <label for="update-correo">Correo Electrónico:</label>
                                                        <input type="email" id="update-correo" value="${user.correo}" required>
                                                    </div>
                                                    
                                                    <div class="form-group">
                                                        <label for="update-direccion">Dirección:</label>
                                                        <input type="text" id="update-direccion" value="${user.direccion}" required>
                                                    </div>
                                                    
                                                    <div class="form-row">
                                                        <div class="form-group">
                                                            <label for="update-contacto_emergencia">Contacto de Emergencia:</label>
                                                            <input type="text" id="update-contacto_emergencia" value="${user.contacto_emergencia}" required>
                                                        </div>
                                                        <div class="form-group">
                                                            <label for="update-telefono_emergencia">Teléfono de Emergencia:</label>
                                                            <input type="tel" id="update-telefono_emergencia" value="${user.telefono_emergencia}" required>
                                                        </div>
                                                    </div>
                                                    
                                                    <div class="modal-footer">
                                                        <button type="submit" class="btn-primary">Actualizar</button>
                                                        <button type="button" class="btn-secondary close-modal">Cancelar</button>
                                                    </div>
                                                </form>
                                            </div>
                                        </div>
                                    `;
                                    
                                    document.body.appendChild(modal);
                                    modal.style.display = 'block';
                                    
                                    // Cerrar modal
                                    const closeModal = () => {
                                        modal.style.display = 'none';
                                        modal.remove();
                                    };
                                    
                                    modal.querySelector('.close').onclick = closeModal;
                                    modal.querySelector('.close-modal').onclick = closeModal;
                                    window.onclick = (event) => {
                                        if (event.target === modal) {
                                            closeModal();
                                        }
                                    };
                    
                                    // Añadir event listener al formulario de actualización
                                    document.getElementById('update-user-form').addEventListener('submit', async (event) => {
                                        event.preventDefault();
                                        const userId = document.getElementById('user-id').value;
                                        
                                        // Recoger todos los valores actualizados
                                        const updatedData = {
                                            nombre: document.getElementById('update-nombre').value,
                                            apellido: document.getElementById('update-apellido').value,
                                            cedula: document.getElementById('update-cedula').value,
                                            fecha_nacimiento: document.getElementById('update-fecha_nacimiento').value,
                                            genero: document.getElementById('update-genero').value,
                                            telefono: document.getElementById('update-telefono').value,
                                            correo: document.getElementById('update-correo').value,
                                            direccion: document.getElementById('update-direccion').value,
                                            contacto_emergencia: document.getElementById('update-contacto_emergencia').value,
                                            telefono_emergencia: document.getElementById('update-telefono_emergencia').value
                                        };
                    
                                        try {
                                            const token = localStorage.getItem('token');
                                            const updateResponse = await fetch(`/api/usuarios/${userId}`, {
                                                method: 'PUT',
                                                headers: {
                                                    'Content-Type': 'application/json',
                                                    'Authorization': 'Bearer ' + token
                                                },
                                                body: JSON.stringify(updatedData)
                                            });
                    
                                            if (updateResponse.ok) {
                                                await Swal.fire({
                                                    icon: 'success',
                                                    title: '¡Éxito!',
                                                    text: 'Paciente actualizado exitosamente',
                                                    confirmButtonText: 'Aceptar'
                                                });
                                                closeModal();
                                                // Recargar la información del usuario
                                                document.getElementById('search-user-form').dispatchEvent(new Event('submit'));
                                            } else {
                                                const errorData = await updateResponse.json();
                                                throw new Error(errorData.error || 'Error al actualizar paciente');
                                            }
                                        } catch (error) {
                                            console.error('Error:', error);
                                            await Swal.fire({
                                                icon: 'error',
                                                title: 'Error',
                                                text: `Error al actualizar paciente: ${error.message}`,
                                                confirmButtonText: 'Aceptar'
                                            });
                                        }
                                    });
                                } catch (error) {
                                    console.error('Error:', error);
                                    await Swal.fire({
                                        icon: 'error',
                                        title: 'Error',
                                        text: 'Error al abrir el formulario de actualización',
                                        confirmButtonText: 'Aceptar'
                                    });
                                }
                            });
            
                            // Event listener for delete button
                            document.getElementById('btn-borrar-user').addEventListener('click', () => {
                                document.getElementById('btn-delete-user').click();
                                
                                setTimeout(() => {
                                    const searchCedulaInput = document.getElementById('search-cedula');
                                    if (searchCedulaInput) {
                                        searchCedulaInput.value = user.cedula;
                                        document.getElementById('delete-user-form').dispatchEvent(new Event('submit'));
                                    }
                                }, 100);
                            });
            
                        } else {
                            await Swal.fire({
                                icon: 'error',
                                title: 'Paciente no encontrado',
                                text: 'No se encontró un paciente con ese número de identificación',
                                confirmButtonText: 'Aceptar'
                            });
                        }
                    } catch (error) {
                        console.error('Error:', error);
                        await Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: 'Error al buscar paciente',
                            confirmButtonText: 'Aceptar'
                        });
                    }
                });
                break;




                        case 'btn-historia-clinica':
            contentContainer.innerHTML = `
                <div class="search-patient-section user-form">
                    <form id="search-history-form">
                        <h2>Buscar Paciente para Historia Clínica</h2>
                        <div class="form-group">
                            <label for="search-cedula">Número de Identificación:</label>
                            <div class="input-group">
                                <input type="text" id="search-cedula" class="form-control" required>
                                <button type="submit" class="btn-primary">
                                    <i class="fas fa-search"></i> Buscar
                                </button>
                            </div>
                        </div>
                    </form>
                </div>
            `; 

            // Cambiar el event listener al formulario en lugar del botón
            document.getElementById('search-history-form').addEventListener('submit', async (e) => {
                e.preventDefault();
                const cedula = document.getElementById('search-cedula').value;
                if (!cedula) {
                    await Swal.fire({
                        icon: 'warning',
                        title: 'Campo requerido',
                        text: 'Por favor ingrese un número de identificación',
                        confirmButtonText: 'Aceptar'
                    });
                    return;
                }

                try {
                    const token = localStorage.getItem('token');
                    const response = await fetch(`/api/usuarios/cedula/${cedula}`, {
                        headers: {
                            'Authorization': 'Bearer ' + token
                        }
                    });
                    if (response.ok) {
                        const patient = await response.json();
                        const historiaWindow = window.open('historia-clinica.html', '_blank');
                        
                        historiaWindow.addEventListener('load', () => {
                            historiaWindow.postMessage({ type: 'patientData', data: patient }, '*');
                        });
                    } else {
                        await Swal.fire({
                            icon: 'error',
                            title: 'Paciente no encontrado',
                            text: 'No se encontró un paciente con ese número de identificación',
                            confirmButtonText: 'Aceptar'
                        });
                    }
                } catch (error) {
                    console.error('Error:', error);
                    await Swal.fire({
                        icon: 'error',
                        title: 'Error',
                        text: 'Error al buscar paciente',
                        confirmButtonText: 'Aceptar'
                    });
                }
            });
            break;
            // ...existing code...

            case 'btn-update-user':
                contentContainer.innerHTML = `
                    <form id="search-update-form">
                        <h2>Actualizar Paciente</h2>
                        <div class="form-group">
                            <label for="search-cedula">Número de Identificación:</label>
                            <input type="text" id="search-cedula" required>
                        </div>
                        <button type="submit">Buscar</button>
                    </form>
                `;
            
                document.getElementById('search-update-form').addEventListener('submit', async (e) => {
                    e.preventDefault();
                    const cedula = document.getElementById('search-cedula').value;
            
                    try {
                        const token = localStorage.getItem('token');
                        const response = await fetch(`/api/usuarios/cedula/${cedula}`, {
                            headers: {
                                'Authorization': 'Bearer ' + token
                            }
                        });
                        const data = await response.json();
            
                        if (response.ok) {
                            // Crear modal para el formulario de actualización
                            const modal = document.createElement('div');
                            modal.className = 'modal';
                            modal.id = 'update-user-modal';
                            modal.innerHTML = `
                                <div class="modal-content">
                                    <div class="modal-header">
                                        <h2>Actualizar Información del Paciente</h2>
                                        <span class="close">&times;</span>
                                    </div>
                                    <div class="modal-body">
                                        <form id="update-user-form">
                                            <input type="hidden" id="user-id" value="${data.id}">
                                            
                                            <div class="form-row">
                                                <div class="form-group">
                                                    <label for="update-nombre">Nombres:</label>
                                                    <input type="text" id="update-nombre" value="${data.nombre}" required>
                                                </div>
                                                <div class="form-group">
                                                    <label for="update-apellido">Apellidos:</label>
                                                    <input type="text" id="update-apellido" value="${data.apellido}" required>
                                                </div>
                                            </div>
                                            
                                            <div class="form-row">
                                                <div class="form-group">
                                                    <label for="update-cedula">Número de Identificación:</label>
                                                    <input type="text" id="update-cedula" value="${data.cedula}" required>
                                                </div>
                                                <div class="form-group">
                                                    <label for="update-fecha_nacimiento">Fecha de Nacimiento:</label>
                                                    <input type="date" id="update-fecha_nacimiento" value="${data.fecha_nacimiento.split('T')[0]}" required>
                                                </div>
                                            </div>
                                            
                                            <div class="form-row">
                                                <div class="form-group">
                                                    <label for="update-genero">Género:</label>
                                                    <select id="update-genero" required>
                                                        <option value="Masculino" ${data.genero === 'Masculino' ? 'selected' : ''}>Masculino</option>
                                                        <option value="Femenino" ${data.genero === 'Femenino' ? 'selected' : ''}>Femenino</option>
                                                        <option value="Otro" ${data.genero === 'Otro' ? 'selected' : ''}>Otro</option>
                                                    </select>
                                                </div>
                                                <div class="form-group">
                                                    <label for="update-telefono">Teléfono:</label>
                                                    <input type="tel" id="update-telefono" value="${data.telefono}" required>
                                                </div>
                                            </div>
                                            
                                            <div class="form-group">
                                                <label for="update-correo">Correo Electrónico:</label>
                                                <input type="email" id="update-correo" value="${data.correo}" required>
                                            </div>
                                            
                                            <div class="form-group">
                                                <label for="update-direccion">Dirección:</label>
                                                <input type="text" id="update-direccion" value="${data.direccion}" required>
                                            </div>
                                            
                                            <div class="form-row">
                                                <div class="form-group">
                                                    <label for="update-contacto_emergencia">Contacto de Emergencia:</label>
                                                    <input type="text" id="update-contacto_emergencia" value="${data.contacto_emergencia}" required>
                                                </div>
                                                <div class="form-group">
                                                    <label for="update-telefono_emergencia">Teléfono de Emergencia:</label>
                                                    <input type="tel" id="update-telefono_emergencia" value="${data.telefono_emergencia}" required>
                                                </div>
                                            </div>
                                            
                                            <div class="modal-footer">
                                                <button type="submit" class="btn-primary">Actualizar</button>
                                                <button type="button" class="btn-secondary close-modal">Cancelar</button>
                                            </div>
                                        </form>
                                    </div>
                                </div>
                            `;
                            
                            document.body.appendChild(modal);
                            modal.style.display = 'block';
                            
                            // Cerrar modal
                            const closeModal = () => {
                                modal.style.display = 'none';
                                modal.remove();
                            };
                            
                            modal.querySelector('.close').onclick = closeModal;
                            modal.querySelector('.close-modal').onclick = closeModal;
                            window.onclick = (event) => {
                                if (event.target === modal) {
                                    closeModal();
                                }
                            };
            
                            // Añadir event listener al formulario de actualización
                            document.getElementById('update-user-form').addEventListener('submit', async (event) => {
                                event.preventDefault();
                                const userId = document.getElementById('user-id').value;
                                
                                // Recoger todos los valores actualizados
                                const updatedData = {
                                    nombre: document.getElementById('update-nombre').value,
                                    apellido: document.getElementById('update-apellido').value,
                                    cedula: document.getElementById('update-cedula').value,
                                    fecha_nacimiento: document.getElementById('update-fecha_nacimiento').value,
                                    genero: document.getElementById('update-genero').value,
                                    telefono: document.getElementById('update-telefono').value,
                                    correo: document.getElementById('update-correo').value,
                                    direccion: document.getElementById('update-direccion').value,
                                    contacto_emergencia: document.getElementById('update-contacto_emergencia').value,
                                    telefono_emergencia: document.getElementById('update-telefono_emergencia').value
                                };
            
                                try {
                                    const token = localStorage.getItem('token');
                                    const updateResponse = await fetch(`/api/usuarios/${userId}`, {
                                        method: 'PUT',
                                        headers: {
                                            'Content-Type': 'application/json',
                                            'Authorization': 'Bearer ' + token
                                        },
                                        body: JSON.stringify(updatedData)
                                    });
            
                                    if (updateResponse.ok) {
                                        await Swal.fire({
                                            icon: 'success',
                                            title: '¡Éxito!',
                                            text: 'Paciente actualizado exitosamente',
                                            confirmButtonText: 'Aceptar'
                                        });
                                        closeModal();
                                        document.getElementById('search-cedula').value = '';
                                    } else {
                                        const errorData = await updateResponse.json();
                                        throw new Error(errorData.error || 'Error al actualizar paciente');
                                    }
                                } catch (error) {
                                    console.error('Error:', error);
                                    await Swal.fire({
                                        icon: 'error',
                                        title: 'Error',
                                        text: `Error al actualizar paciente: ${error.message}`,
                                        confirmButtonText: 'Aceptar'
                                    });
                                }
                            });
                        } else {
                            await Swal.fire({
                                icon: 'error',
                                title: 'Paciente no encontrado',
                                text: 'No se encontró un paciente con ese número de identificación',
                                confirmButtonText: 'Aceptar'
                            });
                        }
                    } catch (error) {
                        console.error('Error:', error);
                        await Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: 'Error al buscar paciente',
                            confirmButtonText: 'Aceptar'
                        });
                    }
                });
                break;


   // ...existing code...




    case 'btn-delete-user':
    contentContainer.innerHTML = `
        <form id="delete-user-form">
            <h2>Eliminar Paciente</h2>
            <div class="form-group">
                <label for="search-cedula">Número de Identificación:</label>
                <input type="text" id="search-cedula" required>
            </div>
            <button type="submit">Buscar</button>
        </form>
        <div id="user-info" style="display:none;" class="user-details"></div>
    `;

    document.getElementById('delete-user-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        const cedula = document.getElementById('search-cedula').value;

        try {
            // Primero buscar el usuario
            const token = localStorage.getItem('token');
            const searchResponse = await fetch(`/api/usuarios/cedula/${cedula}`, {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            });
            
            if (!searchResponse.ok) {
                throw new Error('Paciente no encontrado');
            }

            const user = await searchResponse.json();
            
            const result = await Swal.fire({
                title: '¿Estás seguro?',
                text: `¿Estás seguro que quieres eliminar al paciente ${user.nombre} ${user.apellido} con cédula ${user.cedula}?`,
                icon: 'warning',
                showCancelButton: true,
                confirmButtonColor: '#d33',
                cancelButtonColor: '#3085d6',
                confirmButtonText: 'Sí, eliminar',
                cancelButtonText: 'Cancelar'
            });

            if (result.isConfirmed) {
                const deleteResponse = await fetch(`/api/usuarios/${user.id}`, {
                    method: 'DELETE',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token
                    }
                });

                if (!deleteResponse.ok) {
                    throw new Error('Error al eliminar paciente');
                }

                await Swal.fire({
                    icon: 'success',
                    title: '¡Éxito!',
                    text: 'Paciente eliminado exitosamente',
                    confirmButtonText: 'Aceptar'
                });
                document.getElementById('search-cedula').value = '';
            }
        } catch (error) {
            console.error('Error:', error);
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message,
                confirmButtonText: 'Aceptar'
            });
        }
    });
    break;

    //Agendar Cita
    case 'btn-add-appointment':
    contentContainer.innerHTML = `
        <form id="appointment-form" class="appointment-form">
            <h2>Agendar Cita</h2>
            
            <!-- Búsqueda del paciente -->
            <div class="search-section">
                <div class="form-group">
                    <label for="patient-cedula">Número de Identificación del Paciente:</label>
                    <input type="text" id="patient-cedula" required>
                </div>

                <!-- Información del paciente -->
                <div id="patient-info" style="display:none;" class="patient-info-card">
                    <h3>Información del Paciente</h3>
                    <div class="patient-details">
                        <div class="info-row">
                            <p><strong>Nombre:</strong> <span id="patient-name"></span></p>
                            <p><strong>Cédula:</strong> <span id="patient-cedula-display"></span></p>
                        </div>
                        <div class="info-row">
                            <p><strong>Teléfono:</strong> <span id="patient-phone"></span></p>
                            <p><strong>Correo:</strong> <span id="patient-email"></span></p>
                        </div>
                        <div class="info-row">
                            <p><strong>Contacto Emergencia:</strong> <span id="patient-emergency-contact"></span></p>
                            <p><strong>Teléfono Emergencia:</strong> <span id="patient-emergency-phone"></span></p>
                        </div>
                        <input type="hidden" id="patient-id">
                    </div>
                </div>
            </div>

            <!-- Detalles de la cita -->
            <div class="appointment-details">
                <div class="form-row">
                    <div class="form-group">
                        <label for="appointment-date">Fecha de la Cita:</label>
                        <input type="date" id="appointment-date" required>
                    </div>
                    <div class="form-group">
                        <label for="appointment-time">Hora de la Cita:</label>
                        <input type="time" id="appointment-time" required>
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="appointment-type">Tipo de Cita:</label>
                        <select id="appointment-type" required>
                            <option value="">Seleccione el tipo de cita</option>
                            <option value="consulta_general">Consulta General</option>
                            <option value="limpieza">Limpieza Dental</option>
                            <option value="extraccion">Extracción</option>
                            <option value="endodoncia">Endodoncia</option>
                            <option value="ortodoncia">Ortodoncia</option>
                            <option value="blanqueamiento">Blanqueamiento</option>
                            <option value="emergencia">Emergencia</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="appointment-duration">Duración:</label>
                        <select id="appointment-duration" required>
                            <option value="30">30 minutos</option>
                            <option value="45">45 minutos</option>
                            <option value="60">1 hora</option>
                            <option value="90">1 hora 30 minutos</option>
                            <option value="120">2 horas</option>
                        </select>
                    </div>
                </div>

                <div class="form-row">
                    <div class="form-group">
                        <label for="appointment-status">Estado de la Cita:</label>
                        <select id="appointment-status" required>
                            <option value="pendiente">Pendiente</option>
                            <option value="confirmada">Confirmada</option>
                            <option value="cancelada">Cancelada</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="appointment-cost">Costo Estimado:</label>
                        <input type="number" id="appointment-cost" min="0" step="0.01">
                    </div>
                </div>

                <div class="form-group">
                    <label for="appointment-reason">Motivo de la Consulta:</label>
                    <textarea id="appointment-reason" rows="3" required></textarea>
                </div>

                <div class="form-group">
                    <label for="appointment-treatment">Tratamiento Previsto:</label>
                    <textarea id="appointment-treatment" rows="3"></textarea>
                </div>

                <div class="form-group">
                    <label for="appointment-notes">Observaciones:</label>
                    <textarea id="appointment-notes" rows="3"></textarea>
                </div>

                <button type="submit" class="btn-primary">Agendar Cita</button>
            </div>
        </form>
    `;

    // Event listener for patient search
    document.getElementById('patient-cedula').addEventListener('input', async (e) => {
        const cedula = e.target.value.trim();
        const patientInfo = document.getElementById('patient-info');
        
        if (cedula) {
            try {
                const token = localStorage.getItem('token');
                const response = await fetch(`/api/usuarios/cedula/${cedula}`, {
                    headers: {
                        'Authorization': 'Bearer ' + token
                    }
                });
                if (response.ok) {
                    const patient = await response.json();
                    document.getElementById('patient-name').textContent = `${patient.nombre} ${patient.apellido}`;
                    document.getElementById('patient-cedula-display').textContent = patient.cedula;
                    document.getElementById('patient-phone').textContent = patient.telefono;
                    document.getElementById('patient-email').textContent = patient.correo;
                    document.getElementById('patient-emergency-contact').textContent = patient.contacto_emergencia;
                    document.getElementById('patient-emergency-phone').textContent = patient.telefono_emergencia;
                    document.getElementById('patient-id').value = patient.id;
                    
                    patientInfo.style.display = 'block';
                } else {
                    patientInfo.style.display = 'none';
                    document.getElementById('patient-id').value = '';
                }
            } catch (error) {
                console.error('Error:', error);
                patientInfo.style.display = 'none';
                document.getElementById('patient-id').value = '';
            }
        } else {
            patientInfo.style.display = 'none';
            document.getElementById('patient-id').value = '';
        }
    });

    // Form submission handler
    document.getElementById('appointment-form').addEventListener('submit', async (e) => {
        e.preventDefault();
        try {
            const patientId = document.getElementById('patient-id').value;
            
            if (!patientId) {
                await Swal.fire({
                    icon: 'warning',
                    title: 'Paciente requerido',
                    text: 'Por favor, busque un paciente válido primero',
                    confirmButtonText: 'Aceptar'
                });
                return;
            }

            const date = document.getElementById('appointment-date').value;
            const time = document.getElementById('appointment-time').value;
            const dateTime = `${date}T${time}`;

            const appointmentData = {
                paciente_id: patientId,
                fecha: dateTime,
                tipo_cita: document.getElementById('appointment-type').value,
                duracion: document.getElementById('appointment-duration').value,
                motivo: document.getElementById('appointment-reason').value,
                estado: document.getElementById('appointment-status').value,
                tratamiento_previsto: document.getElementById('appointment-treatment').value,
                observaciones: document.getElementById('appointment-notes').value || '',
                costo_estimado: document.getElementById('appointment-cost').value || 0
            };

            const token = localStorage.getItem('token');
            const response = await fetch('/api/citas', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    'Authorization': 'Bearer ' + token
                },
                body: JSON.stringify(appointmentData)
            });

            if (response.ok) {
                await Swal.fire({
                    icon: 'success',
                    title: '¡Éxito!',
                    text: 'Cita agendada exitosamente',
                    confirmButtonText: 'Aceptar'
                });
                e.target.reset();
                document.getElementById('patient-info').style.display = 'none';
            } else {
                const errorData = await response.json();
                throw new Error(errorData.error || 'Error al agendar cita');
            }
        } catch (error) {
            console.error('Error:', error);
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error al agendar cita: ' + error.message,
                confirmButtonText: 'Aceptar'
            });
        }
    });
    break;
    
    //calendario
    case 'btn-view-calendar':
    contentContainer.innerHTML = `
       
      <div class="calendar-container"> 
      <div class="calendar-header">
            <button id="show-all-appointments" class="btn-show-all">
                <i class="fas fa-history"></i> Mostrar Todas las Citas
            </button>
        </div>
        <div id="calendar"></div>
      
      </div>
         
        <div id="appointment-modal" class="modal" style="position: fixed; z-index: 9999;">
            <div class="modal-content">
                <span class="close">&times;</span>
                <h2>Detalles de la Cita</h2>
                <form id="reschedule-form">
                    <div class="form-group">
                        <label>Paciente:</label>
                        <p id="modal-patient-name"></p>
                    </div>
                    <div class="form-row">
                        <div class="form-group">
                            <label for="reschedule-date">Fecha de la Cita:</label>
                            <input type="date" id="reschedule-date" required>
                        </div>
                        <div class="form-group">
                            <label for="reschedule-time">Hora de la Cita:</label>
                            <input type="time" id="reschedule-time" required>
                        </div>
                    </div>
                    <div class="form-group">
                        <label for="reschedule-type">Tipo de Cita:</label>
                        <select id="reschedule-type" required>
                            <option value="consulta_general">Consulta General</option>
                            <option value="limpieza">Limpieza Dental</option>
                            <option value="extraccion">Extracción</option>
                            <option value="endodoncia">Endodoncia</option>
                            <option value="ortodoncia">Ortodoncia</option>
                            <option value="blanqueamiento">Blanqueamiento</option>
                            <option value="emergencia">Emergencia</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="reschedule-duration">Duración:</label>
                        <select id="reschedule-duration" required>
                            <option value="30">30 minutos</option>
                            <option value="45">45 minutos</option>
                            <option value="60">1 hora</option>
                            <option value="90">1 hora 30 minutos</option>
                            <option value="120">2 horas</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="reschedule-reason">Motivo de la Consulta:</label>
                        <textarea id="reschedule-reason" rows="3" required></textarea>
                    </div>
                    <div class="form-group">
                        <label for="reschedule-treatment">Tratamiento Previsto:</label>
                        <textarea id="reschedule-treatment" rows="3"></textarea>
                    </div>
                    <div class="form-group">
                        <label for="reschedule-status">Estado:</label>
                        <select id="reschedule-status" required>
                            <option value="pendiente">Pendiente</option>
                            <option value="confirmada">Confirmada</option>
                            <option value="completada">Completada</option>
                            <option value="cancelada">Cancelada</option>
                            <option value="no_asistio">No Asistió</option>
                        </select>
                    </div>
                    <div class="form-group">
                        <label for="reschedule-notes">Observaciones:</label>
                        <textarea id="reschedule-notes" rows="3"></textarea>
                    </div>
                    <div class="form-group">
                        <label for="reschedule-cost">Costo Estimado:</label>
                        <input type="number" id="reschedule-cost" min="0" step="0.01">
                    </div>
                    <button type="submit">Actualizar Cita</button>
                </form>
            </div>
        </div>
        
        <!-- Modal para mostrar todas las citas -->
        <div id="all-appointments-modal" class="modal" style="position: fixed; z-index: 9999;">
            <div class="modal-content large-modal">
                <div class="modal-header">
                    <h2><i class="fas fa-history"></i> Historial de Citas</h2>
                    <span class="close">&times;</span>
                </div>
                <div class="modal-body">
                    <div class="appointments-filters">
                        <div class="filter-group">
                            <label for="status-filter">Filtrar por Estado:</label>
                            <select id="status-filter">
                                <option value="">Todos los estados</option>
                                <option value="pendiente">Pendiente</option>
                                <option value="confirmada">Confirmada</option>
                                <option value="completada">Completada</option>
                                <option value="cancelada">Cancelada</option>
                                <option value="no_asistio">No Asistió</option>
                            </select>
                        </div>
                        <div class="filter-group">
                            <label for="date-range-filter">Rango de Fechas:</label>
                            <select id="date-range-filter">
                                <option value="all">Todas las fechas</option>
                                <option value="today">Hoy</option>
                                <option value="week">Esta semana</option>
                                <option value="month">Este mes</option>
                                <option value="last-month">Mes pasado</option>
                                <option value="custom">Personalizado</option>
                            </select>
                        </div>
                        <div class="filter-group custom-date-range" style="display: none;">
                            <label for="start-date">Desde:</label>
                            <input type="date" id="start-date">
                            <label for="end-date">Hasta:</label>
                            <input type="date" id="end-date">
                        </div>
                        <button id="apply-filters" class="btn-apply-filters">
                            <i class="fas fa-filter"></i> Aplicar Filtros
                        </button>
                    </div>
                    <div id="appointments-list" class="appointments-list">
                        <!-- Las citas se cargarán aquí dinámicamente -->
                    </div>
                </div>
            </div>
        </div>
    `;

    setTimeout(() => {
        const calendarEl = document.getElementById('calendar');
        if (!calendarEl) {
            console.error('Calendar element not found');
            return;
        }

        const calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: 'dayGridMonth',
            headerToolbar: {
                left: 'prev,next today',
                center: 'title',
                right: 'dayGridMonth,timeGridWeek,timeGridDay'
            },
            locale: 'es',
            displayEventTime: true,
            eventTimeFormat: {
                hour: '2-digit',
                minute: '2-digit',
                hour12: true
            },
            events: function(fetchInfo, successCallback, failureCallback) {
                const token = localStorage.getItem('token');
                fetch('/api/citas', {
                    headers: {
                        'Authorization': 'Bearer ' + token
                    }
                })
                    .then(response => response.json())
                 .then(citas => {
                    if (!Array.isArray(citas)) {
                        console.error('La respuesta de /api/citas no es un array:', citas);
                        failureCallback('La respuesta de /api/citas no es un array');
                        return;
                    }
                    const events = citas.map(cita => ({
                        id: cita.id,
                        title: `${cita.tipo_cita || ''} - ${cita.nombre || ''} ${cita.apellido || ''}`,
                        start: cita.fecha,
                        end: new Date(new Date(cita.fecha).getTime() + (parseInt(cita.duracion) || 0) * 60000).toISOString(),
                        backgroundColor: cita.estado === 'confirmada' ? '#28a745' : 
                                        cita.estado === 'pendiente' ? '#ffc107' : '#dc3545',
                        textColor: cita.estado === 'pendiente' ? '#000000' : '#ffffff',
                        extendedProps: {
                            paciente_id: cita.paciente_id,
                            nombre: cita.nombre || '',
                            apellido: cita.apellido || '',
                            tipo_cita: cita.tipo_cita || '',
                            duracion: cita.duracion || '',
                            motivo: cita.motivo || '',
                            estado: cita.estado || '',
                            tratamiento_previsto: cita.tratamiento_previsto || '',
                            observaciones: cita.observaciones || '',
                            costo_estimado: cita.costo_estimado || 0
                        }
                    }));
                    successCallback(events);
                })
                    .catch(error => {
                        console.error('Error al cargar citas:', error);
                        failureCallback(error);
                    });
            },
            eventClick: function(info) {
                const event = info.event;
                const modal = document.getElementById('appointment-modal');
                
                 const props = event.extendedProps;                
                // Mostrar toda la información en el modal
             

                  document.getElementById('modal-patient-name').textContent = props.nombre_completo;
                document.getElementById('reschedule-date').value = event.start.toISOString().split('T')[0];
                document.getElementById('reschedule-time').value = event.start.toISOString().split('T')[1].substring(0, 5);
                document.getElementById('reschedule-type').value = props.tipo_cita;
                document.getElementById('reschedule-duration').value = props.duracion || ''; // Si no lo tienes, puedes ocultarlo
                document.getElementById('reschedule-reason').value = props.motivo;
                document.getElementById('reschedule-treatment').value = props.tratamiento_previsto || '';
                document.getElementById('reschedule-status').value = props.estado;
                document.getElementById('reschedule-notes').value = props.observaciones || '';
                document.getElementById('reschedule-cost').value = props.costo_estimado || '';

  modal.style.display = "block";

                // Actualizar cita
                document.getElementById('reschedule-form').onsubmit = async (e) => {
                    e.preventDefault();
                    try {
                        const updatedData = {
                            fecha: `${document.getElementById('reschedule-date').value}T${document.getElementById('reschedule-time').value}`,
                            tipo_cita: document.getElementById('reschedule-type').value,
                            duracion: document.getElementById('reschedule-duration').value,
                            motivo: document.getElementById('reschedule-reason').value,
                            tratamiento_previsto: document.getElementById('reschedule-treatment').value,
                            estado: document.getElementById('reschedule-status').value,
                            observaciones: document.getElementById('reschedule-notes').value,
                            costo_estimado: document.getElementById('reschedule-cost').value
                        };

                        const token = localStorage.getItem('token');
                        const response = await fetch(`/api/citas/${event.id}`, {
                            method: 'PUT',
                            headers: { 
                                'Content-Type': 'application/json',
                                'Authorization': 'Bearer ' + token
                            },
                            body: JSON.stringify(updatedData)
                        });

                        if (response.ok) {
                            calendar.refetchEvents();
                            modal.style.display = "none";
                            await Swal.fire({
                                icon: 'success',
                                title: '¡Éxito!',
                                text: 'Cita actualizada exitosamente',
                                confirmButtonText: 'Aceptar'
                            });
                        } else {
                            throw new Error('Error al actualizar la cita');
                        }
                    } catch (error) {
                        console.error('Error:', error);
                        await Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: 'Error al actualizar la cita',
                            confirmButtonText: 'Aceptar'
                        });
                    }
                };
            }
        });

        calendar.render();

        // Event listener para el botón "Mostrar todas las citas"
        const showAllBtn = document.getElementById('show-all-appointments');
        const allAppointmentsModal = document.getElementById('all-appointments-modal');
        
        if (showAllBtn && allAppointmentsModal) {
            // Mover el modal al body para asegurar posicionamiento correcto
            if (allAppointmentsModal.parentElement !== document.body) {
                document.body.appendChild(allAppointmentsModal);
            }
            
            showAllBtn.addEventListener('click', () => {
                // Asegurar que el modal esté en el body
                if (allAppointmentsModal.parentElement !== document.body) {
                    document.body.appendChild(allAppointmentsModal);
                }
                allAppointmentsModal.style.display = 'block';
                allAppointmentsModal.style.position = 'fixed';
                allAppointmentsModal.style.zIndex = '9999';
                loadAllAppointments();
            });
            
            // Cerrar modal de todas las citas
            const allAppointmentsCloseBtn = allAppointmentsModal.querySelector('.close');
            if (allAppointmentsCloseBtn) {
                allAppointmentsCloseBtn.onclick = function() {
                    allAppointmentsModal.style.display = "none";
                };
            }
        }
        
        // Event listeners para filtros
        setupAppointmentsFilters();

        // Mover modales al body para asegurar posicionamiento correcto
        const appointmentModal = document.getElementById('appointment-modal');
        if (appointmentModal && appointmentModal.parentElement !== document.body) {
            document.body.appendChild(appointmentModal);
        }
        if (allAppointmentsModal && allAppointmentsModal.parentElement !== document.body) {
            document.body.appendChild(allAppointmentsModal);
        }
        
        // Cerrar modal de edición de cita individual
        if (appointmentModal) {
            const appointmentCloseBtns = appointmentModal.getElementsByClassName("close");
            if (appointmentCloseBtns.length > 0) {
                appointmentCloseBtns[0].onclick = function() {
                    appointmentModal.style.display = "none";
                };
            }
        }
        
        // Cerrar modales al hacer clic fuera de ellos
        window.addEventListener('click', function(event) {
            if (allAppointmentsModal && event.target == allAppointmentsModal) {
                allAppointmentsModal.style.display = "none";
            }
            if (appointmentModal && event.target == appointmentModal) {
                appointmentModal.style.display = "none";
            }
        });
    }, 100);
break;
    
case 'btn-profile':
    contentContainer.innerHTML = `
        <div class="profile-container">
            <form id="profile-form" class="profile-form">
                <div class="form-section">
                    <h3 class="section-title"><i class="fas fa-info-circle"></i> Información Personal</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label for="perfil-nombre"><i class="fas fa-user"></i> Nombre</label>
                            <input type="text" id="perfil-nombre" required>
                        </div>
                        <div class="form-group">
                            <label for="perfil-apellido"><i class="fas fa-user"></i> Apellido</label>
                            <input type="text" id="perfil-apellido" required>
                        </div>
                        <div class="form-group">
                            <label for="perfil-genero"><i class="fas fa-venus-mars"></i> Género</label>
                            <select id="perfil-genero" required>
                                <option value="" disabled selected>Selecciona tu género</option>
                                <option value="Masculino">Masculino</option>
                                <option value="Femenino">Femenino</option>
                                <option value="Otro">Otro</option>
                                <option value="No especificado">No especificado</option>
                            </select>
                        </div>
                    </div>
                </div>

                <div class="form-section">
                    <h3 class="section-title"><i class="fas fa-address-book"></i> Información de Contacto</h3>
                    <div class="form-grid">
                        <div class="form-group">
                            <label for="perfil-correo"><i class="fas fa-envelope"></i> Correo Electrónico</label>
                            <input type="email" id="perfil-correo" required>
                        </div>
                        <div class="form-group">
                            <label for="perfil-telefono"><i class="fas fa-phone"></i> Teléfono</label>
                            <input type="text" id="perfil-telefono" required>
                        </div>
                        <div class="form-group form-group-full">
                            <label for="perfil-direccion"><i class="fas fa-map-marker-alt"></i> Dirección</label>
                            <input type="text" id="perfil-direccion" required>
                        </div>
                    </div>
                </div>

                <div class="form-section">
                    <h3 class="section-title"><i class="fas fa-lock"></i> Seguridad</h3>
                    <div class="form-grid">
                        <div class="form-group form-group-full">
                            <label for="perfil-password"><i class="fas fa-key"></i> Nueva Contraseña</label>
                            <input type="password" id="perfil-password" placeholder="Dejar en blanco para no cambiar">
                            <small class="form-hint">Deja este campo vacío si no deseas cambiar tu contraseña</small>
                        </div>
                    </div>
                </div>

                <div class="form-actions">
                    <button type="submit" class="btn-update"><i class="fas fa-save"></i> Actualizar Perfil</button>
                    <button type="button" id="logout-btn" class="btn-logout"><i class="fas fa-sign-out-alt"></i> Cerrar Sesión</button>
                </div>
            </form>
        </div>
    `;

    // Función para cargar el perfil desde la API
    async function loadProfile() {
        const token = localStorage.getItem('token');
        try {
            const res = await fetch(CONFIG.ENDPOINTS.PERFIL, {
                headers: { 'Authorization': 'Bearer ' + token }
            });
            if (!res.ok) throw new Error('No se pudo cargar el perfil');
            const user = await res.json();
            localStorage.setItem('user', JSON.stringify(user));

            document.getElementById('perfil-nombre').value = user.nombre || '';
            document.getElementById('perfil-apellido').value = user.apellido || '';
            document.getElementById('perfil-correo').value = user.correo || '';
            document.getElementById('perfil-telefono').value = user.telefono || '';
            document.getElementById('perfil-direccion').value = user.direccion || '';
            document.getElementById('perfil-genero').value = user.genero || '';
        } catch (error) {
            console.error('Error al cargar perfil:', error);
            Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message || 'No se pudo cargar el perfil',
                confirmButtonText: 'Aceptar'
            });
        }
    }

    // Cargar los datos al mostrar el perfil
    loadProfile();

    document.getElementById('profile-form').onsubmit = async function(e) {
        e.preventDefault();
        const token = localStorage.getItem('token');
        const body = {
            nombre: document.getElementById('perfil-nombre').value,
            apellido: document.getElementById('perfil-apellido').value,
            genero: document.getElementById('perfil-genero').value,
            correo: document.getElementById('perfil-correo').value,
            telefono: document.getElementById('perfil-telefono').value,
            direccion: document.getElementById('perfil-direccion').value,
            password: document.getElementById('perfil-password').value
        };

        if (!body.password) delete body.password;

        try {
            const res = await fetch(CONFIG.ENDPOINTS.PERFIL, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json', 'Authorization': 'Bearer ' + token },
                body: JSON.stringify(body)
            });
            const data = await res.json();

            if (res.ok) {
                const updatedUser = { ...body };
                delete updatedUser.password;
                localStorage.setItem('user', JSON.stringify(updatedUser));
                
                await Swal.fire({
                    icon: 'success',
                    title: '¡Éxito!',
                    text: data.message || 'Perfil actualizado correctamente',
                    confirmButtonText: 'Aceptar',
                    timer: 2000,
                    timerProgressBar: true
                });
            } else {
                throw new Error(data.error || 'Error al actualizar el perfil');
            }
        } catch (error) {
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: error.message || 'No se pudo actualizar el perfil',
                confirmButtonText: 'Aceptar'
            });
        }
    };

    document.getElementById('logout-btn').onclick = async function() {
        const result = await Swal.fire({
            icon: 'question',
            title: '¿Cerrar sesión?',
            text: '¿Estás seguro de que deseas cerrar tu sesión?',
            showCancelButton: true,
            confirmButtonText: 'Sí, cerrar sesión',
            cancelButtonText: 'Cancelar',
            confirmButtonColor: '#d33',
            cancelButtonColor: '#6c757d',
            reverseButtons: true
        });
        
        if (result.isConfirmed) {
            localStorage.removeItem('token');
            localStorage.removeItem('user');
            await Swal.fire({
                icon: 'success',
                title: 'Sesión cerrada',
                text: 'Has cerrado sesión correctamente',
                timer: 1500,
                timerProgressBar: true,
                showConfirmButton: false
            });
            window.location.href = 'login.html';
        }
    };
    break;



    case 'btn-odontograma':
    contentContainer.innerHTML = `
        <iframe src="odontograma.html" width="950px" height="900px" style="border:none;"></iframe>
    `;
    break;

 case 'btn-manage-tools':
    contentContainer.innerHTML = `
        <div class="tools-container">
            <div class="tools-header">
                <input type="text" id="search-tool" placeholder="Buscar herramienta...">
                <button id="btn-add-tool" class="nav-link"><i class="fas fa-plus"></i> Añadir Herramienta</button>
            </div>
            <div> 
                <table id="tools-table">
                    <thead>
                        <tr>
                            <th>Nombre de la Herramienta</th>
                            <th>Cantidad</th>
                            <th>Última Actualización</th>
                            <th>Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        <!-- Las herramientas se insertarán aquí dinámicamente -->
                    </tbody>
                </table>
            </div>
        </div>
    `;

    // Event listener para añadir herramienta
    document.getElementById('btn-add-tool').onclick = () => {
        contentContainer.innerHTML = `
            <form id="add-tool-form">
                <h2>Añadir Herramienta</h2>
                <div class="form-row">
                    <div class="form-group">
                        <label for="tool-name">Nombre de la Herramienta:</label>
                        <input type="text" id="tool-name" required>
                    </div>
                    <div class="form-group">
                        <label for="tool-quantity">Cantidad:</label>
                        <input type="number" id="tool-quantity" required>
                    </div>
                </div>
                <button type="submit">Añadir</button>
            </form>
        `;

        document.getElementById('add-tool-form').addEventListener('submit', async (e) => {
            e.preventDefault();
            const toolName = document.getElementById('tool-name').value;
            const toolQuantity = document.getElementById('tool-quantity').value;
         
            try {
                const token = localStorage.getItem('token');
                const response = await fetch('/api/herramienta', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Authorization': 'Bearer ' + token
                    },
                    body: JSON.stringify({ nombre: toolName, cantidad: toolQuantity })
                });

                if (response.ok) {
                    await Swal.fire({
                        icon: 'success',
                        title: '¡Éxito!',
                        text: 'Herramienta añadida exitosamente',
                        confirmButtonText: 'Aceptar'
                    });
                    // Volver a la gestión de herramientas
                    document.getElementById('btn-manage-tools').click();
                } else {
                    const errorData = await response.json();
                    throw new Error(errorData.error || 'Error al añadir herramienta');
                }
            } catch (error) {
                console.error('Error:', error);
                await Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Error al añadir herramienta',
                    confirmButtonText: 'Aceptar'
                });
            }
        });
    };

    // Función para cargar herramientas
    const loadTools = async () => {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch('/api/herramienta', {
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            });
            if (response.ok) {
                const tools = await response.json();
                const toolsTableBody = document.querySelector('#tools-table tbody');
                toolsTableBody.innerHTML = '';
                tools.forEach(tool => {
                    const row = document.createElement('tr');
                    row.innerHTML = `
                        <td>${tool.nombre}</td>
                        <td>${tool.cantidad}</td>
                        <td>${new Date(tool.updated_at).toLocaleString()}</td>
                        <td>
                            <button class="edit-tool" data-id="${tool.id}"><i class="fas fa-edit"></i></button>
                            <button class="delete-tool" data-id="${tool.id}"><i class="fas fa-trash"></i></button>
                        </td>
                    `;
                    toolsTableBody.appendChild(row);
                });

                // Event listeners para editar y eliminar herramientas
                document.querySelectorAll('.edit-tool').forEach(button => {
                    button.onclick = async () => {
                        const toolId = button.getAttribute('data-id');
                        try {
                            const token = localStorage.getItem('token');
                            const response = await fetch(`/api/herramienta/${toolId}`, {
                                headers: {
                                    'Authorization': 'Bearer ' + token
                                }
                            });
                            if (response.ok) {
                                const tool = await response.json();
                                
                                // Crear modal
                                const modal = document.createElement('div');
                                modal.className = 'modal';
                                modal.innerHTML = `
                                    <div class="modal-content">
                                        <div class="modal-header">
                                            <h2>Editar Herramienta</h2>
                                            <span class="close">&times;</span>
                                        </div>
                                        <div class="modal-body">
                                            <form id="edit-tool-form">
                                                <div class="form-group">
                                                    <label for="edit-tool-name">Nombre de la Herramienta:</label>
                                                    <input type="text" id="edit-tool-name" value="${tool.nombre}" required>
                                                </div>
                                                <div class="form-group">
                                                    <label for="edit-tool-quantity">Cantidad:</label>
                                                    <input type="number" id="edit-tool-quantity" value="${tool.cantidad}" required>
                                                </div>
                                                <div class="modal-footer">
                                                    <button type="submit" class="btn-primary">Actualizar</button>
                                                    <button type="button" class="btn-secondary close-modal">Cancelar</button>
                                                </div>
                                            </form>
                                        </div>
                                    </div>
                                `;
                
                                // Añadir modal al DOM
                                document.body.appendChild(modal);
                                modal.style.display = "block";
                
                                // Cerrar modal
                                const closeModal = () => {
                                    modal.style.display = "none";
                                    modal.remove();
                                };
                
                                modal.querySelector('.close').onclick = closeModal;
                                modal.querySelector('.close-modal').onclick = closeModal;
                                window.onclick = (event) => {
                                    if (event.target === modal) {
                                        closeModal();
                                    }
                                };
                
                                // Manejar envío del formulario
                                document.getElementById('edit-tool-form').addEventListener('submit', async (e) => {
                                    e.preventDefault();
                                    const updatedName = document.getElementById('edit-tool-name').value;
                                    const updatedQuantity = document.getElementById('edit-tool-quantity').value;
                
                                    try {
                                        const token = localStorage.getItem('token');
                                        const response = await fetch(`/api/herramienta/${toolId}`, {
                                            method: 'PUT',
                                            headers: {
                                                'Content-Type': 'application/json',
                                                'Authorization': 'Bearer ' + token
                                            },
                                            body: JSON.stringify({ 
                                                nombre: updatedName, 
                                                cantidad: updatedQuantity 
                                            })
                                        });
                
                                        if (response.ok) {
                                            await Swal.fire({
                                                icon: 'success',
                                                title: '¡Éxito!',
                                                text: 'Herramienta actualizada exitosamente',
                                                confirmButtonText: 'Aceptar'
                                            });
                                            closeModal();
                                            document.getElementById('btn-manage-tools').click();
                                        } else {
                                            const errorData = await response.json();
                                            throw new Error(errorData.error || 'Error al actualizar herramienta');
                                        }
                                    } catch (error) {
                                        console.error('Error:', error);
                                        await Swal.fire({
                                            icon: 'error',
                                            title: 'Error',
                                            text: 'Error al actualizar herramienta',
                                            confirmButtonText: 'Aceptar'
                                        });
                                    }
                                });
                            } else {
                                await Swal.fire({
                                    icon: 'error',
                                    title: 'Error',
                                    text: 'Error al obtener datos de la herramienta',
                                    confirmButtonText: 'Aceptar'
                                });
                            }
                        } catch (error) {
                            console.error('Error:', error);
                            await Swal.fire({
                                icon: 'error',
                                title: 'Error',
                                text: 'Error al obtener datos de la herramienta',
                                confirmButtonText: 'Aceptar'
                            });
                        }
                    };
                });


                
                document.querySelectorAll('.delete-tool').forEach(button => {
                    button.onclick = async () => {
                        const toolId = button.getAttribute('data-id');
                        const result = await Swal.fire({
                            title: '¿Estás seguro?',
                            text: '¿Estás seguro de que deseas eliminar esta herramienta?',
                            icon: 'warning',
                            showCancelButton: true,
                            confirmButtonColor: '#d33',
                            cancelButtonColor: '#3085d6',
                            confirmButtonText: 'Sí, eliminar',
                            cancelButtonText: 'Cancelar'
                        });
                        if (result.isConfirmed) {
                            try {
                                const token = localStorage.getItem('token');
                                const response = await fetch(`/api/herramienta/${toolId}`, {
                                    method: 'DELETE',
                                    headers: {
                                        'Authorization': 'Bearer ' + token
                                    }
                                });

                                if (response.ok) {
                                    await Swal.fire({
                                        icon: 'success',
                                        title: '¡Éxito!',
                                        text: 'Herramienta eliminada exitosamente',
                                        confirmButtonText: 'Aceptar'
                                    });
                                    // Recargar la lista de herramientas
                                    loadTools();
                                } else {
                                    const errorData = await response.json();
                                    throw new Error(errorData.error || 'Error al eliminar herramienta');
                                }
                            } catch (error) {
                                console.error('Error:', error);
                                await Swal.fire({
                                    icon: 'error',
                                    title: 'Error',
                                    text: 'Error al eliminar herramienta',
                                    confirmButtonText: 'Aceptar'
                                });
                            }
                        }
                    };
                });
            } else {
                await Swal.fire({
                    icon: 'error',
                    title: 'Error',
                    text: 'Error al cargar herramientas',
                    confirmButtonText: 'Aceptar'
                });
            }
        } catch (error) {
            console.error('Error:', error);
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error al cargar herramientas',
                confirmButtonText: 'Aceptar'
            });
        }
    };

    // Cargar herramientas al iniciar
    loadTools();

    // Event listener para buscar herramientas
    document.getElementById('search-tool').addEventListener('input', (e) => {
        const searchTerm = e.target.value.toLowerCase();
        document.querySelectorAll('#tools-table tbody tr').forEach(row => {
            const toolName = row.querySelector('td:first-child').textContent.toLowerCase();
            if (toolName.includes(searchTerm)) {
                row.style.display = '';
            } else {
                row.style.display = 'none';
            }
        });
    });
    break;

                     
        }
    });
});

// Initialize welcome message
if (contentContainer.children.length === 0) {
    const user = JSON.parse(localStorage.getItem('user'));
    const nombreCompleto = user ? `${user.nombre} ${user.apellido}` : '';

    // Determinar prefijo y forma de bienvenida según el género
    let prefijo = '';
    let bienvenida = 'Bienvenido';
    if (user && user.genero) {
        if (user.genero === 'Masculino') prefijo = 'Dr. ';
        else if (user.genero === 'Femenino') {
            prefijo = 'Dra. ';
            bienvenida = 'Bienvenida';
        }
    }

    contentContainer.innerHTML = `
        <div class="welcome-section">
            <h2>${bienvenida} ${prefijo}${nombreCompleto}</h2>
            <p>Selecciona una opción del menú para comenzar</p>
        </div>
    `;
}




// Funciones para el historial de citas
async function loadAllAppointments() {
    try {
        const token = localStorage.getItem('token');
        const response = await fetch('/api/citas', {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });
        
        if (response.ok) {
            const citas = await response.json();
            displayAppointments(citas);
        } else {
            throw new Error('Error al cargar las citas');
        }
    } catch (error) {
        console.error('Error:', error);
        document.getElementById('appointments-list').innerHTML = '<p>Error al cargar las citas</p>';
    }
}

function displayAppointments(citas) {
    const container = document.getElementById('appointments-list');
    
    if (citas.length === 0) {
        container.innerHTML = '<p class="no-appointments">No hay citas registradas</p>';
        return;
    }
    
    // Calcular total de ingresos
    const totalIngresos = citas.reduce((sum, cita) => {
        const costo = parseFloat(cita.costo_estimado || 0);
        return sum + costo;
    }, 0);
    
    // Agregar resumen de ingresos antes de las citas
    const summaryHtml = `
        <div class="appointments-summary">
            <div class="summary-card">
                <h3><i class="fas fa-calendar-check"></i> Total de Citas</h3>
                <p class="summary-number">${citas.length}</p>
            </div>
            <div class="summary-card">
                <h3><i class="fas fa-dollar-sign"></i> Total de Ingresos</h3>
                <p class="summary-number">$${totalIngresos.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</p>
            </div>
        </div>
    `;
    
    const appointmentsHtml = citas.map(cita => {
        const fecha = new Date(cita.fecha).toLocaleDateString('es-CO');
        const hora = new Date(cita.fecha).toLocaleTimeString('es-CO', { 
            hour: '2-digit', 
            minute: '2-digit' 
        });
        
        const statusClass = getStatusClass(cita.estado);
        const statusIcon = getStatusIcon(cita.estado);
        const costo = parseFloat(cita.costo_estimado || 0);
        
        return `
            <div class="appointment-card ${statusClass}">
                <div class="appointment-header">
                    <h3>${cita.nombre_completo || (cita.nombre && cita.apellido ? `${cita.nombre} ${cita.apellido}` : 'Paciente')}</h3>
                    <span class="appointment-status ${statusClass}">
                        <i class="${statusIcon}"></i> ${getStatusText(cita.estado)}
                    </span>
                </div>
                <div class="appointment-details">
                    <div class="detail-item">
                        <i class="fas fa-calendar"></i>
                        <span>${fecha}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-clock"></i>
                        <span>${hora}</span>
                    </div>
                    <div class="detail-item">
                        <i class="fas fa-stethoscope"></i>
                        <span>${getTipoCitaText(cita.tipo_cita)}</span>
                    </div>
                    ${costo > 0 ? `
                        <div class="detail-item">
                            <i class="fas fa-dollar-sign"></i>
                            <span><strong>Costo: $${costo.toLocaleString('es-CO', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}</strong></span>
                        </div>
                    ` : ''}
                    ${cita.motivo ? `
                        <div class="detail-item">
                            <i class="fas fa-comment"></i>
                            <span>${cita.motivo}</span>
                        </div>
                    ` : ''}
                </div>
                <div class="appointment-actions">
                    <button class="btn-edit" onclick="editAppointment(${cita.id})">
                        <i class="fas fa-edit"></i> Editar
                    </button>
                    <button class="btn-delete" onclick="deleteAppointment(${cita.id})">
                        <i class="fas fa-trash"></i> Eliminar
                    </button>
                </div>
            </div>
        `;
    }).join('');
    
    container.innerHTML = summaryHtml + appointmentsHtml;
}

function getStatusClass(estado) {
    const statusMap = {
        'pendiente': 'status-pending',
        'confirmada': 'status-confirmed',
        'completada': 'status-completed',
        'cancelada': 'status-cancelled',
        'no_asistio': 'status-no-show'
    };
    return statusMap[estado] || 'status-pending';
}

function getStatusIcon(estado) {
    const iconMap = {
        'pendiente': 'fas fa-clock',
        'confirmada': 'fas fa-check-circle',
        'completada': 'fas fa-check-double',
        'cancelada': 'fas fa-times-circle',
        'no_asistio': 'fas fa-user-times'
    };
    return iconMap[estado] || 'fas fa-clock';
}

function getStatusText(estado) {
    const textMap = {
        'pendiente': 'Pendiente',
        'confirmada': 'Confirmada',
        'completada': 'Completada',
        'cancelada': 'Cancelada',
        'no_asistio': 'No Asistió'
    };
    return textMap[estado] || 'Pendiente';
}

function getTipoCitaText(tipo) {
    const tipoMap = {
        'consulta_general': 'Consulta General',
        'limpieza': 'Limpieza Dental',
        'extraccion': 'Extracción',
        'endodoncia': 'Endodoncia',
        'ortodoncia': 'Ortodoncia',
        'blanqueamiento': 'Blanqueamiento',
        'emergencia': 'Emergencia'
    };
    return tipoMap[tipo] || tipo;
}

function setupAppointmentsFilters() {
    const dateRangeFilter = document.getElementById('date-range-filter');
    const customDateRange = document.querySelector('.custom-date-range');
    const applyFiltersBtn = document.getElementById('apply-filters');
    
    if (dateRangeFilter) {
        dateRangeFilter.addEventListener('change', (e) => {
            if (e.target.value === 'custom') {
                customDateRange.style.display = 'block';
            } else {
                customDateRange.style.display = 'none';
            }
        });
    }
    
    if (applyFiltersBtn) {
        applyFiltersBtn.addEventListener('click', applyFilters);
    }
}

async function applyFilters() {
    const statusFilter = document.getElementById('status-filter').value;
    const dateRangeFilter = document.getElementById('date-range-filter').value;
    const startDate = document.getElementById('start-date').value;
    const endDate = document.getElementById('end-date').value;
    
    try {
        const token = localStorage.getItem('token');
        let url = '/api/citas?';
        
        if (statusFilter) {
            url += `estado=${statusFilter}&`;
        }
        
        if (dateRangeFilter !== 'all') {
            const today = new Date();
            let start, end;
            
            switch (dateRangeFilter) {
                case 'today':
                    start = end = today.toISOString().split('T')[0];
                    break;
                case 'week':
                    start = new Date(today.setDate(today.getDate() - today.getDay())).toISOString().split('T')[0];
                    end = new Date(today.setDate(today.getDate() - today.getDay() + 6)).toISOString().split('T')[0];
                    break;
                case 'month':
                    start = new Date(today.getFullYear(), today.getMonth(), 1).toISOString().split('T')[0];
                    end = new Date(today.getFullYear(), today.getMonth() + 1, 0).toISOString().split('T')[0];
                    break;
                case 'last-month':
                    start = new Date(today.getFullYear(), today.getMonth() - 1, 1).toISOString().split('T')[0];
                    end = new Date(today.getFullYear(), today.getMonth(), 0).toISOString().split('T')[0];
                    break;
                case 'custom':
                    if (startDate && endDate) {
                        start = startDate;
                        end = endDate;
                    }
                    break;
            }
            
            if (start && end) {
                url += `fecha_inicio=${start}&fecha_fin=${end}&`;
            }
        }
        
        const response = await fetch(url, {
            headers: {
                'Authorization': 'Bearer ' + token
            }
        });
        
        if (response.ok) {
            const citas = await response.json();
            displayAppointments(citas);
        } else {
            throw new Error('Error al aplicar filtros');
        }
    } catch (error) {
        console.error('Error:', error);
        await Swal.fire({
            icon: 'error',
            title: 'Error',
            text: 'Error al aplicar filtros',
            confirmButtonText: 'Aceptar'
        });
    }
}

async function editAppointment(id) {
    // Implementar edición de cita
    console.log('Editar cita:', id);
}

async function deleteAppointment(id) {
    const result = await Swal.fire({
        title: '¿Estás seguro?',
        text: '¿Estás seguro de que quieres eliminar esta cita?',
        icon: 'warning',
        showCancelButton: true,
        confirmButtonColor: '#d33',
        cancelButtonColor: '#3085d6',
        confirmButtonText: 'Sí, eliminar',
        cancelButtonText: 'Cancelar'
    });
    
    if (result.isConfirmed) {
        try {
            const token = localStorage.getItem('token');
            const response = await fetch(`/api/citas/${id}`, {
                method: 'DELETE',
                headers: {
                    'Authorization': 'Bearer ' + token
                }
            });
            
            if (response.ok) {
                loadAllAppointments(); // Recargar la lista
                await Swal.fire({
                    icon: 'success',
                    title: '¡Éxito!',
                    text: 'Cita eliminada exitosamente',
                    confirmButtonText: 'Aceptar'
                });
            } else {
                throw new Error('Error al eliminar la cita');
            }
        } catch (error) {
            console.error('Error:', error);
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error al eliminar la cita',
                confirmButtonText: 'Aceptar'
            });
        }
    }
}
});