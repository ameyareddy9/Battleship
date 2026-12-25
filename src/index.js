import "./styles.css";
import { Ship, Player } from "./classes.js";
import render from "./render.js";

const player = new Player("real");
const computer = new Player("computer");

// Predetermined fleet placement (lengths: 2, 3, 3, 4, 5)
player.gameboard.place(new Ship(5), 0, 0, "right");
player.gameboard.place(new Ship(4), 2, 1, "down");
player.gameboard.place(new Ship(3), 4, 4, "right");
player.gameboard.place(new Ship(3), 7, 2, "right");
player.gameboard.place(new Ship(2), 6, 8, "down");

computer.gameboard.place(new Ship(5), 1, 2, "right");
computer.gameboard.place(new Ship(4), 3, 7, "down");
computer.gameboard.place(new Ship(3), 5, 1, "down");
computer.gameboard.place(new Ship(3), 8, 3, "right");
computer.gameboard.place(new Ship(2), 0, 8, "down");

let gameOver = false;

render(player, computer, "Your turn — attack the enemy board!");

const computerBoardEl = document.getElementById("computer-board");

computerBoardEl.addEventListener("click", (e) => {
    if (gameOver) return;

    const cellEl = e.target.closest(".cell");
    if (!cellEl) return;

    const x = Number(cellEl.dataset.x);
    const y = Number(cellEl.dataset.y);

    // Ignore clicks on cells already attacked
    if (computer.gameboard.getCell(x, y).isHit) return;

    // Player's turn
    computer.gameboard.receiveAttack(x, y);

    if (computer.gameboard.allSunk()) {
        gameOver = true;
        render(player, computer, "You win! All enemy ships sunk.");
        return;
    }

    // Computer's turn
    computer.randomAttack(player.gameboard);

    if (player.gameboard.allSunk()) {
        gameOver = true;
        render(player, computer, "Computer wins! All your ships sunk.");
        return;
    }

    render(player, computer, "Your turn — attack the enemy board!");
});
