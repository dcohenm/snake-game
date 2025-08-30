export class Food {
    constructor(gridSize, canvasWidth, canvasHeight) {
        this.gridSize = gridSize;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.position = { x: 0, y: 0 };
        this.generateNewPosition();
    }
    generateNewPosition(snakeBody) {
        const gridWidth = this.canvasWidth / this.gridSize;
        const gridHeight = this.canvasHeight / this.gridSize;
        let newPosition;
        let attempts = 0;
        const maxAttempts = 100;
        do {
            newPosition = {
                x: Math.floor(Math.random() * gridWidth),
                y: Math.floor(Math.random() * gridHeight)
            };
            attempts++;
        } while (attempts < maxAttempts &&
            snakeBody &&
            this.isPositionOccupied(newPosition, snakeBody));
        this.position = newPosition;
    }
    isPositionOccupied(position, snakeBody) {
        return snakeBody.some(segment => segment.x === position.x && segment.y === position.y);
    }
    getPosition() {
        return { ...this.position };
    }
    checkCollision(position) {
        return position.x === this.position.x && position.y === this.position.y;
    }
}
