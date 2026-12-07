import React, { createContext, useContext, useReducer, useEffect } from 'react'

const INITIAL_STATE = {
  // Progress tracking
  lessonsCompleted: {},   // { lessonId: starsEarned }
  puzzlesSolved: {},      // { puzzleId: starsEarned }
  gamesPlayed: 0,
  gamesWon: 0,
  gamesDrawn: 0,
  totalStars: 0,

  // Settings (parent-controlled)
  settings: {
    maxDifficulty: 'hard',   // 'easy' | 'medium' | 'hard'
    hintsEnabled: true,
    soundEnabled: true,
    showCoordinates: true,
    parentPin: '1234',
  },

  // UI state
  childName: 'Superstar',
}

function appReducer(state, action) {
  switch (action.type) {
    case 'COMPLETE_LESSON': {
      const { lessonId, stars } = action.payload
      const prev = state.lessonsCompleted[lessonId] || 0
      const newStars = Math.max(prev, stars)
      const starDiff = newStars - prev
      return {
        ...state,
        lessonsCompleted: { ...state.lessonsCompleted, [lessonId]: newStars },
        totalStars: state.totalStars + starDiff,
      }
    }
    case 'SOLVE_PUZZLE': {
      const { puzzleId, stars } = action.payload
      const prev = state.puzzlesSolved[puzzleId] || 0
      const newStars = Math.max(prev, stars)
      const starDiff = newStars - prev
      return {
        ...state,
        puzzlesSolved: { ...state.puzzlesSolved, [puzzleId]: newStars },
        totalStars: state.totalStars + starDiff,
      }
    }
    case 'RECORD_GAME': {
      const { result } = action.payload // 'win' | 'loss' | 'draw'
      return {
        ...state,
        gamesPlayed: state.gamesPlayed + 1,
        gamesWon: result === 'win' ? state.gamesWon + 1 : state.gamesWon,
        gamesDrawn: result === 'draw' ? state.gamesDrawn + 1 : state.gamesDrawn,
      }
    }
    case 'UPDATE_SETTINGS': {
      return {
        ...state,
        settings: { ...state.settings, ...action.payload },
      }
    }
    case 'SET_CHILD_NAME': {
      return { ...state, childName: action.payload }
    }
    case 'RESET_PROGRESS': {
      return {
        ...state,
        lessonsCompleted: {},
        puzzlesSolved: {},
        gamesPlayed: 0,
        gamesWon: 0,
        gamesDrawn: 0,
        totalStars: 0,
      }
    }
    case 'LOAD_STATE': {
      return { ...state, ...action.payload }
    }
    default:
      return state
  }
}

const AppContext = createContext(null)

export function AppProvider({ children }) {
  const [state, dispatch] = useReducer(appReducer, INITIAL_STATE)

  // Load from localStorage on mount
  useEffect(() => {
    try {
      const saved = localStorage.getItem('chess-academy-state')
      if (saved) {
        const parsed = JSON.parse(saved)
        dispatch({ type: 'LOAD_STATE', payload: parsed })
      }
    } catch (e) {
      // ignore
    }
  }, [])

  // Save to localStorage on change
  useEffect(() => {
    localStorage.setItem('chess-academy-state', JSON.stringify(state))
  }, [state])

  const value = {
    state,
    dispatch,
    // Helpers
    completeLesson: (lessonId, stars) =>
      dispatch({ type: 'COMPLETE_LESSON', payload: { lessonId, stars } }),
    solvePuzzle: (puzzleId, stars) =>
      dispatch({ type: 'SOLVE_PUZZLE', payload: { puzzleId, stars } }),
    recordGame: (result) =>
      dispatch({ type: 'RECORD_GAME', payload: { result } }),
    updateSettings: (settings) =>
      dispatch({ type: 'UPDATE_SETTINGS', payload: settings }),
    setChildName: (name) =>
      dispatch({ type: 'SET_CHILD_NAME', payload: name }),
    resetProgress: () => dispatch({ type: 'RESET_PROGRESS' }),
    // Computed
    getTotalLessons: () => Object.keys(state.lessonsCompleted).length,
    getTotalPuzzles: () => Object.keys(state.puzzlesSolved).length,
    getLessonStars: (id) => state.lessonsCompleted[id] || 0,
    getPuzzleStars: (id) => state.puzzlesSolved[id] || 0,
  }

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>
}

export function useApp() {
  const ctx = useContext(AppContext)
  if (!ctx) throw new Error('useApp must be used within AppProvider')
  return ctx
}
