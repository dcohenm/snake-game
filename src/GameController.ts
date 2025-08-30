import { Snake } from './Snake.js';
import { Food } from './Food.js';
import { Direction, GameState, Position, GameConfig } from './types.js';

export class GameController {
    private canvas: HTMLCanvasElement;
    private ctx: CanvasRenderingContext2D;
    private snake: Snake;
    private food: Food;
    private gameState: GameState;
    private config: GameConfig;
    private gameLoopId: number | null = null;
    private currentSpeed: number;
    private score: number = 0;
    private highScore: number = 0;

    // Elementos del DOM
    private currentScoreElement: HTMLElement;
    private highScoreElement: HTMLElement;
    private overlayElement: HTMLElement;
    private overlayTitle: HTMLElement;
    private overlayText: HTMLElement;
    private startButton: HTMLElement;

    constructor() {
        // Configuración del juego
        this.config = {
            gridSize: 20,
            canvasWidth: 400,
            canvasHeight: 400,
            initialSpeed: 150,
            speedIncrease: 5
        };

        // Obtener canvas
        this.canvas = document.getElementById('gameCanvas') as HTMLCanvasElement;
        this.ctx = this.canvas.getContext('2d')!;
        
        // Ajustar canvas para alta resolución
        this.setupCanvas();

        // Inicializar clases del juego
        this.snake = new Snake(this.config.gridSize);
        this.food = new Food(
            this.config.gridSize, 
            this.config.canvasWidth, 
            this.config.canvasHeight
        );

        // Estado inicial
        this.gameState = GameState.MENU;
        this.currentSpeed = this.config.initialSpeed;

        // Obtener elementos del DOM
        this.currentScoreElement = document.getElementById('currentScore')!;
        this.highScoreElement = document.getElementById('highScore')!;
        this.overlayElement = document.getElementById('gameOverlay')!;
        this.overlayTitle = document.getElementById('overlayTitle')!;
        this.overlayText = document.getElementById('overlayText')!;
        this.startButton = document.getElementById('startButton')!;

        // Cargar high score
        this.loadHighScore();
        
        // Configurar controles y eventos
        this.setupControls();
        this.showMenu();
    }

    private setupCanvas(): void {
        const dpr = window.devicePixelRatio || 1;
        const rect = this.canvas.getBoundingClientRect();
        
        this.canvas.width = this.config.canvasWidth * dpr;
        this.canvas.height = this.config.canvasHeight * dpr;
        
        this.ctx.scale(dpr, dpr);
        
        this.canvas.style.width = `${this.config.canvasWidth}px`;
        this.canvas.style.height = `${this.config.canvasHeight}px`;
    }

    private setupControls(): void {
        // Controles de teclado
        document.addEventListener('keydown', (e) => this.handleKeyPress(e));
        
        // Botón de inicio
        this.startButton.addEventListener('click', () => this.startGame());
        
        // Controles móviles
        this.setupMobileControls();
        
        // Controles táctiles (swipe)
        this.setupTouchControls();
    }

    private setupMobileControls(): void {
        const upBtn = document.getElementById('upBtn')!;
        const downBtn = document.getElementById('downBtn')!;
        const leftBtn = document.getElementById('leftBtn')!;
        const rightBtn = document.getElementById('rightBtn')!;
        const pauseBtn = document.getElementById('pauseBtn')!;

        upBtn.addEventListener('click', () => this.snake.setDirection(Direction.UP));
        downBtn.addEventListener('click', () => this.snake.setDirection(Direction.DOWN));
        leftBtn.addEventListener('click', () => this.snake.setDirection(Direction.LEFT));
        rightBtn.addEventListener('click', () => this.snake.setDirection(Direction.RIGHT));
        pauseBtn.addEventListener('click', () => this.togglePause());
    }

    private setupTouchControls(): void {
        let startTouch: Position | null = null;
        
        this.canvas.addEventListener('touchstart', (e) => {
            e.preventDefault();
            const touch = e.touches[0];
            startTouch = {
                x: touch.clientX,
                y: touch.clientY
            };
        });

        this.canvas.addEventListener('touchend', (e) => {
            e.preventDefault();
            if (!startTouch) return;

            const touch = e.changedTouches[0];
            const endTouch = {
                x: touch.clientX,
                y: touch.clientY
            };

            const deltaX = endTouch.x - startTouch.x;
            const deltaY = endTouch.y - startTouch.y;
            const minSwipeDistance = 30;

            if (Math.abs(deltaX) > minSwipeDistance || Math.abs(deltaY) > minSwipeDistance) {
                if (Math.abs(deltaX) > Math.abs(deltaY)) {
                    // Movimiento horizontal
                    if (deltaX > 0) {
                        this.snake.setDirection(Direction.RIGHT);
                    } else {
                        this.snake.setDirection(Direction.LEFT);
                    }
                } else {
                    // Movimiento vertical
                    if (deltaY > 0) {
                        this.snake.setDirection(Direction.DOWN);
                    } else {
                        this.snake.setDirection(Direction.UP);
                    }
                }
            }

            startTouch = null;
        });
    }

