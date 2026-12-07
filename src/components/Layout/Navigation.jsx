import React from 'react'
import { NavLink, useLocation } from 'react-router-dom'
import { motion } from 'framer-motion'

const tabs = [
  { path: '/',        label: 'Home',    emoji: '🏠' },
  { path: '/learn',   label: 'Learn',   emoji: '📚' },
  { path: '/puzzles', label: 'Puzzles', emoji: '🧩' },
  { path: '/play',    label: 'Play',    emoji: '♟'  },
  { path: '/parent',  label: 'Parent',  emoji: '👨‍👩‍👧' },
]

export default function Navigation() {
  const location = useLocation()

  return (
    <nav className="fixed bottom-0 left-0 right-0 z-50 pb-safe">
      <div
        className="flex items-stretch"
        style={{
          background: 'rgba(13, 31, 18, 0.97)',
          borderTop: '1px solid rgba(255,255,255,0.1)',
          backdropFilter: 'blur(12px)',
        }}
      >
        {tabs.map(tab => {
          const isActive = tab.path === '/'
            ? location.pathname === '/'
            : location.pathname.startsWith(tab.path)

          return (
            <NavLink
              key={tab.path}
              to={tab.path}
              className="flex-1 flex flex-col items-center justify-center py-2 relative"
              style={{ minHeight: 60 }}
            >
              {isActive && (
                <motion.div
                  layoutId="nav-indicator"
                  className="absolute top-0 left-2 right-2 h-0.5 rounded-full"
                  style={{ background: '#52b788' }}
                  transition={{ type: 'spring', stiffness: 400, damping: 30 }}
                />
              )}
              <motion.span
                className="text-2xl"
                animate={{ scale: isActive ? 1.2 : 1, y: isActive ? -1 : 0 }}
                transition={{ type: 'spring', stiffness: 300 }}
              >
                {tab.emoji}
              </motion.span>
              <span
                className="text-xs font-bold mt-0.5"
                style={{ color: isActive ? '#52b788' : 'rgba(255,255,255,0.45)' }}
              >
                {tab.label}
              </span>
            </NavLink>
          )
        })}
      </div>
    </nav>
  )
}
