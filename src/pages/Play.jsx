import React, { useState, useEffect, useCallback, useRef } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactConfetti from 'react-confetti'
import { Chess } from 'chess.js'
import { useApp } from '../contexts/AppContext'
import { getBestMove, getHintMove } from '../utils/chessAI'
import ChessBoard from '../components/Board/ChessBoard'
import Mascot from '../components/UI/Mascot'
import Button from '../components/UI/Button'

const DIFFICULTIES = [
  {
    id: 'easy',
    label: 'Easy',
    emoji: '🐣',
    desc: 'Random moves — perfect for learning',
    color: 'from-green-600 to-emerald-400',
  },
  {
    id: 'medium',
    label: 'Medium',
    emoji: '🦊',
    desc: 'Thinks 2 moves ahead',
    color: 'from-yellow-600 to-amber-400',
  },
  {
    id: 'hard',
    label: 'Hard',
    emoji: '🦁',
    desc: 'Thinks 3 moves ahead',
    color: 'from-red-600 to-rose-400',
  },
]

function DifficultyPicker({ onSelect, maxDifficulty }) {
  const allowed = { easy: 0, medium: 1, hard: 2 }
  const maxLevel = allowed[maxDifficulty] ?? 2

  return (
    <div className="min-h-screen pb-24 px-4">
      <div className="pt-8 pb-6 text-center">
        <h1 className="text-3xl font-black text-white mb-1">♟ Play vs AI</h1>
        <p className="text-white/60 text-sm">Choose your opponent</p>
      </div>

      <div className="space-y-4">
        {DIFFICULTIES.map((d, i) => {
          const locked = allowed[d.id] > maxLevel
          return (
            <motion.button
              key={d.id}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              whileTap={locked ? {} : { scale: 0.97 }}
              onClick={() => !locked && onSelect(d.id)}
              disabled={locked}
              className={`w-full rounded-2xl p-5 flex items-center gap-4 text-left bg-gradient-to-r ${d.color} shadow-lg ${locked ? 'opacity-40 grayscale cursor-not-allowed' : ''}`}
            >
              <span className="text-5xl">{locked ? '🔒' : d.emoji}</span>
              <div>
                <p className="text-white font-black text-xl">{d.label}</p>
                <p className="text-white/80 text-sm">{d.desc}</p>
                {locked && <p className="text-white/60 text-xs mt-0.5">Locked by parent settings</p>}
              </div>
              {!locked && <span className="ml-auto text-white/60 text-2xl">›</span>}
            </motion.button>
          )
        })}
      </div>

      {/* Tips */}
      <div className="mt-6 glass-card p-4">
        <p className="text-chess-gold font-bold text-sm mb-2">♟ Tips for playing!</p>
        <ul className="space-y-1 text-white/70 text-xs">
          <li>• Control the center with your pawns</li>
          <li>• Develop your Knights and Bishops early</li>
          <li>• Castle to keep your King safe</li>
          <li>• Think before you move!</li>
        </ul>
      </div>
    </div>
  )
}

const CAPTURED_ORDER = ['q','r','b','n','p']

function CapturedPieces({ chess, color }) {
  const UNICODE = {
    wq:'♕', wr:'♖', wb:'♗', wn:'♘', wp:'♙',
    bq:'♛', br:'♜', bb:'♝', bn:'♞', bp:'♟',
  }
  const history = chess.history({ verbose: true })
  const captured = history
    .filter(m => m.captured && m.color !== color[0])
    .map(m => m.captured)

  if (captured.length === 0) return null

  return (
    <div className="flex flex-wrap gap-0.5">
      {CAPTURED_ORDER.flatMap(type =>
        captured.filter(c => c === type).map((_, i) => (
          <span key={type + i} className="text-lg" style={{ opacity: 0.7 }}>
            {UNICODE[color[0] === 'w' ? 'b' : 'w' + type]}
          </span>
        ))
      )}
    </div>
  )
}