    private handleKeyPress(e: KeyboardEvent): void {
        if (this.gameState === GameState.MENU && e.code === 'Space') {
            e.preventDefault();
            this.startGame();
            return;
        }

        if (this.gameState === GameState.GAME_OVER && e.code === 'Space') {
            e.preventDefault();
            this.startGame();
            return;
        }

        if (this.gameState === GameState.PLAYING) {
            switch (e.code) {
                case 'ArrowUp':
                case 'KeyW':
                    e.preventDefault();
                    this.snake.setDirection(Direction.UP);
                    break;
                case 'ArrowDown':
                case 'KeyS':
                    e.preventDefault();
                    this.snake.setDirection(Direction.DOWN);
                    break;
                case 'ArrowLeft':
                case 'KeyA':
                    e.preventDefault();
                    this.snake.setDirection(Direction.LEFT);
                    break;
                case 'ArrowRight':
                case 'KeyD':
                    e.preventDefault();
                    this.snake.setDirection(Direction.RIGHT);
                    break;
                case 'Space':
                    e.preventDefault();
                    this.togglePause();
                    break;
            }
        }

        if (this.gameState === GameState.PAUSED && e.code === 'Space') {
            e.preventDefault();
            this.togglePause();
        }
    }

    private showMenu(): void {
        this.gameState = GameState.MENU;
        this.overlayTitle.textContent = '🐍 ¡Bienvenido a Snake!';
        this.overlayText.textContent = 'Presiona ESPACIO para comenzar o haz clic en el botón';
        this.startButton.textContent = 'COMENZAR JUEGO';
        this.overlayElement.classList.add('active');
    }

    private startGame(): void {
        this.gameState = GameState.PLAYING;
        this.overlayElement.classList.remove('active');
        
        // Resetear juego
        this.snake.reset();
        this.food.generateNewPosition(this.snake.getBody());
        this.score = 0;
        this.currentSpeed = this.config.initialSpeed;
        
        this.updateScore();
        this.startGameLoop();
    }

    private togglePause(): void {
        if (this.gameState === GameState.PLAYING) {
            this.gameState = GameState.PAUSED;
            this.stopGameLoop();
            
            this.overlayTitle.textContent = '⏸️ Juego Pausado';
            this.overlayText.textContent = 'Presiona ESPACIO para continuar';
            this.startButton.textContent = 'CONTINUAR';
            this.overlayElement.classList.add('active');
        } else if (this.gameState === GameState.PAUSED) {
            this.gameState = GameState.PLAYING;
            this.overlayElement.classList.remove('active');
            this.startGameLoop();
        }
    }

    private startGameLoop(): void {
        this.stopGameLoop();
        this.gameLoopId = window.setInterval(() => {
            this.update();
            this.render();
        }, this.currentSpeed);
    }

    private stopGameLoop(): void {
        if (this.gameLoopId !== null) {
            clearInterval(this.gameLoopId);
            this.gameLoopId = null;
        }
    }

    private update(): void {
        if (this.gameState !== GameState.PLAYING) return;

        // Mover serpiente
        const removedTail = this.snake.move();

        // Verificar colisiones con paredes
        if (this.snake.checkWallCollision(this.config.canvasWidth, this.config.canvasHeight)) {
            this.gameOver();
            return;
        }

        // Verificar auto-colisión
        if (this.snake.checkSelfCollision()) {
            this.gameOver();
            return;
        }

        // Verificar colisión con comida
        if (this.food.checkCollision(this.snake.getHead())) {
            // Hacer crecer la serpiente
            this.snake.grow();
            
            // Generar nueva comida
            this.food.generateNewPosition(this.snake.getBody());
            
            // Aumentar puntuación
            this.score += 10;
            this.updateScore();
            
            // Aumentar velocidad gradualmente
            if (this.currentSpeed > 80) {
                this.currentSpeed = Math.max(80, this.currentSpeed - this.config.speedIncrease);
                this.startGameLoop(); // Reiniciar con nueva velocidad
            }
            
            // Efecto visual
            this.currentScoreElement.parentElement?.classList.add('pulse');
            setTimeout(() => {
                this.currentScoreElement.parentElement?.classList.remove('pulse');
            }, 300);
        }
    }

