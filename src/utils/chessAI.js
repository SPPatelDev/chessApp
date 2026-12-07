/**
 * Chess AI with three difficulty levels:
 *  easy   — random legal move
 *  medium — minimax depth 2  (basic material eval)
 *  hard   — minimax depth 3  (material + positional tables)
 */

// Material values (centipawns)
const PIECE_VALUES = { p: 100, n: 320, b: 330, r: 500, q: 900, k: 20000 }

// Positional piece-square tables (from White's perspective, rank 1 = index 0)
const PST = {
  p: [
     0,  0,  0,  0,  0,  0,  0,  0,
    50, 50, 50, 50, 50, 50, 50, 50,
    10, 10, 20, 30, 30, 20, 10, 10,
     5,  5, 10, 25, 25, 10,  5,  5,
     0,  0,  0, 20, 20,  0,  0,  0,
     5, -5,-10,  0,  0,-10, -5,  5,
     5, 10, 10,-20,-20, 10, 10,  5,
     0,  0,  0,  0,  0,  0,  0,  0,
  ],
  n: [
    -50,-40,-30,-30,-30,-30,-40,-50,
    -40,-20,  0,  0,  0,  0,-20,-40,
    -30,  0, 10, 15, 15, 10,  0,-30,
    -30,  5, 15, 20, 20, 15,  5,-30,
    -30,  0, 15, 20, 20, 15,  0,-30,
    -30,  5, 10, 15, 15, 10,  5,-30,
    -40,-20,  0,  5,  5,  0,-20,-40,
    -50,-40,-30,-30,-30,-30,-40,-50,
  ],
  b: [
    -20,-10,-10,-10,-10,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5, 10, 10,  5,  0,-10,
    -10,  5,  5, 10, 10,  5,  5,-10,
    -10,  0, 10, 10, 10, 10,  0,-10,
    -10, 10, 10, 10, 10, 10, 10,-10,
    -10,  5,  0,  0,  0,  0,  5,-10,
    -20,-10,-10,-10,-10,-10,-10,-20,
  ],
  r: [
     0,  0,  0,  0,  0,  0,  0,  0,
     5, 10, 10, 10, 10, 10, 10,  5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
    -5,  0,  0,  0,  0,  0,  0, -5,
     0,  0,  0,  5,  5,  0,  0,  0,
  ],
  q: [
    -20,-10,-10, -5, -5,-10,-10,-20,
    -10,  0,  0,  0,  0,  0,  0,-10,
    -10,  0,  5,  5,  5,  5,  0,-10,
     -5,  0,  5,  5,  5,  5,  0, -5,
      0,  0,  5,  5,  5,  5,  0, -5,
    -10,  5,  5,  5,  5,  5,  0,-10,
    -10,  0,  5,  0,  0,  0,  0,-10,
    -20,-10,-10, -5, -5,-10,-10,-20,
  ],
  k: [
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -30,-40,-40,-50,-50,-40,-40,-30,
    -20,-30,-30,-40,-40,-30,-30,-20,
    -10,-20,-20,-20,-20,-20,-20,-10,
     20, 20,  0,  0,  0,  0, 20, 20,
     20, 30, 10,  0,  0, 10, 30, 20,
  ],
}

function getPSTValue(piece, square, isWhite) {
  const table = PST[piece.type]
  if (!table) return 0
  // Convert square notation (e.g. "e4") to array index
  const file = square.charCodeAt(0) - 97  // a=0..h=7
  const rank = parseInt(square[1]) - 1    // 1=0..8=7
  // For white: rank 1 is at bottom (index 0 maps to rank 1)
  // PST is stored rank 8..1 (top to bottom visually)
  const idx = isWhite
    ? (7 - rank) * 8 + file
    : rank * 8 + file
  return table[idx] || 0
}

function evaluateBoard(chess) {
  if (chess.isCheckmate()) {
    return chess.turn() === 'w' ? -99999 : 99999
  }
  if (chess.isDraw()) return 0

  let score = 0
  const board = chess.board()

  for (let r = 0; r < 8; r++) {
    for (let f = 0; f < 8; f++) {
      const piece = board[r][f]
      if (!piece) continue
      const file = String.fromCharCode(97 + f)
      const rank = String(8 - r)
      const square = file + rank
      const isWhite = piece.color === 'w'
      const val = PIECE_VALUES[piece.type] + getPSTValue(piece, square, isWhite)
      score += isWhite ? val : -val
    }
  }
  return score
}

function minimax(chess, depth, alpha, beta, maximizing) {
  if (depth === 0 || chess.isGameOver()) {
    return evaluateBoard(chess)
  }

  const moves = chess.moves()
  // Shuffle for variety at same eval
  for (let i = moves.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [moves[i], moves[j]] = [moves[j], moves[i]]
  }

  if (maximizing) {
    let best = -Infinity
    for (const move of moves) {
      chess.move(move)
      best = Math.max(best, minimax(chess, depth - 1, alpha, beta, false))
      chess.undo()
      alpha = Math.max(alpha, best)
      if (beta <= alpha) break
    }
    return best
  } else {
    let best = Infinity
    for (const move of moves) {
      chess.move(move)
      best = Math.min(best, minimax(chess, depth - 1, alpha, beta, true))
      chess.undo()
      beta = Math.min(beta, best)
      if (beta <= alpha) break
    }
    return best
  }
}

export function getBestMove(chess, difficulty = 'easy') {
  const moves = chess.moves()
  if (moves.length === 0) return null

  if (difficulty === 'easy') {
    // Completely random
    return moves[Math.floor(Math.random() * moves.length)]
  }

  const depth = difficulty === 'medium' ? 2 : 3
  const isMaximizing = chess.turn() === 'w'

  let bestMove = null
  let bestVal = isMaximizing ? -Infinity : Infinity

  for (const move of moves) {
    chess.move(move)
    const val = minimax(chess, depth - 1, -Infinity, Infinity, !isMaximizing)
    chess.undo()

    if (isMaximizing ? val > bestVal : val < bestVal) {
      bestVal = val
      bestMove = move
    }
  }
  return bestMove || moves[0]
}

export function getHintMove(chess) {
  // Return the best move for current player at depth 2
  const moves = chess.moves()
  if (moves.length === 0) return null

  const isMaximizing = chess.turn() === 'w'
  let bestMove = null
  let bestVal = isMaximizing ? -Infinity : Infinity

  for (const move of moves) {
    chess.move(move)
    const val = minimax(chess, 1, -Infinity, Infinity, !isMaximizing)
    chess.undo()
    if (isMaximizing ? val > bestVal : val < bestVal) {
      bestVal = val
      bestMove = move
    }
  }
  return bestMove
}
