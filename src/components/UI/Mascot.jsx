import React from 'react'
import { motion, AnimatePresence } from 'framer-motion'

export default function Mascot({ says = null, size = 'md', mood = 'happy' }) {
  const moodEmoji = {
    happy: '😊',
    excited: '🎉',
    thinking: '🤔',
    sad: '😅',
    surprised: '😮',
  }

  const sizes = {
    sm: { knight: 'text-4xl', bubble: 'text-xs max-w-[160px]' },
    md: { knight: 'text-5xl', bubble: 'text-sm max-w-[200px]' },
    lg: { knight: 'text-6xl', bubble: 'text-base max-w-[240px]' },
  }
  const s = sizes[size]

  return (
    <div className="flex items-end gap-3">
      {/* Chessy the Knight */}
      <motion.div
        animate={{ y: [0, -6, 0] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
        className="flex flex-col items-center"
      >
        <span className={s.knight} style={{ filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.3))' }}>♞</span>
        <span className="text-xs text-white/60 font-bold mt-0.5">Chessy</span>
      </motion.div>

      {/* Speech bubble */}
      <AnimatePresence mode="wait">
        {says && (
          <motion.div
            key={says}
            initial={{ opacity: 0, x: -10, scale: 0.9 }}
            animate={{ opacity: 1, x: 0, scale: 1 }}
            exit={{ opacity: 0, scale: 0.9 }}
            transition={{ duration: 0.25 }}
            className={`relative bg-white rounded-2xl rounded-bl-sm px-3 py-2 shadow-lg ${s.bubble}`}
          >
            {/* Tail */}
            <div className="absolute -left-2 bottom-3 w-0 h-0"
              style={{ borderTop: '8px solid transparent', borderRight: '8px solid white', borderBottom: '8px solid transparent' }}
            />
            <p className="text-gray-800 font-semibold leading-snug">
              {moodEmoji[mood]} {says}
            </p>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  )
}