    private render(): void {
        // Limpiar canvas
        this.ctx.fillStyle = '#0a0a0a';
        this.ctx.fillRect(0, 0, this.config.canvasWidth, this.config.canvasHeight);

        // Renderizar comida
        this.renderFood();
        
        // Renderizar serpiente
        this.renderSnake();
        
        // Renderizar grid (opcional, para desarrollo)
        // this.renderGrid();
    }

    private renderSnake(): void {
        const body = this.snake.getBody();
        
        body.forEach((segment, index) => {
            const x = segment.x * this.config.gridSize;
            const y = segment.y * this.config.gridSize;
            
            if (index === 0) {
                // Cabeza de la serpiente
                this.ctx.fillStyle = '#00ff41';
                this.ctx.shadowColor = '#00ff41';
                this.ctx.shadowBlur = 10;
            } else {
                // Cuerpo de la serpiente
                const opacity = Math.max(0.6, 1 - (index * 0.1));
                this.ctx.fillStyle = `rgba(0, 255, 65, ${opacity})`;
                this.ctx.shadowBlur = 5;
            }
            
            // Renderizar segmento con bordes redondeados
            this.roundedRect(
                x + 1, 
                y + 1, 
                this.config.gridSize - 2, 
                this.config.gridSize - 2, 
                4
            );
        });
        
        this.ctx.shadowBlur = 0;
    }

    private renderFood(): void {
        const foodPos = this.food.getPosition();
        const x = foodPos.x * this.config.gridSize;
        const y = foodPos.y * this.config.gridSize;
        
        // Efecto pulsante para la comida
        const pulse = Math.sin(Date.now() * 0.01) * 0.1 + 1;
        const size = (this.config.gridSize - 4) * pulse;
        const offset = (this.config.gridSize - size) / 2;
        
        this.ctx.fillStyle = '#ff4444';
        this.ctx.shadowColor = '#ff4444';
        this.ctx.shadowBlur = 15;
        
        this.roundedRect(
            x + offset, 
            y + offset, 
            size, 
            size, 
            size / 4
        );
        
        this.ctx.shadowBlur = 0;
    }

    private roundedRect(x: number, y: number, width: number, height: number, radius: number): void {
        this.ctx.beginPath();
        this.ctx.moveTo(x + radius, y);
        this.ctx.lineTo(x + width - radius, y);
        this.ctx.quadraticCurveTo(x + width, y, x + width, y + radius);
        this.ctx.lineTo(x + width, y + height - radius);
        this.ctx.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
        this.ctx.lineTo(x + radius, y + height);
        this.ctx.quadraticCurveTo(x, y + height, x, y + height - radius);
        this.ctx.lineTo(x, y + radius);
        this.ctx.quadraticCurveTo(x, y, x + radius, y);
        this.ctx.closePath();
        this.ctx.fill();
    }

    private gameOver(): void {
        this.gameState = GameState.GAME_OVER;
        this.stopGameLoop();
        
        // Actualizar high score
        if (this.score > this.highScore) {
            this.highScore = this.score;
            this.saveHighScore();
            this.updateScore();
        }
        
        // Mostrar pantalla de game over
        this.overlayTitle.textContent = '💀 ¡Game Over!';
        this.overlayText.innerHTML = `
            Puntuación: <strong>${this.score}</strong><br>
            Longitud: <strong>${this.snake.getLength()}</strong><br>
            <small>Presiona ESPACIO para jugar de nuevo</small>
        `;
        this.startButton.textContent = 'JUGAR DE NUEVO';
        this.overlayElement.classList.add('active');
        
        // Efecto visual
        this.canvas.classList.add('game-over');
        setTimeout(() => {
            this.canvas.classList.remove('game-over');
        }, 500);
    }

    private updateScore(): void {
        this.currentScoreElement.textContent = this.score.toString();
        this.highScoreElement.textContent = this.highScore.toString();
    }

    private loadHighScore(): void {
        const saved = localStorage.getItem('snakeHighScore');
        this.highScore = saved ? parseInt(saved) : 0;
        this.updateScore();
    }

    private saveHighScore(): void {
        localStorage.setItem('snakeHighScore', this.highScore.toString());
    }
}