import React, { useState, useEffect, useCallback } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import ReactConfetti from 'react-confetti'
import { Chess } from 'chess.js'
import { useApp } from '../contexts/AppContext'
import { LESSONS } from '../data/lessons'
import ChessBoard from '../components/Board/ChessBoard'
import Mascot from '../components/UI/Mascot'
import Button from '../components/UI/Button'
import StarDisplay from '../components/UI/StarDisplay'

function QuizStep({ step, onAnswer }) {
  const [selected, setSelected] = useState(null)
  const [submitted, setSubmitted] = useState(false)

  const handleSelect = (opt) => {
    if (submitted) return
    setSelected(opt)
  }

  const handleSubmit = () => {
    if (!selected) return
    setSubmitted(true)
    setTimeout(() => onAnswer(selected === step.answer), 1200)
  }

  return (
    <div className="space-y-3">
      <p className="text-white font-bold text-lg text-center px-2">{step.question}</p>
      <div className="grid grid-cols-2 gap-2">
        {step.options.map(opt => {
          let style = 'bg-white/10 border border-white/20 text-white'
          if (submitted) {
            if (opt === step.answer) style = 'bg-green-500 border-green-400 text-white'
            else if (opt === selected) style = 'bg-red-500 border-red-400 text-white'
            else style = 'bg-white/5 border border-white/10 text-white/40'
          } else if (selected === opt) {
            style = 'bg-chess-gold border-yellow-400 text-gray-900'
          }
          return (
            <motion.button
              key={opt}
              whileTap={submitted ? {} : { scale: 0.96 }}
              onClick={() => handleSelect(opt)}
              className={`${style} rounded-xl px-3 py-3 text-sm font-bold text-left transition-all`}
            >
              {opt}
            </motion.button>
          )
        })}
      </div>
      {!submitted && (
        <Button
          onClick={handleSubmit}
          disabled={!selected}
          fullWidth
          size="lg"
          variant="secondary"
        >
          Check Answer ✓
        </Button>
      )}
    </div>
  )
}

