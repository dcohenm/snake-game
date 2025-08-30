// Tipos y enums para el juego
export enum Direction {
    UP = 'UP',
    DOWN = 'DOWN',
    LEFT = 'LEFT',
    RIGHT = 'RIGHT'
}

export enum GameState {
    MENU = 'MENU',
    PLAYING = 'PLAYING',
    PAUSED = 'PAUSED',
    GAME_OVER = 'GAME_OVER'
}

export interface Position {
    x: number;
    y: number;
}

export interface GameConfig {
    gridSize: number;
    canvasWidth: number;
    canvasHeight: number;
    initialSpeed: number;
    speedIncrease: number;
}