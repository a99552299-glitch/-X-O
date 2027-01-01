import type { Board, Difficulty, Player, WinInfo } from './types';

const LINES: number[][] = [
  [0, 1, 2],
  [3, 4, 5],
  [6, 7, 8],
  [0, 3, 6],
  [1, 4, 7],
  [2, 5, 8],
  [0, 4, 8],
  [2, 4, 6],
];

export function getWinner(board: Board): WinInfo | null {
  for (const line of LINES) {
    const [a, b, c] = line;
    if (board[a] && board[a] === board[b] && board[a] === board[c]) {
      return { line, winner: board[a] as Player };
    }
  }
  return null;
}

export function isFull(board: Board): boolean {
  return board.every((cell) => cell !== null);
}

export function availableMoves(board: Board): number[] {
  return board.map((c, i) => (c === null ? i : -1)).filter((i) => i >= 0);
}

function minimax(board: Board, ai: Player, human: Player, isAiTurn: boolean): { score: number; move: number | null } {
  const win = getWinner(board);
  if (win) {
    return { score: win.winner === ai ? 10 : -10, move: null };
  }
  const moves = availableMoves(board);
  if (moves.length === 0) {
    return { score: 0, move: null };
  }

  let bestScore = isAiTurn ? -Infinity : Infinity;
  let bestMove = moves[0];

  for (const move of moves) {
    const next = board.slice();
    next[move] = isAiTurn ? ai : human;
    const { score } = minimax(next, ai, human, !isAiTurn);
    const adjusted = score > 0 ? score - 1 : score < 0 ? score + 1 : 0;
    if (isAiTurn ? adjusted > bestScore : adjusted < bestScore) {
      bestScore = adjusted;
      bestMove = move;
    }
  }
  return { score: bestScore, move: bestMove };
}

function randomMove(board: Board): number {
  const moves = availableMoves(board);
  return moves[Math.floor(Math.random() * moves.length)];
}

function findWinningMove(board: Board, player: Player): number | null {
  for (const move of availableMoves(board)) {
    const next = board.slice();
    next[move] = player;
    const win = getWinner(next);
    if (win && win.winner === player) return move;
  }
  return null;
}

function smartMove(board: Board, ai: Player, human: Player): number {
  // Win if possible, block if needed, otherwise random.
  const winMove = findWinningMove(board, ai);
  if (winMove !== null) return winMove;
  const blockMove = findWinningMove(board, human);
  if (blockMove !== null) return blockMove;
  return randomMove(board);
}

export function getAiMove(board: Board, ai: Player, difficulty: Difficulty): number {
  const human: Player = ai === 'X' ? 'O' : 'X';

  if (difficulty === 'easy') {
    // Mostly random, occasionally smart.
    return Math.random() < 0.3 ? smartMove(board, ai, human) : randomMove(board);
  }

  if (difficulty === 'medium') {
    return Math.random() < 0.75 ? smartMove(board, ai, human) : randomMove(board);
  }

  // Impossible: perfect minimax play.
  const { move } = minimax(board, ai, human, true);
  return move !== null ? move : randomMove(board);
}
