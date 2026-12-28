# chess-teaching-app

Short, hands-on chess lessons for someone who already knows the rules. Built for a phone, and it works on a computer too.

Open `index.html` in a browser. There is nothing to install or build. Progress is saved in that browser only.

- `lessons.js`: every lesson, as data. Add or edit lessons here.
- `app.js`: the board, moves, hints and feedback.
- `index.html`: the page and its styles.
- `vendor/chess.js`: chess rules, version 0.10.3 by Jeff Hlywa (BSD licence).

## Checks

- `node tests/check-lessons.js` replays every lesson and confirms that each move is legal.
- `node tests/play-through.js` finishes every lesson through the real interface (needs Playwright).
