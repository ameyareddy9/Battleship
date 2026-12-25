import "./styles.css";
import { Ship, Player } from "./classes.js";
import render from "./render.js";

const FLEET_LENGTHS = [5, 4, 3, 3, 2];

const player = new Player("real");
const computer = new Player("computer");

// Computer always places randomly
computer.gameboard.placeRandomly(FLEET_LENGTHS);

// Game state
let phase = "placing"; // "placing" | "playing" | "gameover"
let direction = "right";
let shipIndex = 0;

// DOM references
const playerBoardEl = document.getElementById("player-board");
const computerBoardEl = document.getElementById("computer-board");
const rotateBtn = document.getElementById("rotate-btn");
const randomBtn = document.getElementById("random-btn");
const startBtn = document.getElementById("start-btn");
const statusEl = document.getElementById("status");
const boardsEl = document.querySelector(".boards");

function getPlacementMessage() {
    if (shipIndex >= FLEET_LENGTHS.length) {
        return "All ships placed! Click Start Game.";
    }
    return `Place ship of length ${FLEET_LENGTHS[shipIndex]} (${direction})`;
}

// Initial render
render(player, computer, getPlacementMessage());

// 1. Toggle placement direction
rotateBtn.addEventListener("click", () => {
    direction = direction === "right" ? "down" : "right";
    rotateBtn.textContent = `Direction: ${direction === "right" ? "Right" : "Down"}`;
    if (phase === "placing") {
        render(player, computer, getPlacementMessage());
    }
});

// 2. Randomize player's ships
randomBtn.addEventListener("click", () => {
    if (phase !== "placing") return;

    player.gameboard.placeRandomly(FLEET_LENGTHS);
    shipIndex = FLEET_LENGTHS.length;
    startBtn.disabled = false;
    render(player, computer, getPlacementMessage());
});

// 3. Manual ship placement on player's board
playerBoardEl.addEventListener("click", (e) => {
    if (phase !== "placing") return;
    if (shipIndex >= FLEET_LENGTHS.length) return;

    const cellEl = e.target.closest(".cell");
    if (!cellEl) return;

    const x = Number(cellEl.dataset.x);
    const y = Number(cellEl.dataset.y);

    try {
        player.gameboard.place(new Ship(FLEET_LENGTHS[shipIndex]), x, y, direction);
        shipIndex++;

        if (shipIndex >= FLEET_LENGTHS.length) {
            startBtn.disabled = false;
        }

        render(player, computer, getPlacementMessage());
    } catch (err) {
        // Out of bounds or overlap — show why without advancing shipIndex
        render(player, computer, `${err.message}. Try again (${FLEET_LENGTHS[shipIndex]}, ${direction}).`);
    }
});

// 4. Start the game / Start New Game
startBtn.addEventListener("click", () => {
    if (phase === "placing") {
        if (shipIndex < FLEET_LENGTHS.length) return;

        phase = "playing";
        rotateBtn.disabled = true;
        randomBtn.disabled = true;
        startBtn.textContent = "Start New Game";

        render(player, computer, "Game started! Attack the enemy board.");
    } else {
        // Reset everything back to ship placement
        player.gameboard.reset();
        computer.gameboard.placeRandomly(FLEET_LENGTHS);

        phase = "placing";
        direction = "right";
        shipIndex = 0;

        rotateBtn.textContent = "Direction: Right";
        rotateBtn.disabled = false;
        randomBtn.disabled = false;
        startBtn.textContent = "Start Game";
        startBtn.disabled = true;

        statusEl.classList.remove("win");
        boardsEl.classList.remove("game-over");

        render(player, computer, getPlacementMessage());
    }
});

// 5. Attack loop on enemy board
computerBoardEl.addEventListener("click", (e) => {
    if (phase !== "playing") return;

    const cellEl = e.target.closest(".cell");
    if (!cellEl) return;

    const x = Number(cellEl.dataset.x);
    const y = Number(cellEl.dataset.y);

    if (computer.gameboard.getCell(x, y).isHit) return;

    // Player's turn
    computer.gameboard.receiveAttack(x, y);

    if (computer.gameboard.allSunk()) {
        phase = "gameover";
        statusEl.classList.add("win");
        boardsEl.classList.add("game-over");
        render(player, computer, "You win! All enemy ships sunk.");
        return;
    }

    // Computer's turn
    computer.intelligentAttack(player.gameboard);

    if (player.gameboard.allSunk()) {
        phase = "gameover";
        statusEl.classList.add("win");
        boardsEl.classList.add("game-over");
        render(player, computer, "Computer wins! All your ships sunk.");
        return;
    }

    render(player, computer, "Your turn — attack the enemy board!");
});
