import dictionary from "./dictionary";

const directions = [
  [-1, -1],
  [-1, 0],
  [-1, 1],
  [0, -1],
  [0, 1],
  [1, -1],
  [1, 0],
  [1, 1],
];

const solveBoard = (board, rows, cols) => {
  const results = new Map();
  const visited = Array(rows)
    .fill(null)
    .map(() => Array(cols).fill(false));

  const search = (row, col, node, currentWord, path) => {
    if (row < 0 || row >= rows || col < 0 || col >= cols || visited[row][col]) {
      return;
    }

    const cell = board[row * cols + col];

    if (!cell || cell.blocked || !cell.letter) {
      return;
    }

    const letter = cell.letter.toLowerCase();
    const nextNode = node.children.get(letter);

    if (!nextNode) {
      return;
    }

    const nextWord = currentWord + letter;
    const nextPath = [...path, { row, col }];

    visited[row][col] = true;

    if (nextNode.isWord && nextWord.length >= 3) {
      if (!results.has(nextWord)) {
        results.set(nextWord, {
          word: nextWord,
          path: nextPath,
        });
      }
    }

    for (const [rowOffset, colOffset] of directions) {
      search(row + rowOffset, col + colOffset, nextNode, nextWord, nextPath);
    }

    visited[row][col] = false;
  };

  for (let row = 0; row < rows; row += 1) {
    for (let col = 0; col < cols; col += 1) {
      search(row, col, dictionary.root, "", []);
    }
  }

  return Array.from(results.values()).sort(
    (a, b) => b.word.length - a.word.length || a.word.localeCompare(b.word),
  );
};

export default solveBoard;
