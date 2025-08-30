import { Position } from './types.js';

export class Food {
    private position: Position;
    private gridSize: number;
    private canvasWidth: number;
    private canvasHeight: number;

    constructor(gridSize: number, canvasWidth: number, canvasHeight: number) {
        this.gridSize = gridSize;
        this.canvasWidth = canvasWidth;
        this.canvasHeight = canvasHeight;
        this.position = { x: 0, y: 0 };
        this.generateNewPosition();
    }

    generateNewPosition(snakeBody?: Position[]): void {
        const gridWidth = this.canvasWidth / this.gridSize;
        const gridHeight = this.canvasHeight / this.gridSize;
        
        let newPosition: Position;
        let attempts = 0;
        const maxAttempts = 100;

        do {
            newPosition = {
                x: Math.floor(Math.random() * gridWidth),
                y: Math.floor(Math.random() * gridHeight)
            };
            attempts++;
        } while (
            attempts < maxAttempts &&
            snakeBody && 
            this.isPositionOccupied(newPosition, snakeBody)
        );

        this.position = newPosition;
    }

    private isPositionOccupied(position: Position, snakeBody: Position[]): boolean {
        return snakeBody.some(segment => 
            segment.x === position.x && segment.y === position.y
        );
    }

    getPosition(): Position {
        return { ...this.position };
    }

    checkCollision(position: Position): boolean {
        return position.x === this.position.x && position.y === this.position.y;
    }
}