export class Ship {
    constructor(length) {
        this.length = length;
    }
    #hits = 0;

    hit() {
        this.#hits = this.#hits + 1;
    }

    isSunk() {
        return this.#hits === this.length;
    }
}

export class Gameboard {
    #grid = Array.from({ length: 10 }, () =>
        Array.from({ length: 10 }, () => ({ ship: null, isHit: false }))
    );
    #ships = [];

    place(ship, x, y, direction) {
        const dx = direction === "down" ? 1 : 0;
        const dy = direction === "right" ? 1 : 0;

        const endX = x + (ship.length - 1) * dx;
        const endY = y + (ship.length - 1) * dy;

        if (x < 0 || y < 0 || endX >= 10 || endY >= 10) {
            throw new Error("Ship placement out of bounds");
        }

        for (let i = 0; i < ship.length; i++) {
            if (this.#grid[x + i * dx][y + i * dy].ship !== null) {
                throw new Error("Ship overlaps with another ship");
            }
        }

        for (let i = 0; i < ship.length; i++) {
            this.#grid[x + i * dx][y + i * dy].ship = ship;
        }

        this.#ships.push(ship);
    }

    receiveAttack(x, y) {
        const cell = this.#grid[x][y];
        if (cell.isHit) return;

        cell.isHit = true;

        if (cell.ship !== null) {
            cell.ship.hit();
        }
    }

    allSunk() {
        return (
            this.#ships.length > 0 &&
            this.#ships.every((ship) => ship.isSunk())
        );
    }

    getCell(x, y) {
        const cell = this.#grid[x][y];
        return {
            isHit: cell.isHit,
            hasShip: cell.ship !== null,
            isSunk: cell.ship !== null && cell.ship.isSunk(),
        };
    }

    getSunkEdges(x, y) {
        const ship = this.#grid[x][y].ship;
        if (!ship || !ship.isSunk()) return null;

        return {
            top: x === 0 || this.#grid[x - 1][y].ship !== ship,
            bottom: x === 9 || this.#grid[x + 1][y].ship !== ship,
            left: y === 0 || this.#grid[x][y - 1].ship !== ship,
            right: y === 9 || this.#grid[x][y + 1].ship !== ship,
        };
    }

    reset() {
        this.#grid = Array.from({ length: 10 }, () =>
            Array.from({ length: 10 }, () => ({ ship: null, isHit: false }))
        );
        this.#ships = [];
    }

    placeRandomly(lengths = [5, 4, 3, 3, 2]) {
        this.reset();

        for (const length of lengths) {
            let placed = false;

            while (!placed) {
                const x = Math.floor(Math.random() * 10);
                const y = Math.floor(Math.random() * 10);
                const direction = Math.random() < 0.5 ? "right" : "down";

                try {
                    this.place(new Ship(length), x, y, direction);
                    placed = true;
                } catch {
                    // Out of bounds or overlap — retry with a new random spot
                }
            }
        }
    }

}

export class Player {
    constructor(type = "real") {
        this.type = type;
        this.gameboard = new Gameboard();
    }

    #getUnsunkHits(enemyBoard) {
        const hits = [];
        for (let x = 0; x < 10; x++) {
            for (let y = 0; y < 10; y++) {
                const { isHit, hasShip, isSunk } = enemyBoard.getCell(x, y);
                if (isHit && hasShip && !isSunk) {
                    hits.push({ x, y });
                }
            }
        }
        return hits;
    }

    #getValidNeighbors(x, y, enemyBoard) {
        const dirs = [
            [-1, 0], // up
            [1, 0],  // down
            [0, -1], // left
            [0, 1],  // right
        ];

        return dirs
            .map(([dx, dy]) => ({ x: x + dx, y: y + dy }))
            .filter(
                ({ x: nx, y: ny }) =>
                    nx >= 0 &&
                    nx < 10 &&
                    ny >= 0 &&
                    ny < 10 &&
                    !enemyBoard.getCell(nx, ny).isHit
            );
    }

    #getTargetMove(unsunkHits, enemyBoard) {
        const hitSet = new Set(unsunkHits.map(({ x, y }) => `${x},${y}`));

        const isUnhitInBounds = (x, y) =>
            x >= 0 && x < 10 && y >= 0 && y < 10 && !enemyBoard.getCell(x, y).isHit;

        // 1. Prioritize continuing along any pair of adjacent unsunk hits
        for (const { x, y } of unsunkHits) {
            // Horizontal alignment
            if (hitSet.has(`${x},${y + 1}`) || hitSet.has(`${x},${y - 1}`)) {
                if (isUnhitInBounds(x, y - 1)) return { x, y: y - 1 };
                if (isUnhitInBounds(x, y + 1)) return { x, y: y + 1 };
            }
            // Vertical alignment
            if (hitSet.has(`${x + 1},${y}`) || hitSet.has(`${x - 1},${y}`)) {
                if (isUnhitInBounds(x - 1, y)) return { x: x - 1, y };
                if (isUnhitInBounds(x + 1, y)) return { x: x + 1, y };
            }
        }

        // 2. Otherwise (single hit or blocked ends), try any valid neighbor
        for (const { x, y } of unsunkHits) {
            const neighbors = this.#getValidNeighbors(x, y, enemyBoard);
            if (neighbors.length > 0) {
                return neighbors[0];
            }
        }

        return null;
    }

    #getHuntMove(enemyBoard) {
        const candidates = [];

        for (let x = 0; x < 10; x++) {
            for (let y = 0; y < 10; y++) {
                if (!enemyBoard.getCell(x, y).isHit && (x + y) % 2 === 0) {
                    candidates.push({ x, y });
                }
            }
        }

        // Fallback if all parity cells are exhausted
        if (candidates.length === 0) {
            for (let x = 0; x < 10; x++) {
                for (let y = 0; y < 10; y++) {
                    if (!enemyBoard.getCell(x, y).isHit) {
                        candidates.push({ x, y });
                    }
                }
            }
        }

        const radius = 2;
        let bestScore = Infinity;
        let bestMoves = [];

        for (const { x, y } of candidates) {
            let hitCount = 0;

            for (let dx = -radius; dx <= radius; dx++) {
                for (let dy = -radius; dy <= radius; dy++) {
                    const nx = x + dx;
                    const ny = y + dy;
                    if (
                        nx >= 0 &&
                        nx < 10 &&
                        ny >= 0 &&
                        ny < 10 &&
                        enemyBoard.getCell(nx, ny).isHit
                    ) {
                        hitCount++;
                    }
                }
            }

            if (hitCount < bestScore) {
                bestScore = hitCount;
                bestMoves = [{ x, y }];
            } else if (hitCount === bestScore) {
                bestMoves.push({ x, y });
            }
        }

        const pick = Math.floor(Math.random() * bestMoves.length);
        return bestMoves[pick];
    }

    randomAttack(enemyBoard) {
        let x, y;
        do {
            x = Math.floor(Math.random() * 10);
            y = Math.floor(Math.random() * 10);
        } while (enemyBoard.getCell(x, y).isHit);

        enemyBoard.receiveAttack(x, y);
        return { x, y };
    }

    intelligentAttack(enemyBoard) {
        const unsunkHits = this.#getUnsunkHits(enemyBoard);

        let move = null;
        if (unsunkHits.length > 0) {
            move = this.#getTargetMove(unsunkHits, enemyBoard);
        }

        if (!move) {
            move = this.#getHuntMove(enemyBoard);
        }

        enemyBoard.receiveAttack(move.x, move.y);
        return move;
    }

}




