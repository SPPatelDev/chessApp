import React, { useState, useCallback, useEffect } from 'react'
import { motion, AnimatePresence } from 'framer-motion'
import ReactConfetti from 'react-confetti'
import { Chess } from 'chess.js'
import { useApp } from '../contexts/AppContext'
import { PUZZLES } from '../data/puzzles'
import ChessBoard from '../components/Board/ChessBoard'
import Mascot from '../components/UI/Mascot'
import Button from '../components/UI/Button'
import StarDisplay from '../components/UI/StarDisplay'

const DIFFICULTY_COLORS = {
  easy:   { bg: 'bg-green-500/20',  border: 'border-green-500/40',  text: 'text-green-400',  label: 'Easy'   },
  medium: { bg: 'bg-yellow-500/20', border: 'border-yellow-500/40', text: 'text-yellow-400', label: 'Medium' },
  hard:   { bg: 'bg-red-500/20',    border: 'border-red-500/40',    text: 'text-red-400',    label: 'Hard'   },
}

function PuzzleList({ puzzles, onSelect, getPuzzleStars }) {
  const [filter, setFilter] = useState('all')
  const filtered = filter === 'all' ? puzzles : puzzles.filter(p => p.difficulty === filter)

  return (
    <div className="pb-24">
      {/* Filter tabs */}
      <div className="flex gap-2 px-4 pb-4 pt-2">
        {['all','easy','medium','hard'].map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 rounded-full text-xs font-bold transition-all capitalize ${
              filter === f
                ? 'bg-chess-green-light text-white'
                : 'bg-white/10 text-white/60'
            }`}
          >
            {f}
          </button>
        ))}
      </div>

      <div className="px-4 space-y-2">
        {filtered.map((puzzle, i) => {
          const stars = getPuzzleStars(puzzle.id)
          const d = DIFFICULTY_COLORS[puzzle.difficulty]
          return (
            <motion.button
              key={puzzle.id}
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.04 }}
              whileTap={{ scale: 0.97 }}
              onClick={() => onSelect(puzzle)}
              className={`w-full rounded-2xl p-3.5 flex items-center gap-3 text-left border ${d.bg} ${d.border}`}
            >
              <span className="text-3xl shrink-0">{puzzle.emoji}</span>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 flex-wrap">
                  <span className="text-white font-bold text-sm">{puzzle.title}</span>
                  <span className={`text-xs font-bold ${d.text}`}>{d.label}</span>
                </div>
                <p className="text-white/50 text-xs truncate">{puzzle.description}</p>
                {stars > 0 && (
                  <div className="mt-0.5">
                    <StarDisplay stars={stars} max={3} size="sm" />
                  </div>
                )}
              </div>
              <span className="text-white/30 text-xl shrink-0">›</span>
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}

function PuzzleSolver({ puzzle, onClose, onSolved }) {
  const [fen, setFen] = useState(puzzle.fen)
  const [moveIdx, setMoveIdx] = useState(0)
  const [hints, setHints] = useState(0)
  const [solved, setSolved] = useState(false)
  const [failed, setFailed] = useState(false)
  const [mascotSays, setMascotSays] = useState(`${puzzle.description} Find the winning move!`)
  const [mascotMood, setMascotMood] = useState('thinking')
  const [wrongFlash, setWrongFlash] = useState(null)

  const expectedUci = puzzle.solution[moveIdx]  // e.g. "e2e4"
  const expectedFrom = expectedUci?.slice(0, 2)
  const expectedTo   = expectedUci?.slice(2, 4)

  const handleMove = useCallback((move, newFen) => {
    const madeUci = move.from + move.to + (move.promotion || '')
    const correct = madeUci === expectedUci || move.san === puzzle.solutionSAN[moveIdx]

    if (correct) {
      setFen(newFen)
      const nextIdx = moveIdx + 1

      if (nextIdx >= puzzle.solution.length) {
        // Puzzle solved!
        setSolved(true)
        setMascotMood('excited')
        setMascotSays('AMAZING! You solved the puzzle! 🎉')
        const stars = hints === 0 ? 3 : hints === 1 ? 2 : 1
        onSolved(puzzle.id, stars)
      } else {
        setMoveIdx(nextIdx)
        setMascotSays('Correct! Keep going!')
        setMascotMood('happy')
      }
    } else {
      setWrongFlash(move.to)
      setMascotMood('sad')
      setMascotSays('Not quite! Try a different move.')
      setTimeout(() => {
        setWrongFlash(null)
        setFen(puzzle.solution.slice(0, moveIdx).reduce((f, uci) => {
          const c = new Chess(f)
          c.move({ from: uci.slice(0,2), to: uci.slice(2,4), promotion: uci[4] || 'q' })
          return c.fen()
        }, puzzle.fen))
        setMascotSays(`${puzzle.description} Find the winning move!`)
        setMascotMood('thinking')
      }, 900)
    }
  }, [moveIdx, expectedUci, puzzle, hints, onSolved])

  const handleHint = () => {
    setHints(h => h + 1)
    setMascotMood('thinking')
    setMascotSays(puzzle.hint)
  }

  const handleReset = () => {
    setFen(puzzle.fen)
    setMoveIdx(0)
    setHints(0)
    setSolved(false)
    setFailed(false)
    setMascotSays(`${puzzle.description} Try again!`)
    setMascotMood('thinking')
  }

  const d = DIFFICULTY_COLORS[puzzle.difficulty]
  const starsEarned = hints === 0 ? 3 : hints === 1 ? 2 : 1

  return (
    <div className="fixed inset-0 z-40 flex flex-col" style={{ background: '#1b4332' }}>
      {solved && (
        <ReactConfetti
          width={window.innerWidth}
          height={window.innerHeight}
          numberOfPieces={150}
          recycle={false}
          colors={['#ffd700', '#52b788', '#4cc9f0', '#a855f7']}
        />
      )}

      {/* Header */}
      <div className="flex items-center gap-3 px-4 pt-4 pb-3">
        <button
          onClick={onClose}
          className="text-white/60 hover:text-white text-2xl w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/10"
        >
          ‹
        </button>
        <div className="flex-1">
          <div className="flex items-center gap-2">
            <span className="text-white font-black text-base">{puzzle.emoji} {puzzle.title}</span>
            <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${d.bg} ${d.text} border ${d.border}`}>
              {d.label}
            </span>
          </div>
          <p className="text-white/50 text-xs">{puzzle.description}</p>
        </div>
      </div>

      {/* Hint stars indicator */}
      <div className="px-4 pb-2 flex items-center gap-3">
        <span className="text-white/50 text-xs font-semibold">Stars if you finish:</span>
        <StarDisplay stars={starsEarned} max={3} size="sm" />
      </div>

      {/* Board */}
      <div className="flex-1 flex items-center justify-center px-4">
        <ChessBoard
          fen={fen}
          onMove={handleMove}
          interactive={!solved}
          wrongMove={wrongFlash}
          showCoords
        />
      </div>

      {/* Mascot */}
      <div className="px-4 py-2">
        <Mascot says={mascotSays} mood={mascotMood} size="sm" />
      </div>

      {/* Buttons */}
      <div className="px-4 pb-6 flex gap-2">
        <Button variant="ghost" size="md" onClick={handleHint} icon="💡" disabled={solved}>
          Hint
        </Button>
        <Button variant="ghost" size="md" onClick={handleReset} icon="↺">
          Reset
        </Button>
        {solved && (
          <Button variant="secondary" size="md" onClick={onClose} className="flex-1">
            🎉 Done!
          </Button>
        )}
      </div>

      {/* Solved celebration overlay */}
      <AnimatePresence>
        {solved && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="absolute inset-0 flex items-center justify-center bg-black/60 z-50"
          >
            <motion.div
              initial={{ scale: 0.5 }}
              animate={{ scale: 1 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="bg-chess-green-dark rounded-3xl p-8 text-center mx-6 border border-chess-green-light/30 shadow-2xl"
            >
              <div className="text-6xl mb-3">🏆</div>
              <h2 className="text-white font-black text-2xl mb-1">Puzzle Solved!</h2>
              <p className="text-white/60 text-sm mb-4">{puzzle.title}</p>
              <div className="flex justify-center mb-5">
                <StarDisplay stars={starsEarned} max={3} size="xl" animate />
              </div>
              {hints > 0 && (
                <p className="text-white/40 text-xs mb-4">Try without hints for 3 stars!</p>
              )}
              <Button variant="secondary" size="lg" onClick={onClose} fullWidth>
                Back to Puzzles
              </Button>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}

export default function Puzzles() {
  const { solvePuzzle, getPuzzleStars, state } = useApp()
  const [activePuzzle, setActivePuzzle] = useState(null)

  const solvedCount = Object.keys(state.puzzlesSolved).length

  return (
    <div className="min-h-screen">
      {/* Header */}
      <div className="px-4 pt-6 pb-3 text-center">
        <h1 className="text-3xl font-black text-white">🧩 Puzzles</h1>
        <p className="text-white/60 text-sm mt-1">
          {solvedCount}/{PUZZLES.length} solved
        </p>
      </div>

      {activePuzzle ? (
        <PuzzleSolver
          puzzle={activePuzzle}
          onClose={() => setActivePuzzle(null)}
          onSolved={(id, stars) => solvePuzzle(id, stars)}
        />
      ) : (
        <PuzzleList
          puzzles={PUZZLES}
          onSelect={setActivePuzzle}
          getPuzzleStars={getPuzzleStars}
        />
      )}
    </div>
  )
}