export default function Play() {
  const { state, recordGame } = useApp()
  const [difficulty, setDifficulty] = useState(null)
  const [game, setGame] = useState(null)
  const [fen, setFen] = useState('')
  const [lastMove, setLastMove] = useState(null)
  const [gameOver, setGameOver] = useState(null) // { result, message }
  const [hintSquares, setHintSquares] = useState({})
  const [aiThinking, setAiThinking] = useState(false)
  const [mascotSays, setMascotSays] = useState(null)
  const [mascotMood, setMascotMood] = useState('happy')
  const [moveCount, setMoveCount] = useState(0)
  const aiTimeoutRef = useRef(null)

  const startGame = useCallback((diff) => {
    const g = new Chess()
    setGame(g)
    setFen(g.fen())
    setDifficulty(diff)
    setGameOver(null)
    setLastMove(null)
    setHintSquares({})
    setMoveCount(0)
    setMascotSays('Good luck! You play as White — make your first move!')
    setMascotMood('happy')
  }, [])

  // AI move after human moves
  useEffect(() => {
    if (!game || !fen || gameOver) return
    if (game.turn() !== 'b') return  // human is always white

    setAiThinking(true)
    setMascotSays('Hmm, let me think...')
    setMascotMood('thinking')

    const delay = difficulty === 'hard' ? 800 : 500
    aiTimeoutRef.current = setTimeout(() => {
      const aiMove = getBestMove(game, difficulty)
      if (!aiMove) {
        setAiThinking(false)
        return
      }
      const clone = new Chess(game.fen())
      const result = clone.move(aiMove)
      if (!result) { setAiThinking(false); return }

      setGame(clone)
      setFen(clone.fen())
      setLastMove({ from: result.from, to: result.to })
      setMoveCount(c => c + 1)
      setAiThinking(false)

      // Check game state
      checkGameOver(clone)

      if (!clone.isGameOver()) {
        const msgs = [
          'Your turn! What will you do?',
          'Think carefully — what is your plan?',
          'Your move! Look at all your options!',
        ]
        setMascotSays(msgs[Math.floor(Math.random() * msgs.length)])
        setMascotMood('happy')
      }
    }, delay)

    return () => clearTimeout(aiTimeoutRef.current)
  }, [fen, game, difficulty, gameOver])

  const checkGameOver = (g) => {
    if (!g.isGameOver()) return
    let result = { result: 'draw', message: 'It\'s a draw! Good game!' }
    if (g.isCheckmate()) {
      if (g.turn() === 'b') {
        result = { result: 'win', message: 'Checkmate! YOU WIN! 🎉' }
      } else {
        result = { result: 'loss', message: 'Checkmate — the AI wins this time. Try again!' }
      }
    } else if (g.isStalemate()) {
      result = { result: 'draw', message: 'Stalemate! It\'s a draw!' }
    }
    setGameOver(result)
    recordGame(result.result)
    setMascotMood(result.result === 'win' ? 'excited' : result.result === 'draw' ? 'happy' : 'sad')
    setMascotSays(result.message)
  }

  const handleMove = useCallback((move, newFen) => {
    if (!game || game.turn() !== 'w') return

    const clone = new Chess(newFen)
    setGame(clone)
    setFen(clone.fen())
    setLastMove({ from: move.from, to: move.to })
    setHintSquares({})
    setMoveCount(c => c + 1)

    if (clone.isInCheck()) {
      setMascotSays('Check! The AI King is in danger!')
      setMascotMood('excited')
    }
    checkGameOver(clone)
  }, [game])

  const handleHint = useCallback(() => {
    if (!game || game.turn() !== 'w') return
    const hint = getHintMove(game)
    if (!hint) return
    const chess = new Chess(game.fen())
    // Get verbose move info
    const moves = chess.moves({ verbose: true })
    const found = moves.find(m => m.san === hint || (m.from + m.to) === hint?.slice(0,4))
    if (found) {
      setHintSquares({ [found.from]: 'hint', [found.to]: 'hint' })
      setMascotSays(`Try moving from ${found.from} to ${found.to}!`)
      setMascotMood('thinking')
    }
  }, [game])

  // Resign / New game
  const handleResign = () => {
    setGameOver({ result: 'loss', message: 'You resigned. Better luck next time!' })
    recordGame('loss')
    setMascotMood('sad')
    setMascotSays('Don\'t give up! Every game teaches you something new!')
  }

  if (!difficulty) {
    return (
      <DifficultyPicker
        onSelect={startGame}
        maxDifficulty={state.settings.maxDifficulty}
      />
    )
  }

  const diff = DIFFICULTIES.find(d => d.id === difficulty)
  const inCheck = game?.inCheck()

  return (
    <div className="min-h-screen pb-20 flex flex-col">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-3">
        <button
          onClick={() => { clearTimeout(aiTimeoutRef.current); setDifficulty(null); setGame(null) }}
          className="text-white/60 hover:text-white text-2xl w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/10"
        >
          ‹
        </button>
        <div className="flex-1">
          <p className="text-white font-black text-base">
            vs {diff.emoji} {diff.label} AI
          </p>
          <p className="text-white/50 text-xs">Move {moveCount}</p>
        </div>
        {inCheck && !gameOver && (
          <motion.div
            initial={{ scale: 0 }}
            animate={{ scale: 1 }}
            className="bg-red-500 text-white text-xs font-black px-3 py-1.5 rounded-full"
          >
            ⚠ CHECK!
          </motion.div>
        )}
      </div>

      {/* AI captured pieces */}
      {game && (
        <div className="px-4 pb-1 h-7">
          <CapturedPieces chess={game} color="black" />
        </div>
      )}

      {/* Board */}
      <div className="flex-1 flex items-center justify-center px-2 py-1">
        {game && (
          <ChessBoard
            fen={fen}
            onMove={handleMove}
            interactive={game.turn() === 'w' && !gameOver && !aiThinking}
            lastMove={lastMove}
            extraHighlights={hintSquares}
            showCoords
          />
        )}
      </div>

      {/* Human captured pieces */}
      {game && (
        <div className="px-4 pt-1 pb-1 h-7">
          <CapturedPieces chess={game} color="white" />
        </div>
      )}

      {/* AI thinking indicator */}
      <AnimatePresence>
        {aiThinking && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: 'auto' }}
            exit={{ opacity: 0, height: 0 }}
            className="px-4 py-1"
          >
            <div className="flex items-center gap-2 glass-card px-3 py-2 rounded-xl">
              <motion.span
                animate={{ rotate: 360 }}
                transition={{ duration: 1, repeat: Infinity, ease: 'linear' }}
                className="text-xl"
              >
                ⚙️
              </motion.span>
              <span className="text-white/70 text-sm font-semibold">AI is thinking...</span>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Mascot */}
      <div className="px-4 py-2">
        <Mascot says={mascotSays} mood={mascotMood} size="sm" />
      </div>

      {/* Action buttons */}
      {!gameOver && (
        <div className="px-4 pb-2 flex gap-2">
          <Button
            variant="ghost"
            size="md"
            onClick={handleHint}
            icon="💡"
            disabled={aiThinking || !state.settings.hintsEnabled}
          >
            Hint
          </Button>
          <Button
            variant="danger"
            size="md"
            onClick={handleResign}
            disabled={aiThinking}
          >
            Resign
          </Button>
          <Button
            variant="secondary"
            size="md"
            onClick={() => startGame(difficulty)}
            className="flex-1"
          >
            New Game
          </Button>
        </div>
      )}

      {gameOver && (
        <div className="px-4 pb-4 flex gap-2">
          <Button variant="ghost" size="md" onClick={() => startGame(difficulty)} className="flex-1">
            Play Again
          </Button>
          <Button variant="secondary" size="md" onClick={() => { setDifficulty(null); setGame(null) }} className="flex-1">
            Change Level
          </Button>
        </div>
      )}

      {/* Game Over overlay */}
      <AnimatePresence>
        {gameOver && (
          <>
            {gameOver.result === 'win' && (
              <ReactConfetti
                width={window.innerWidth}
                height={window.innerHeight}
                numberOfPieces={200}
                recycle={false}
              />
            )}
            <motion.div
              initial={{ opacity: 0, y: 50 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 50 }}
              className="absolute bottom-24 left-4 right-4 z-30"
            >
              <div className={`rounded-2xl p-5 text-center shadow-2xl border ${
                gameOver.result === 'win'
                  ? 'bg-green-900 border-green-500'
                  : gameOver.result === 'draw'
                  ? 'bg-blue-900 border-blue-500'
                  : 'bg-red-900 border-red-500'
              }`}>
                <div className="text-4xl mb-2">
                  {gameOver.result === 'win' ? '🏆' : gameOver.result === 'draw' ? '🤝' : '😢'}
                </div>
                <p className="text-white font-black text-lg">{gameOver.message}</p>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