export default function LessonModule() {
  const { lessonId } = useParams()
  const navigate = useNavigate()
  const { completeLesson, getLessonStars } = useApp()

  const lesson = LESSONS.find(l => l.id === parseInt(lessonId))
  const [stepIdx, setStepIdx] = useState(0)
  const [hintUsed, setHintUsed] = useState(false)
  const [wrongFlash, setWrongFlash] = useState(null)
  const [showSuccess, setShowSuccess] = useState(false)
  const [showComplete, setShowComplete] = useState(false)
  const [stepsCorrect, setStepsCorrect] = useState(0)
  const [currentFen, setCurrentFen] = useState(null)
  const [mascotMood, setMascotMood] = useState('happy')
  const [mascotSays, setMascotSays] = useState(null)

  if (!lesson) {
    navigate('/learn')
    return null
  }

  const step = lesson.steps[stepIdx]
  const totalSteps = lesson.steps.length
  const isLastStep = stepIdx === totalSteps - 1

  useEffect(() => {
    setCurrentFen(null)
    setShowSuccess(false)
    setWrongFlash(null)
    setMascotSays(step.mascotSays || null)
    setMascotMood('happy')
  }, [stepIdx])

  const advance = useCallback(() => {
    if (isLastStep) {
      // Award stars: 3 if no hints, 2 if 1 hint, 1 if all steps done
      const stars = hintUsed ? 2 : 3
      completeLesson(lesson.id, stars)
      setShowComplete(true)
    } else {
      setStepIdx(s => s + 1)
    }
  }, [isLastStep, hintUsed, lesson.id, completeLesson])

  const handleMove = useCallback((move, newFen) => {
    if (step.type !== 'move') return

    const isCorrectTarget = move.to === step.targetSquare
    if (isCorrectTarget) {
      setCurrentFen(newFen)
      setShowSuccess(true)
      setMascotMood('excited')
      setMascotSays('Amazing! Great move!')
      setTimeout(() => advance(), 1500)
    } else {
      // Wrong move — flash square and reset
      setWrongFlash(move.to)
      setMascotMood('sad')
      setMascotSays('Oops! Try again — move to ' + step.targetSquare + '!')
      setTimeout(() => {
        setWrongFlash(null)
        setCurrentFen(null) // reset position
        setMascotSays(step.mascotSays || null)
        setMascotMood('happy')
      }, 900)
    }
  }, [step, advance])

  const handleQuizAnswer = (correct) => {
    if (correct) {
      setStepsCorrect(s => s + 1)
      setMascotMood('excited')
      setMascotSays('Correct! You are so smart!')
      advance()
    } else {
      setMascotMood('sad')
      setMascotSays('Not quite — the answer is: ' + step.answer)
    }
  }

  const handleHint = () => {
    setHintUsed(true)
    setMascotSays(step.hint || 'Try moving the highlighted piece!')
    setMascotMood('thinking')
  }

  // Build extraHighlights for board
  const extraHighlights = {}
  if (step.highlights) {
    step.highlights.forEach(sq => {
      extraHighlights[sq] = step.highlightType || 'hint'
    })
  }
  if (step.type === 'move' && step.targetSquare) {
    extraHighlights[step.targetSquare] = 'hint'
  }

  const fen = currentFen || (step.fen === 'start'
    ? 'rnbqkbnr/pppppppp/8/8/8/8/PPPPPPPP/RNBQKBNR w KQkq - 0 1'
    : step.fen)

  const prevStars = getLessonStars(lesson.id)
  const earnedStars = hintUsed ? 2 : 3

  return (
    <div className="min-h-screen pb-24 flex flex-col">
      {/* Header */}
      <div className="px-4 pt-4 pb-2 flex items-center gap-3">
        <button
          onClick={() => navigate('/learn')}
          className="text-white/60 hover:text-white text-2xl w-9 h-9 flex items-center justify-center rounded-full hover:bg-white/10 transition"
        >
          ‹
        </button>
        <div className="flex-1">
          <p className="text-white/60 text-xs font-bold uppercase tracking-wider">
            Lesson {lesson.id} of {LESSONS.length}
          </p>
          <p className="text-white font-black text-lg leading-tight">
            {lesson.emoji} {lesson.title}
          </p>
        </div>
      </div>

      {/* Progress dots */}
      <div className="px-4 pb-3 flex gap-1.5">
        {lesson.steps.map((_, i) => (
          <motion.div
            key={i}
            className="h-1.5 rounded-full flex-1"
            animate={{
              backgroundColor: i < stepIdx ? '#52b788' : i === stepIdx ? '#ffd700' : 'rgba(255,255,255,0.15)'
            }}
          />
        ))}
      </div>

      <div className="flex-1 px-4 space-y-4">
        <AnimatePresence mode="wait">
          <motion.div
            key={stepIdx}
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -30 }}
            transition={{ duration: 0.3 }}
            className="space-y-4"
          >
            {/* Step title */}
            <h2 className="text-white font-black text-xl text-center">{step.title}</h2>

            {/* Info text */}
            {step.text && (
              <div className="glass-card px-4 py-3">
                <p className="text-white/90 text-base leading-relaxed text-center">{step.text}</p>
              </div>
            )}

            {/* Chess board */}
            {step.type !== 'quiz' && fen && (
              <div className="flex justify-center">
                <ChessBoard
                  fen={fen}
                  onMove={handleMove}
                  interactive={step.type === 'move' && !showSuccess}
                  allowedFrom={step.type === 'move' ? step.pieceToMove : null}
                  extraHighlights={extraHighlights}
                  wrongMove={wrongFlash}
                  showCoords={true}
                />
              </div>
            )}

            {/* Success overlay on board */}
            <AnimatePresence>
              {showSuccess && (
                <motion.div
                  initial={{ scale: 0, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  exit={{ scale: 0, opacity: 0 }}
                  className="flex justify-center"
                >
                  <div className="bg-green-500 text-white px-6 py-3 rounded-2xl font-black text-xl shadow-lg">
                    ✓ Perfect Move!
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Quiz */}
            {step.type === 'quiz' && (
              <QuizStep step={step} onAnswer={handleQuizAnswer} />
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      {/* Mascot */}
      <div className="px-4 pb-3 mt-3">
        <Mascot says={mascotSays} mood={mascotMood} size="sm" />
      </div>

      {/* Bottom buttons */}
      <div className="px-4 pb-2 flex gap-2">
        {step.type === 'move' && !showSuccess && (
          <Button variant="ghost" size="md" onClick={handleHint} icon="💡">
            Hint
          </Button>
        )}
        {step.type !== 'move' && step.type !== 'quiz' && (
          <Button variant="secondary" size="lg" fullWidth onClick={advance}>
            {isLastStep ? '🎉 Complete Lesson!' : 'Next →'}
          </Button>
        )}
      </div>

      {/* Lesson Complete Modal */}
      <AnimatePresence>
        {showComplete && (
          <>
            <ReactConfetti
              width={window.innerWidth}
              height={window.innerHeight}
              numberOfPieces={200}
              recycle={false}
              colors={['#ffd700', '#52b788', '#4cc9f0', '#a855f7', '#f4a261']}
            />
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="fixed inset-0 bg-black/70 z-50 flex items-center justify-center px-6"
            >
              <motion.div
                initial={{ scale: 0.5, opacity: 0 }}
                animate={{ scale: 1, opacity: 1 }}
                transition={{ type: 'spring', stiffness: 300, damping: 20 }}
                className="bg-chess-green-dark rounded-3xl p-8 text-center shadow-2xl border border-chess-green-light/30 max-w-sm w-full"
              >
                <motion.div
                  className="text-7xl mb-3"
                  animate={{ rotate: [0, -10, 10, 0], scale: [1, 1.1, 1] }}
                  transition={{ duration: 0.6, repeat: 3 }}
                >
                  🏆
                </motion.div>
                <h2 className="text-white font-black text-2xl mb-1">Lesson Complete!</h2>
                <p className="text-white/70 text-sm mb-4">{lesson.emoji} {lesson.title}</p>
                <div className="flex justify-center mb-6">
                  <StarDisplay stars={earnedStars} max={3} size="xl" animate />
                </div>
                {hintUsed && (
                  <p className="text-white/50 text-xs mb-4">
                    Replay without hints to earn 3 stars!
                  </p>
                )}
                <div className="flex gap-3">
                  <Button
                    variant="ghost"
                    size="md"
                    onClick={() => { setShowComplete(false); setStepIdx(0); setHintUsed(false) }}
                    className="flex-1"
                  >
                    Replay
                  </Button>
                  <Button
                    variant="secondary"
                    size="md"
                    onClick={() => navigate('/learn')}
                    className="flex-1"
                  >
                    Done!
                  </Button>
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </div>
  )
}
