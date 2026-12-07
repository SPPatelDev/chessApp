import React from 'react'
import { motion } from 'framer-motion'

export default function ProgressBar({ value = 0, max = 100, color = '#52b788', label = null, height = 10 }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100))

  return (
    <div>
      {label && (
        <div className="flex justify-between text-xs text-white/70 mb-1">
          <span>{label}</span>
          <span>{value}/{max}</span>
        </div>
      )}
      <div
        className="rounded-full bg-white/10 overflow-hidden"
        style={{ height: `${height}px` }}
      >
        <motion.div
          className="h-full rounded-full"
          style={{ background: color }}
          initial={{ width: 0 }}
          animate={{ width: `${pct}%` }}
          transition={{ duration: 0.8, ease: 'easeOut' }}
        />
      </div>
    </div>
  )
}
