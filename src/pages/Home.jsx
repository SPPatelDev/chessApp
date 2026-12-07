import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApp } from '../contexts/AppContext'
import ProgressBar from '../components/UI/ProgressBar'
import { LESSONS } from '../data/lessons'
import { PUZZLES } from '../data/puzzles'

const FLOATING_PIECES = ['♔','♕','♖','♗','♘','♙','♚','♛','♜','♝','♞','♟']

const menuItems = [
  {
    path: '/learn',
    label: 'Learn Chess',
    emoji: '📚',
    desc: '10 fun lessons',
    gradient: 'from-blue-500 to-cyan-400',
  },
  {
    path: '/puzzles',
    label: 'Puzzles',
    emoji: '🧩',
    desc: '20 fun challenges',
    gradient: 'from-purple-500 to-pink-400',
  },
  {
    path: '/play',
    label: 'Play vs AI',
    emoji: '♟',
    desc: 'Easy, Medium, Hard',
    gradient: 'from-green-600 to-emerald-400',
  },
]

export default function Home() {
  const navigate = useNavigate()
  const { state } = useApp()

  const lessonsCompleted = Object.keys(state.lessonsCompleted).length
  const puzzlesSolved = Object.keys(state.puzzlesSolved).length

  // Determine level title
  const getLevelTitle = () => {
    if (lessonsCompleted === 0) return 'Beginner'
    if (lessonsCompleted < 3) return 'Pawn'
    if (lessonsCompleted < 5) return 'Knight'
    if (lessonsCompleted < 7) return 'Bishop'
    if (lessonsCompleted < 9) return 'Rook'
    if (lessonsCompleted < 10) return 'Queen'
    return 'Chess Master'
  }

  return (
    <div className="min-h-screen pb-20 overflow-hidden relative">
      {/* Floating background pieces */}
      <div className="absolute inset-0 pointer-events-none overflow-hidden">
        {FLOATING_PIECES.map((piece, i) => (
          <motion.span
            key={i}
            className="absolute text-4xl opacity-5 select-none"
            style={{
              left: `${(i * 17 + 5) % 95}%`,
              top: `${(i * 23 + 10) % 80}%`,
            }}
            animate={{
              y: [0, -20, 0],
              rotate: [0, i % 2 === 0 ? 10 : -10, 0],
            }}
            transition={{
              duration: 3 + (i % 3),
              repeat: Infinity,
              delay: i * 0.3,
              ease: 'easeInOut',
            }}
          >
            {piece}
          </motion.span>
        ))}
      </div>

      {/* Header */}
      <div className="relative pt-8 pb-4 px-5 text-center">
        <motion.div
          initial={{ y: -30, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          transition={{ duration: 0.6 }}
        >
          <motion.div
            className="text-7xl mb-2"
            animate={{ rotate: [0, -5, 5, 0] }}
            transition={{ duration: 2, repeat: Infinity, repeatDelay: 3 }}
          >
            ♞
          </motion.div>
          <h1 className="text-3xl font-black text-white tracking-tight">
            Chess Academy
          </h1>
          <p className="text-chess-green-light font-semibold text-sm mt-1">
            Learn • Play • Win
          </p>
        </motion.div>

        {/* Player card */}
        <motion.div
          initial={{ scale: 0.9, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ delay: 0.2, duration: 0.5 }}
          className="mt-4 glass-card p-4 text-left"
        >
          <div className="flex items-center justify-between mb-3">
            <div>
              <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">Player</p>
              <p className="text-white text-xl font-black">{state.childName}</p>
            </div>
            <div className="text-right">
              <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">Rank</p>
              <p className="text-chess-gold font-black text-lg">{getLevelTitle()}</p>
            </div>
          </div>
          <div className="flex items-center gap-2 mb-1">
            <span className="text-yellow-400 text-lg">⭐</span>
            <span className="text-white font-bold">{state.totalStars} stars collected</span>
          </div>
          <ProgressBar
            value={lessonsCompleted}
            max={LESSONS.length}
            label="Lessons completed"
            color="#52b788"
          />
        </motion.div>
      </div>

      {/* Main menu */}
      <div className="px-5 space-y-3">
        {menuItems.map((item, i) => (
          <motion.button
            key={item.path}
            initial={{ x: -40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            transition={{ delay: 0.3 + i * 0.1, duration: 0.4 }}
            whileTap={{ scale: 0.97 }}
            whileHover={{ scale: 1.02 }}
            onClick={() => navigate(item.path)}
            className={`w-full bg-gradient-to-r ${item.gradient} rounded-2xl p-4 flex items-center gap-4 shadow-lg`}
          >
            <span className="text-4xl">{item.emoji}</span>
            <div className="text-left">
              <p className="text-white font-black text-xl leading-tight">{item.label}</p>
              <p className="text-white/75 text-sm font-semibold">{item.desc}</p>
            </div>
            <span className="ml-auto text-white/60 text-2xl">›</span>
          </motion.button>
        ))}
      </div>

      {/* Quick stats */}
      <motion.div
        initial={{ y: 20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ delay: 0.7 }}
        className="px-5 mt-5 grid grid-cols-3 gap-3"
      >
        {[
          { label: 'Lessons', value: `${lessonsCompleted}/${LESSONS.length}`, emoji: '📚' },
          { label: 'Puzzles', value: `${puzzlesSolved}/${PUZZLES.length}`, emoji: '🧩' },
          { label: 'Games', value: state.gamesPlayed, emoji: '♟' },
        ].map(stat => (
          <div key={stat.label} className="glass-card p-3 text-center">
            <div className="text-2xl">{stat.emoji}</div>
            <div className="text-white font-black text-lg">{stat.value}</div>
            <div className="text-white/50 text-xs font-semibold">{stat.label}</div>
          </div>
        ))}
      </motion.div>
    </div>
  )
}
