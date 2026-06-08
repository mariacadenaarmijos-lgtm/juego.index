// Main - Lógica de Navegación
document.addEventListener('DOMContentLoaded', () => {
    const navLinks = document.querySelectorAll('.nav-link');
    const sections = document.querySelectorAll('.section');

    // Función para cambiar sección
    function changeSection(sectionId) {
        // Ocultar todas las secciones
        sections.forEach(section => {
            section.classList.remove('active');
        });

        // Eliminar activo de todos los links
        navLinks.forEach(link => {
            link.classList.remove('active');
        });

        // Mostrar la sección seleccionada
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
        }

        // Marcar el link como activo
        const activeLink = document.querySelector(`[data-section="${sectionId}"]`);
        if (activeLink) {
            activeLink.classList.add('active');
        }

        // Inicializar la sección si es necesario
        if (sectionId === 'juego') {
            initGame();
        } else if (sectionId === 'lluvia') {
            initRain();
        }

        // Guardar la sección actual en localStorage
        localStorage.setItem('currentSection', sectionId);
    }

    // Event listeners para los links de navegación
    navLinks.forEach(link => {
        link.addEventListener('click', (e) => {
            e.preventDefault();
            const sectionId = link.getAttribute('data-section');
            changeSection(sectionId);
        });
    });

    // Restaurar la sección anterior o cargar la primera por defecto
    const savedSection = localStorage.getItem('currentSection') || 'juego';
    changeSection(savedSection);

    // Inicializar la primera sección
    initGame();
});
