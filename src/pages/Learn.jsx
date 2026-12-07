import React from 'react'
import { useNavigate } from 'react-router-dom'
import { motion } from 'framer-motion'
import { useApp } from '../contexts/AppContext'
import StarDisplay from '../components/UI/StarDisplay'
import { LESSONS } from '../data/lessons'

export default function Learn() {
  const navigate = useNavigate()
  const { getLessonStars, state } = useApp()

  const completedCount = Object.keys(state.lessonsCompleted).length

  return (
    <div className="min-h-screen pb-24 px-4 pt-6">
      {/* Header */}
      <motion.div
        initial={{ y: -20, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        className="mb-5 text-center"
      >
        <h1 className="text-3xl font-black text-white">📚 Learn Chess</h1>
        <p className="text-white/60 text-sm mt-1">
          {completedCount}/{LESSONS.length} lessons completed
        </p>
        {/* Overall progress bar */}
        <div className="mt-3 h-2 bg-white/10 rounded-full overflow-hidden">
          <motion.div
            className="h-full rounded-full bg-chess-green-light"
            initial={{ width: 0 }}
            animate={{ width: `${(completedCount / LESSONS.length) * 100}%` }}
            transition={{ duration: 0.8, ease: 'easeOut' }}
          />
        </div>
      </motion.div>

      {/* Lesson cards */}
      <div className="space-y-3">
        {LESSONS.map((lesson, idx) => {
          const stars = getLessonStars(lesson.id)
          const isCompleted = stars > 0
          const prevCompleted = idx === 0 || getLessonStars(LESSONS[idx - 1].id) > 0
          const isLocked = !prevCompleted && idx > 0

          return (
            <motion.button
              key={lesson.id}
              initial={{ x: -30, opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              transition={{ delay: idx * 0.06 }}
              whileTap={isLocked ? {} : { scale: 0.97 }}
              onClick={() => !isLocked && navigate(`/learn/${lesson.id}`)}
              className={`w-full rounded-2xl p-4 flex items-center gap-4 text-left transition-all ${
                isLocked
                  ? 'opacity-50 cursor-not-allowed bg-white/5 border border-white/10'
                  : 'cursor-pointer shadow-lg'
              }`}
              style={
                !isLocked
                  ? { background: `linear-gradient(135deg, ${lesson.color}22, ${lesson.color}11)`, border: `1.5px solid ${lesson.color}44` }
                  : {}
              }
            >
              {/* Icon */}
              <div
                className="w-14 h-14 rounded-xl flex items-center justify-center text-3xl shrink-0 shadow"
                style={!isLocked ? { background: lesson.color + '33' } : { background: '#ffffff11' }}
              >
                {isLocked ? '🔒' : lesson.emoji}
              </div>

              {/* Info */}
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <p className="text-white font-black text-base leading-tight">
                    {idx + 1}. {lesson.title}
                  </p>
                  {isCompleted && (
                    <span className="text-xs bg-green-500 text-white px-2 py-0.5 rounded-full font-bold shrink-0">Done</span>
                  )}
                </div>
                <p className="text-white/55 text-xs mt-0.5 truncate">{lesson.description}</p>
                <div className="mt-1">
                  <StarDisplay stars={stars} max={3} size="sm" />
                </div>
              </div>

              {/* Arrow */}
              {!isLocked && (
                <span className="text-white/40 text-xl shrink-0">›</span>
              )}
            </motion.button>
          )
        })}
      </div>
    </div>
  )
}
