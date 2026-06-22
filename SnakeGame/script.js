const board = document.querySelector(".board");
const modal = document.querySelector(".modal");

const startGameModal = document.querySelector(".start-game");
const gameOverModal = document.querySelector(".game-over");

const startBtn = document.querySelector(".btn-start");
const restartBtn = document.querySelector(".btn-restart");

const scoreElement = document.getElementById("score");
const highScoreElement = document.getElementById("high-score");
const timeElement = document.getElementById("time");

const BLOCK_SIZE = 25;

let rows;
let cols;
let blocks = {};

let snake;
let food;

let direction;
let gameInterval;
let timerInterval;

let score;
let highScore = localStorage.getItem("snake-high-score") || 0;
let seconds;
let speed;

highScoreElement.textContent = highScore;

function createBoard() {

    board.innerHTML = "";
    blocks = {};

    cols = Math.floor(board.clientWidth / BLOCK_SIZE);
    rows = Math.floor(board.clientHeight / BLOCK_SIZE);

    board.style.gridTemplateColumns = `repeat(${cols}, ${BLOCK_SIZE}px)`;
    board.style.gridTemplateRows = `repeat(${rows}, ${BLOCK_SIZE}px)`;

    for (let row = 0; row < rows; row++) {

        for (let col = 0; col < cols; col++) {

            const block = document.createElement("div");

            block.classList.add("block");

            block.style.width = `${BLOCK_SIZE}px`;
            block.style.height = `${BLOCK_SIZE}px`;

            board.appendChild(block);

            blocks[`${row}-${col}`] = block;
        }
    }
}

function initGame() {

    snake = [
        { x: 5, y: 5 },
        { x: 5, y: 4 },
        { x: 5, y: 3 }
    ];

    direction = "right";

    score = 0;
    seconds = 0;
    speed = 100;

    scoreElement.textContent = score;
    timeElement.textContent = "00:00";

    generateFood();

    renderBoard();
}

function generateFood() {

    let valid = false;

    while (!valid) {

        food = {
            x: Math.floor(Math.random() * rows),
            y: Math.floor(Math.random() * cols)
        };

        valid = true;

        for (const part of snake) {

            if (part.x === food.x && part.y === food.y) {
                valid = false;
                break;
            }
        }
    }
}

function renderBoard() {

    Object.values(blocks).forEach(block => {
        block.classList.remove("fill", "food");
    });

    snake.forEach(part => {
        blocks[`${part.x}-${part.y}`]?.classList.add("fill");
    });

    blocks[`${food.x}-${food.y}`]?.classList.add("food");
}

function moveSnake() {

    let head = { ...snake[0] };

    if (direction === "up") head.x--;
    if (direction === "down") head.x++;
    if (direction === "left") head.y--;
    if (direction === "right") head.y++;

    if (
        head.x < 0 ||
        head.y < 0 ||
        head.x >= rows ||
        head.y >= cols
    ) {
        gameOver();
        return;
    }

    for (const part of snake) {

        if (head.x === part.x && head.y === part.y) {
            gameOver();
            return;
        }
    }

    snake.unshift(head);

    if (head.x === food.x && head.y === food.y) {

        score += 10;
        scoreElement.textContent = score;

        if (score > highScore) {

            highScore = score;

            localStorage.setItem(
                "snake-high-score",
                highScore
            );

            highScoreElement.textContent = highScore;
        }

        generateFood();

        speed = Math.max(80, speed - 5);

        clearInterval(gameInterval);
        gameInterval = setInterval(moveSnake, speed);

    } else {

        snake.pop();
    }

    renderBoard();
}

function updateTimer() {

    seconds++;

    const mins = String(
        Math.floor(seconds / 60)
    ).padStart(2, "0");

    const secs = String(
        seconds % 60
    ).padStart(2, "0");

    timeElement.textContent = `${mins}:${secs}`;
}

function startGame() {

    modal.style.display = "none";

    initGame();

    gameInterval = setInterval(moveSnake, speed);
    timerInterval = setInterval(updateTimer, 1000);
}

function gameOver() {

    clearInterval(gameInterval);
    clearInterval(timerInterval);

    modal.style.display = "flex";

    startGameModal.style.display = "none";
    gameOverModal.style.display = "flex";
}

function restartGame() {

    clearInterval(gameInterval);
    clearInterval(timerInterval);

    modal.style.display = "none";

    initGame();

    gameInterval = setInterval(moveSnake, speed);
    timerInterval = setInterval(updateTimer, 1000);
}

startBtn.addEventListener("click", startGame);
restartBtn.addEventListener("click", restartGame);

document.addEventListener("keydown", e => {

    if (e.key === "ArrowUp" && direction !== "down")
        direction = "up";

    if (e.key === "ArrowDown" && direction !== "up")
        direction = "down";

    if (e.key === "ArrowLeft" && direction !== "right")
        direction = "left";

    if (e.key === "ArrowRight" && direction !== "left")
        direction = "right";
});

window.addEventListener("load", () => {
    createBoard();
});

window.addEventListener("resize", () => {
    createBoard();
    renderBoard();
});
