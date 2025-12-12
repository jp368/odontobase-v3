// users.js - Archivo para manejar la funcionalidad de agregar usuarios
const db = require('./db.js');

document.addEventListener('DOMContentLoaded', () => {
    const form = document.querySelector('form');
    
    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        
        const name = document.querySelector('input[name="name"]').value;
        const email = document.querySelector('input[name="email"]').value;
        
        if (!name || !email) {
            await Swal.fire({
                icon: 'warning',
                title: 'Campos requeridos',
                text: 'Por favor complete todos los campos',
                confirmButtonText: 'Aceptar'
            });
            return;
        }
        
        try {
            // Crear el usuario en la base de datos
            db.query(
                'INSERT INTO usuario (nombre, correo) VALUES (?, ?)',
                [name, email],
                async (err, results) => {
                    if (err) {
                        console.error('Error al guardar usuario:', err);
                        await Swal.fire({
                            icon: 'error',
                            title: 'Error',
                            text: 'Error al guardar el usuario',
                            confirmButtonText: 'Aceptar'
                        });
                        return;
                    }
                    
                    await Swal.fire({
                        icon: 'success',
                        title: '¡Éxito!',
                        text: 'Usuario guardado exitosamente',
                        confirmButtonText: 'Aceptar'
                    });
                    form.reset();
                }
            );
        } catch (error) {
            console.error('Error:', error);
            await Swal.fire({
                icon: 'error',
                title: 'Error',
                text: 'Error al procesar la solicitud',
                confirmButtonText: 'Aceptar'
            });
        }
    });
});