# Carry-On puzzles

A pocket puzzle collection for phone and tablet. Pick a game and a level, and it makes a fresh puzzle.

- **Cryptoquips**: puns hidden behind a letter swap
- **Sudoku**: one solution, no guessing, graded by the techniques needed
- **Safecracker**: work out a 3-digit code by testing it against sensors

Plain HTML, CSS and JavaScript, with no build step and no tracking. Unfinished puzzles are kept in your own browser.

## Run it

    python3 -m http.server 8765 --directory app

Then open http://localhost:8765

## Test the puzzle generators

    node tests/test.js
    node tests/quip.js
