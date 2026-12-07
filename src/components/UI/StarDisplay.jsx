import React from 'react'
import { motion } from 'framer-motion'

export default function StarDisplay({ stars = 0, max = 3, size = 'md', animate = false }) {
  const sizes = { sm: 'text-lg', md: 'text-2xl', lg: 'text-4xl', xl: 'text-5xl' }

  return (
    <div className="flex gap-1 items-center">
      {Array.from({ length: max }).map((_, i) => (
        <motion.span
          key={i}
          className={sizes[size]}
          initial={animate ? { scale: 0, rotate: -180 } : false}
          animate={animate ? { scale: 1, rotate: 0 } : false}
          transition={animate ? { delay: i * 0.15, type: 'spring', stiffness: 300 } : {}}
          style={{ filter: i < stars ? 'none' : 'grayscale(1) opacity(0.3)' }}
        >
          ⭐
        </motion.span>
      ))}
    </div>
  )
}
