const canvas = document.getElementById("game");
const ctx = canvas ? canvas.getContext("2d") : null;
const difficultySelect = document.getElementById("difficulty");
const scoreDisplay = document.getElementById("score");
const highscoreDisplay = document.getElementById("highscore");
const statusMessage = document.getElementById("statusMessage");
const startButton = document.getElementById("startButton");

const box = 20;
const gridSize = canvas ? Math.floor(canvas.width / box) : 0;

let snake = [];
let direction = "RIGHT";
let changingDirection = false;
let food = { x: 0, y: 0 };
let score = 0;
let highscore = Number(localStorage.getItem("highscore") || 0);
let speed = 140;
let gameLoop = null;

function getThemeColors() {
    const lightModeEnabled = document.body.classList.contains("light");

    if (lightModeEnabled) {
        return {
            board: "#eef5ff",
            snakeHead: "#2368d9",
            snakeBody: "#39a7ff",
            snakeGlow: "#7fd4ff",
            food: "#ff5b78",
        };
    }

    return {
        board: "#05070d",
        snakeHead: "#8af7ff",
        snakeBody: "#39d7ff",
        snakeGlow: "#00ffff",
        food: "#ff5b78",
    };
}

function updateStatus(message) {
    if (statusMessage) {
        statusMessage.textContent = message;
    }
}

function updateScoreboard() {
    if (scoreDisplay) {
        scoreDisplay.textContent = String(score);
    }

    if (highscoreDisplay) {
        highscoreDisplay.textContent = String(highscore);
    }
}

function spawnFood() {
    let candidate;

    do {
        candidate = {
            x: Math.floor(Math.random() * gridSize) * box,
            y: Math.floor(Math.random() * gridSize) * box,
        };
    } while (snake.some((part) => part.x === candidate.x && part.y === candidate.y));

    return candidate;
}

function drawCell(x, y, fillStyle, glowColor) {
    if (!ctx) {
        return;
    }

    ctx.shadowBlur = glowColor ? 18 : 0;
    ctx.shadowColor = glowColor || "transparent";
    ctx.fillStyle = fillStyle;
    ctx.fillRect(x, y, box, box);
    ctx.shadowBlur = 0;
}

function renderScene() {
    if (!ctx || !canvas) {
        return;
    }

    const themeColors = getThemeColors();

    ctx.fillStyle = themeColors.board;
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    if (snake.length === 0) {
        return;
    }

    snake.forEach((part, index) => {
        drawCell(
            part.x,
            part.y,
            index === 0 ? themeColors.snakeHead : themeColors.snakeBody,
            themeColors.snakeGlow
        );
    });

    drawCell(food.x, food.y, themeColors.food);
}

function startGame() {
    if (!canvas || !difficultySelect) {
        return;
    }

    speed = Number(difficultySelect.value);
    snake = [{ x: 9 * box, y: 10 * box }];
    direction = "RIGHT";
    changingDirection = false;
    score = 0;
    food = spawnFood();

    updateScoreboard();
    updateStatus("Spiel läuft. Steuerung mit Pfeiltasten oder WASD.");

    if (startButton) {
        startButton.textContent = "▶ NEU STARTEN";
    }

    renderScene();

    clearInterval(gameLoop);
    gameLoop = window.setInterval(draw, speed);
}

function setDirection(nextDirection) {
    const oppositeDirections = {
        LEFT: "RIGHT",
        RIGHT: "LEFT",
        UP: "DOWN",
        DOWN: "UP",
    };

    if (changingDirection) {
        return;
    }

    if (snake.length > 1 && oppositeDirections[direction] === nextDirection) {
        return;
    }

    direction = nextDirection;
    changingDirection = true;
}

function getNextHead() {
    const head = { x: snake[0].x, y: snake[0].y };

    if (direction === "LEFT") {
        head.x -= box;
    }

    if (direction === "RIGHT") {
        head.x += box;
    }

    if (direction === "UP") {
        head.y -= box;
    }

    if (direction === "DOWN") {
        head.y += box;
    }

    return head;
}

function gameOver() {
    clearInterval(gameLoop);
    gameLoop = null;

    if (score > highscore) {
        highscore = score;
        localStorage.setItem("highscore", String(highscore));
    }

    updateScoreboard();
    updateStatus("Game Over. Dein Score: " + score + ". Drücke Start für eine neue Runde.");
}

function draw() {
    if (!canvas) {
        return;
    }

    changingDirection = false;

    const head = getNextHead();
    const ateFood = head.x === food.x && head.y === food.y;

    if (head.x < 0 || head.y < 0 || head.x >= canvas.width || head.y >= canvas.height) {
        gameOver();
        return;
    }

    const bodyToCheck = ateFood ? snake : snake.slice(0, -1);

    if (bodyToCheck.some((part) => part.x === head.x && part.y === head.y)) {
        gameOver();
        return;
    }

    snake.unshift(head);

    if (ateFood) {
        score += 1;
        food = spawnFood();
        updateScoreboard();
        updateStatus("Weiter so. Aktueller Score: " + score + ".");
    } else {
        snake.pop();
    }

    renderScene();
}

document.addEventListener("keydown", (event) => {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "w", "a", "s", "d", "W", "A", "S", "D"].includes(event.key)) {
        event.preventDefault();
    }

    if (event.key === "ArrowLeft" || event.key === "a" || event.key === "A") {
        setDirection("LEFT");
    }

    if (event.key === "ArrowRight" || event.key === "d" || event.key === "D") {
        setDirection("RIGHT");
    }

    if (event.key === "ArrowUp" || event.key === "w" || event.key === "W") {
        setDirection("UP");
    }

    if (event.key === "ArrowDown" || event.key === "s" || event.key === "S") {
        setDirection("DOWN");
    }
});

if (startButton) {
    startButton.addEventListener("click", startGame);
}

if (canvas) {
    new MutationObserver(() => {
        renderScene();
    }).observe(document.body, {
        attributes: true,
        attributeFilter: ["class"],
    });

    updateScoreboard();
    updateStatus("Steuerung mit Pfeiltasten oder WASD. Wähle eine Schwierigkeit und starte das Spiel.");
    renderScene();
}

window.startGame = startGame;
