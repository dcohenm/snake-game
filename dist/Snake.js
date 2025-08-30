import { Direction } from './types.js';
export class Snake {
    constructor(gridSize) {
        this.gridSize = gridSize;
        this.reset();
    }
    reset() {
        // Empezar en el centro del canvas
        const centerX = Math.floor(20 / 2);
        const centerY = Math.floor(20 / 2);
        this.body = [
            { x: centerX, y: centerY },
            { x: centerX - 1, y: centerY },
            { x: centerX - 2, y: centerY }
        ];
        this.direction = Direction.RIGHT;
        this.nextDirection = Direction.RIGHT;
    }
    setDirection(newDirection) {
        // Evitar que la serpiente se mueva en dirección opuesta
        if (this.isOppositeDirection(newDirection)) {
            return;
        }
        this.nextDirection = newDirection;
    }
    isOppositeDirection(newDirection) {
        const opposites = {
            [Direction.UP]: Direction.DOWN,
            [Direction.DOWN]: Direction.UP,
            [Direction.LEFT]: Direction.RIGHT,
            [Direction.RIGHT]: Direction.LEFT
        };
        return opposites[this.direction] === newDirection;
    }
    move() {
        // Actualizar dirección
        this.direction = this.nextDirection;
        // Calcular nueva posición de la cabeza
        const head = { ...this.body[0] };
        switch (this.direction) {
            case Direction.UP:
                head.y -= 1;
                break;
            case Direction.DOWN:
                head.y += 1;
                break;
            case Direction.LEFT:
                head.x -= 1;
                break;
            case Direction.RIGHT:
                head.x += 1;
                break;
        }
        // Añadir nueva cabeza
        this.body.unshift(head);
        // Remover cola (se guardará si come comida)
        return this.body.pop();
    }
    grow() {
        // La serpiente crece al no remover la cola en el próximo movimiento
        const tail = this.body[this.body.length - 1];
        this.body.push({ ...tail });
    }
    checkSelfCollision() {
        const head = this.body[0];
        return this.body.slice(1).some(segment => segment.x === head.x && segment.y === head.y);
    }
    checkWallCollision(canvasWidth, canvasHeight) {
        const head = this.body[0];
        const gridWidth = canvasWidth / this.gridSize;
        const gridHeight = canvasHeight / this.gridSize;
        return head.x < 0 ||
            head.x >= gridWidth ||
            head.y < 0 ||
            head.y >= gridHeight;
    }
    getBody() {
        return [...this.body];
    }
    getHead() {
        return this.body[0];
    }
    getLength() {
        return this.body.length;
    }
}
