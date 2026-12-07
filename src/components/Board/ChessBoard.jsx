import React, { useState, useCallback } from 'react'
import { Chess } from 'chess.js'
import { motion, AnimatePresence } from 'framer-motion'

// Unicode chess pieces
const PIECE_UNICODE = {
  wK: '♔', wQ: '♕', wR: '♖', wB: '♗', wN: '♘', wP: '♙',
  bK: '♚', bQ: '♛', bR: '♜', bB: '♝', bN: '♞', bP: '♟',
}

const FILES = ['a', 'b', 'c', 'd', 'e', 'f', 'g', 'h']
const RANKS = ['8', '7', '6', '5', '4', '3', '2', '1']

function getPieceKey(piece) {
  if (!piece) return null
  return piece.color + piece.type.toUpperCase()
}

function PromotionDialog({ color, onSelect }) {
  const pieces = color === 'w'
    ? [{ type: 'q', symbol: '♕' }, { type: 'r', symbol: '♖' }, { type: 'b', symbol: '♗' }, { type: 'n', symbol: '♘' }]
    : [{ type: 'q', symbol: '♛' }, { type: 'r', symbol: '♜' }, { type: 'b', symbol: '♝' }, { type: 'n', symbol: '♞' }]

  return (
    <div className="promotion-overlay" onClick={(e) => e.stopPropagation()}>
      <motion.div
        initial={{ scale: 0.7, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        className="bg-white rounded-2xl p-6 shadow-2xl text-center"
      >
        <p className="text-gray-800 font-bold text-xl mb-2">Promote your Pawn!</p>
        <p className="text-gray-500 text-sm mb-4">Choose a piece</p>
        <div className="flex gap-4 justify-center">
          {pieces.map(p => (
            <button
              key={p.type}
              onClick={() => onSelect(p.type)}
              className="w-16 h-16 bg-chess-cream rounded-xl flex items-center justify-center hover:bg-yellow-200 transition-colors border-2 border-gray-200 hover:border-yellow-400"
              style={{ fontSize: '38px' }}
            >
              {p.symbol}
            </button>
          ))}
        </div>
      </motion.div>
    </div>
  )
}

/**
 * ChessBoard component
 * Props:
 *   fen           — position string (default: starting position)
 *   onMove        — callback(move, newFen) called after a legal move
 *   interactive   — can the user move pieces? (default true)
 *   allowedFrom   — if set, only this square's piece can be moved (lesson mode)
 *   allowedTo     — if set, only this target is accepted  (lesson mode)
 *   extraHighlights — { [square]: 'hint'|'check'|'selected'|'valid' }
 *   lastMove      — { from, to } to show last move highlight
 *   showCoords    — show file/rank labels (default true)
 *   flipped       — flip board for black (default false)
 *   wrongMove     — square to flash red briefly
 */
export default function ChessBoard({
  fen = 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1',
  onMove,
  interactive = true,
  allowedFrom = null,
  allowedTo = null,
  extraHighlights = {},
  lastMove = null,
  showCoords = true,
  flipped = false,
  wrongMove = null,
}) {
  const [selected, setSelected] = useState(null)
  const [validMoves, setValidMoves] = useState([])   // squares (to)
  const [pendingPromo, setPendingPromo] = useState(null) // { from, to }

  // Parse fen each render (simple, fine for our use-case)
  let chess
  try {
    chess = new Chess(fen === 'start'
      ? 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
      : fen
    )
  } catch {
    chess = new Chess()
  }

  const board = chess.board() // 8×8 array [rank][file], rank 0 = rank 8

  const handleSquareClick = useCallback((square) => {
    if (!interactive) return

    // Already selected — try to move
    if (selected) {
      if (validMoves.includes(square)) {
        // Check if promotion
        const piece = chess.get(selected)
        const isPromo = piece?.type === 'p' &&
          ((piece.color === 'w' && square[1] === '8') ||
           (piece.color === 'b' && square[1] === '1'))

        if (isPromo) {
          setPendingPromo({ from: selected, to: square })
          return
        }

        executeMove(selected, square, undefined)
        return
      }
      // Clicked elsewhere — deselect or re-select
      setSelected(null)
      setValidMoves([])
      if (!chess.get(square)) return
    }

    // Try to select a piece
    const piece = chess.get(square)
    if (!piece || piece.color !== chess.turn()) return
    if (!interactive) return

    // Lesson mode: restrict which piece can be moved
    if (allowedFrom && square !== allowedFrom) return

    const moves = chess.moves({ square, verbose: true })
    const destinations = [...new Set(moves.map(m => m.to))]

    // Lesson mode: only show allowed target
    const filteredDests = allowedTo
      ? destinations.filter(d => d === allowedTo)
      : destinations

    setSelected(square)
    setValidMoves(filteredDests)
  }, [selected, validMoves, chess, interactive, allowedFrom, allowedTo, onMove])

  function executeMove(from, to, promotion) {
    const tempChess = new Chess(chess.fen())
    const move = tempChess.move({ from, to, promotion: promotion || 'q' })
    if (!move) return

    setSelected(null)
    setValidMoves([])
    setPendingPromo(null)
    onMove && onMove(move, tempChess.fen())
  }

  // Build render order
  const rankOrder = flipped ? [0,1,2,3,4,5,6,7] : [0,1,2,3,4,5,6,7]
  const fileOrder = flipped ? [7,6,5,4,3,2,1,0] : [0,1,2,3,4,5,6,7]
  const ranks = flipped ? RANKS.slice().reverse() : RANKS
  const files = flipped ? FILES.slice().reverse() : FILES

  const inCheckSquare = chess.inCheck()
    ? (chess.board().flat().find(p => p && p.type === 'k' && p.color === chess.turn())?.square)
    : null

  // Find king square manually from board
  let kingSquare = null
  if (chess.inCheck()) {
    const turn = chess.turn()
    outer: for (let r = 0; r < 8; r++) {
      for (let f = 0; f < 8; f++) {
        const p = board[r][f]
        if (p && p.type === 'k' && p.color === turn) {
          kingSquare = FILES[f] + RANKS[r]
          break outer
        }
      }
    }
  }

  return (
    <>
      <div className="chess-board-wrapper mx-auto select-none">
        <div className="chess-board">
          {rankOrder.map((ri) =>
            fileOrder.map((fi) => {
              const piece = board[ri][fi]
              const square = FILES[fi] + RANKS[ri]
              const isLight = (ri + fi) % 2 === 0
              const isSelected = selected === square
              const isValidDest = validMoves.includes(square)
              const isCapture = isValidDest && !!piece
              const isLastFrom = lastMove?.from === square
              const isLastTo = lastMove?.to === square
              const isCheck = kingSquare === square
              const isWrong = wrongMove === square
              const extraType = extraHighlights[square]

              let squareClass = `chess-square ${isLight ? 'light' : 'dark'}`
              if (isSelected) squareClass += ' selected'
              else if (isLastFrom || isLastTo) squareClass += ' last-move'
              if (isCheck) squareClass += ' in-check'
              if (isWrong) squareClass += ' in-check'
              if (extraType === 'hint') squareClass += ' hint-square'
              if (isValidDest && !isCapture) squareClass += ' valid-move'
              if (isCapture) squareClass += ' valid-capture'

              const pieceKey = getPieceKey(piece)
              const isWhitePiece = piece?.color === 'w'

              return (
                <div
                  key={square}
                  className={squareClass}
                  onClick={() => handleSquareClick(square)}
                >
                  {/* Coordinate labels */}
                  {showCoords && fi === (flipped ? 7 : 0) && (
                    <span
                      className="coord-rank"
                      style={{ color: isLight ? '#b58863' : '#f0d9b5' }}
                    >
                      {RANKS[ri]}
                    </span>
                  )}
                  {showCoords && ri === (flipped ? 0 : 7) && (
                    <span
                      className="coord-file"
                      style={{ color: isLight ? '#b58863' : '#f0d9b5' }}
                    >
                      {FILES[fi]}
                    </span>
                  )}

                  {/* Chess piece */}
                  {piece && pieceKey && (
                    <AnimatePresence mode="popLayout">
                      <motion.span
                        key={`${square}-${pieceKey}`}
                        className={`chess-piece ${isWhitePiece ? 'white-piece' : 'black-piece'} ${isSelected ? 'selected-piece' : ''}`}
                        initial={{ scale: 0.7, opacity: 0 }}
                        animate={{ scale: 1, opacity: 1 }}
                        exit={{ scale: 0.5, opacity: 0 }}
                        transition={{ duration: 0.15 }}
                        whileHover={interactive ? { scale: 1.1, y: -2 } : {}}
                        whileTap={interactive ? { scale: 0.95 } : {}}
                      >
                        {PIECE_UNICODE[pieceKey]}
                      </motion.span>
                    </AnimatePresence>
                  )}
                </div>
              )
            })
          )}
        </div>
      </div>

      {/* Promotion dialog */}
      {pendingPromo && (
        <PromotionDialog
          color={chess.turn()}
          onSelect={(type) => executeMove(pendingPromo.from, pendingPromo.to, type)}
        />
      )}
    </>
  )
}
