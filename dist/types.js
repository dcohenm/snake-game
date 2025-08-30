// Tipos y enums para el juego
export var Direction;
(function (Direction) {
    Direction["UP"] = "UP";
    Direction["DOWN"] = "DOWN";
    Direction["LEFT"] = "LEFT";
    Direction["RIGHT"] = "RIGHT";
})(Direction || (Direction = {}));
export var GameState;
(function (GameState) {
    GameState["MENU"] = "MENU";
    GameState["PLAYING"] = "PLAYING";
    GameState["PAUSED"] = "PAUSED";
    GameState["GAME_OVER"] = "GAME_OVER";
})(GameState || (GameState = {}));
