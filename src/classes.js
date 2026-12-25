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

    randomAttack(enemyBoard) {
        let x, y;
        do {
            x = Math.floor(Math.random() * 10);
            y = Math.floor(Math.random() * 10);
        } while (enemyBoard.getCell(x, y).isHit);

        enemyBoard.receiveAttack(x, y);
        return { x, y };
    }
}




