import React from 'react'
import { motion } from 'framer-motion'

const BADGES = [
  { id: 'first_lesson',  label: 'First Lesson!',    emoji: '📚', color: '#4cc9f0' },
  { id: 'all_pieces',    label: 'Piece Master',      emoji: '♟',  color: '#ffd700' },
  { id: 'first_puzzle',  label: 'Puzzle Solver',     emoji: '🧩', color: '#a855f7' },
  { id: 'first_win',     label: 'First Win!',        emoji: '🏆', color: '#f4a261' },
  { id: '5_lessons',     label: 'Halfway There!',    emoji: '⭐', color: '#22c55e' },
  { id: 'all_lessons',   label: 'Chess Scholar',     emoji: '🎓', color: '#ef4444' },
  { id: '10_puzzles',    label: 'Puzzle Champion',   emoji: '🎯', color: '#ec4899' },
  { id: 'strategist',    label: 'Strategist',        emoji: '🧠', color: '#8b5cf6' },
]

export function BadgeCard({ badge, earned = false }) {
  return (
    <motion.div
      whileHover={{ scale: 1.05 }}
      className={`flex flex-col items-center p-3 rounded-2xl border-2 transition-all ${
        earned
          ? 'border-yellow-400 bg-yellow-400/10'
          : 'border-white/10 bg-white/5 opacity-40 grayscale'
      }`}
    >
      <span className="text-3xl mb-1">{badge.emoji}</span>
      <span className="text-xs font-bold text-white text-center leading-tight">{badge.label}</span>
      {!earned && <span className="text-xs text-white/40 mt-0.5">Locked</span>}
    </motion.div>
  )
}

export function BadgeGrid({ earnedIds = [] }) {
  return (
    <div className="grid grid-cols-4 gap-2">
      {BADGES.map(b => (
        <BadgeCard key={b.id} badge={b} earned={earnedIds.includes(b.id)} />
      ))}
    </div>
  )
}

export { BADGES }
export default BadgeCard
