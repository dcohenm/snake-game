import { GameController } from './GameController.js';

// Inicializar el juego cuando el DOM esté listo
document.addEventListener('DOMContentLoaded', () => {
    new GameController();
});

// Prevenir scroll en móvil cuando se usan las flechas
document.addEventListener('touchmove', (e) => {
    e.preventDefault();
}, { passive: false });

// Mensaje de consola para desarrolladores
console.log(`
🐍 Snake Game v1.0
Desarrollado con TypeScript
Por: David Cohen

¿Te gusta el código? ¡Échale un vistazo en el repo!
`);