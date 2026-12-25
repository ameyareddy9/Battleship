# Battleship

A browser-based Battleship game built with vanilla JavaScript, HTML, and CSS.

## Features

- **Manual or random ship placement** with a direction toggle (`Right` / `Down`) and out-of-bounds/overlap checks.
- **Hunt & Target AI** that plays without peeking at hidden board state:
  - Uses chessboard parity (`(x + y) % 2 === 0`) and lowest hit-density scoring in a 5×5 window when hunting.
  - Locks onto aligned unsunk hits when targeting, and falls back to valid neighbors if ends are blocked (handles adjacent ships cleanly).
- **Short thinking delay** (0.5s) on the computer's turn with input locking so moves can't overlap.
- **Clear sunk-ship outlines** (bright green on enemy board, bright red on yours) and a full reset flow via **Start New Game**.

## Project Structure

- `classes.js` — `Ship`, `Gameboard`, and `Player` classes (board logic, validation, and AI).
- `render.js` — DOM rendering for both boards and the status bar.
- `index.js` — Event listeners, game phases (`placing` / `playing` / `gameover`), and turn loop.
- `styles.css` — Layout and styling.
- `index.html` — Markup entry point.

## Running Locally

```bash
npm install
npm run dev
