import React from 'react'
import { motion } from 'framer-motion'

const variants = {
  primary: 'bg-chess-green hover:bg-chess-green-light text-white shadow-lg',
  secondary: 'bg-chess-gold hover:bg-yellow-400 text-gray-900 shadow-lg',
  danger: 'bg-red-500 hover:bg-red-600 text-white shadow-lg',
  ghost: 'bg-white/10 hover:bg-white/20 text-white border border-white/20',
  outline: 'bg-transparent border-2 border-chess-green text-chess-green hover:bg-chess-green hover:text-white',
}

const sizes = {
  sm: 'px-3 py-1.5 text-sm rounded-lg',
  md: 'px-5 py-2.5 text-base rounded-xl',
  lg: 'px-7 py-3.5 text-lg rounded-2xl',
  xl: 'px-8 py-4 text-xl rounded-2xl',
}

export default function Button({
  children,
  variant = 'primary',
  size = 'md',
  onClick,
  disabled = false,
  className = '',
  icon = null,
  fullWidth = false,
}) {
  return (
    <motion.button
      whileTap={{ scale: disabled ? 1 : 0.95 }}
      whileHover={{ scale: disabled ? 1 : 1.03 }}
      onClick={disabled ? undefined : onClick}
      disabled={disabled}
      className={`
        font-bold transition-all duration-150 flex items-center justify-center gap-2
        ${variants[variant]} ${sizes[size]}
        ${fullWidth ? 'w-full' : ''}
        ${disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}
        ${className}
      `}
    >
      {icon && <span>{icon}</span>}
      {children}
    </motion.button>
  )
}
