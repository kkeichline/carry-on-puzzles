# Carry-On puzzles

A pocket puzzle collection for phone and tablet. Pick a game and a level, and it makes a fresh puzzle.

- **Cryptoquips**: puns hidden behind a letter swap
- **Sudoku**: one solution, no guessing, graded by the techniques needed
- **Safecracker**: work out a 3-digit code by testing it against sensors
- **Nonograms**: fill squares by number to reveal a picture, with no guessing
- **Seating Chart**: work out which passenger sits where from written clues
- **Lost Luggage**: work out who is lying and who took the bag
- **Overhead Bin**: turn and fit odd-shaped bags until the bin is full

Plain HTML, CSS and JavaScript, with no build step, no accounts and no tracking in the app itself. GitHub, which hosts it, logs visitor IP addresses. Unfinished puzzles are kept in your own browser.

## Play offline on iPhone or iPad

1. Open the site in Safari, tap Share, then Add to Home Screen. Share may be in the menu beside the address, and Add to Home Screen under View More.
2. Open it once from the home screen while you have internet, until the menu says it is ready to play offline.

## Run it

    python3 -m http.server 8765 --directory app

Then open http://localhost:8765

## Test the puzzle generators

    node tests/test.js
    node tests/quip.js
    node tests/nono.js
    node tests/seats.js
    node tests/liars.js
    node tests/bins.js
