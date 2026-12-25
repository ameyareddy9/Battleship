function renderBoard(boardElement, gameboard, showShips) {
    boardElement.textContent = "";

    for (let x = 0; x < 10; x++) {
        for (let y = 0; y < 10; y++) {
            const cell = document.createElement("div");
            cell.classList.add("cell");
            cell.dataset.x = x;
            cell.dataset.y = y;

            const { isHit, hasShip, isSunk } = gameboard.getCell(x, y);

            if (isHit && hasShip) {
                cell.classList.add("hit");
                if (isSunk) {
                    cell.classList.add("sunk");
                    const edges = gameboard.getSunkEdges(x, y);
                    if (edges.top) cell.classList.add("sunk-top");
                    if (edges.bottom) cell.classList.add("sunk-bottom");
                    if (edges.left) cell.classList.add("sunk-left");
                    if (edges.right) cell.classList.add("sunk-right");
                }
   
            } else if (isHit && !hasShip) {
                cell.classList.add("miss");
            } else if (showShips && hasShip) {
                cell.classList.add("ship");
            }


            boardElement.appendChild(cell);
        }
    }
}

function renderStatus(statusElement, message) {
    statusElement.textContent = message;
}

export default function render(player, computer, message) {
    const playerBoardEl = document.getElementById("player-board");
    const computerBoardEl = document.getElementById("computer-board");
    const statusEl = document.getElementById("status");

    renderBoard(playerBoardEl, player.gameboard, true);
    renderBoard(computerBoardEl, computer.gameboard, false);
    renderStatus(statusEl, message);
}


