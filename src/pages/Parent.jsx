import React, { useState } from 'react'
import { motion } from 'framer-motion'
import { useApp } from '../contexts/AppContext'
import { LESSONS } from '../data/lessons'
import { PUZZLES } from '../data/puzzles'
import StarDisplay from '../components/UI/StarDisplay'
import ProgressBar from '../components/UI/ProgressBar'
import Button from '../components/UI/Button'
import { BadgeGrid } from '../components/UI/Badge'

function getEarnedBadges(state) {
  const earned = []
  const lc = Object.keys(state.lessonsCompleted).length
  const pc = Object.keys(state.puzzlesSolved).length
  if (lc >= 1) earned.push('first_lesson')
  if (lc >= 5) earned.push('5_lessons')
  if (lc >= 7) earned.push('all_pieces')
  if (lc >= 10) { earned.push('all_lessons'); earned.push('strategist') }
  if (pc >= 1) earned.push('first_puzzle')
  if (pc >= 10) earned.push('10_puzzles')
  if (state.gamesWon >= 1) earned.push('first_win')
  return earned
}

function PinGate({ correctPin, onUnlock }) {
  const [pin, setPin] = useState('')
  const [error, setError] = useState(false)
  const handleDigit = (d) => {
    if (pin.length >= 4) return
    const np = pin + d; setPin(np); setError(false)
    if (np.length === 4) {
      if (np === correctPin) setTimeout(() => onUnlock(), 200)
      else setTimeout(() => { setError(true); setPin('') }, 400)
    }
  }
  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-8 pb-24">
      <motion.div initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} className="w-full max-w-sm">
        <div className="text-center mb-8">
          <div className="text-6xl mb-3">&#128106;</div>
          <h1 className="text-white font-black text-2xl">Parent Area</h1>
          <p className="text-white/50 text-sm mt-1">Enter your 4-digit PIN</p>
          <p className="text-white/30 text-xs mt-1">(Default PIN: 1234)</p>
        </div>
        <div className="flex justify-center gap-4 mb-8">
          {[0,1,2,3].map(i => (
            <motion.div key={i} animate={{ scale: pin.length > i ? 1.2 : 1 }}
              className={'w-4 h-4 rounded-full border-2 ' + (error ? 'border-red-400 bg-red-400' : pin.length > i ? 'border-yellow-400 bg-yellow-400' : 'border-white/30')} />
          ))}
        </div>
        <div className="grid grid-cols-3 gap-3">
          {[1,2,3,4,5,6,7,8,9,'',0,'del'].map((key, i) => (
            <motion.button key={i} whileTap={{ scale: 0.9 }}
              onClick={() => { if (typeof key === 'number') handleDigit(String(key)); else if (key === 'del') setPin(p => p.slice(0,-1)) }}
              className={'h-14 rounded-2xl font-black text-xl ' + (key === '' ? 'pointer-events-none opacity-0' : 'bg-white/10 text-white hover:bg-white/20')}>
              {key === 'del' ? 'del' : key}
            </motion.button>
          ))}
        </div>
        {error && <p className="text-red-400 text-sm text-center mt-4 font-bold">Wrong PIN — try again</p>}
      </motion.div>
    </div>
  )
}

function StatCard({ emoji, label, value, color }) {
  return (
    <div className="glass-card p-4 text-center">
      <div className="text-3xl mb-1">{emoji}</div>
      <div className="text-white font-black text-2xl" style={{ color }}>{value}</div>
      <div className="text-white/50 text-xs font-semibold mt-0.5">{label}</div>
    </div>
  )
}

export default function Parent() {
  const { state, updateSettings, setChildName, resetProgress } = useApp()
  const [unlocked, setUnlocked] = useState(false)
  const [tab, setTab] = useState('progress')
  const [editName, setEditName] = useState(false)
  const [newName, setNewName] = useState(state.childName)
  const [newPin, setNewPin] = useState('')
  const [confirmPin, setConfirmPin] = useState('')
  const [pinMsg, setPinMsg] = useState('')
  const [showReset, setShowReset] = useState(false)

  if (!unlocked) return <PinGate correctPin={state.settings.parentPin} onUnlock={() => setUnlocked(true)} />

  const ld = Object.keys(state.lessonsCompleted).length
  const pd = Object.keys(state.puzzlesSolved).length
  const wr = state.gamesPlayed > 0 ? Math.round((state.gamesWon / state.gamesPlayed) * 100) : 0
  const badges = getEarnedBadges(state)

  const doPin = () => {
    if (!/^\d{4}$/.test(newPin)) { setPinMsg('Must be 4 digits'); return }
    if (newPin !== confirmPin) { setPinMsg('PINs do not match'); return }
    updateSettings({ parentPin: newPin }); setNewPin(''); setConfirmPin('')
    setPinMsg('PIN updated!'); setTimeout(() => setPinMsg(''), 2500)
  }

  return (
    <div className="min-h-screen pb-24">
      <div className="px-4 pt-6 pb-3">
        <div className="flex items-center justify-between mb-3">
          <h1 className="text-white font-black text-2xl">Parent Area</h1>
          <button onClick={() => setUnlocked(false)} className="text-white/40 text-xs bg-white/10 px-3 py-1.5 rounded-full">Lock</button>
        </div>
        <div className="glass-card p-3 flex items-center justify-between">
          <div>
            <p className="text-white/50 text-xs">Child name</p>
            {editName ? (
              <div className="flex gap-2 mt-1">
                <input className="bg-white/10 text-white rounded-lg px-2 py-1 text-sm font-bold w-28 outline-none border border-green-400/50"
                  value={newName} onChange={e => setNewName(e.target.value)} maxLength={20} autoFocus />
                <button onClick={() => { setChildName(newName); setEditName(false) }} className="text-green-400 font-bold text-sm">Save</button>
              </div>
            ) : <p className="text-white font-black text-lg">{state.childName}</p>}
          </div>
          {!editName && <button onClick={() => setEditName(true)} className="text-white/40 text-sm bg-white/10 px-3 py-1.5 rounded-full">Edit</button>}
        </div>
      </div>

      <div className="flex gap-1 px-4 pb-3">
        {['progress','settings','badges'].map(t => (
          <button key={t} onClick={() => setTab(t)}
            className={'flex-1 py-2 rounded-xl text-xs font-bold capitalize ' + (tab === t ? 'bg-chess-green-light text-white' : 'bg-white/10 text-white/50')}>
            {t}
          </button>
        ))}
      </div>

      <div className="px-4 space-y-4">
        {tab === 'progress' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <StatCard emoji="📚" label="Lessons" value={ld + '/' + LESSONS.length} color="#4cc9f0" />
              <StatCard emoji="🧩" label="Puzzles" value={pd + '/' + PUZZLES.length} color="#a855f7" />
              <StatCard emoji="⭐" label="Stars" value={state.totalStars} color="#ffd700" />
              <StatCard emoji="🏆" label="Win Rate" value={wr + '%'} color="#52b788" />
            </div>
            <div className="glass-card p-4">
              <p className="text-white font-bold mb-3">Games Played: {state.gamesPlayed}</p>
              <div className="space-y-2">
                <ProgressBar value={state.gamesWon} max={Math.max(state.gamesPlayed, 1)} label="Wins" color="#52b788" />
                <ProgressBar value={state.gamesDrawn} max={Math.max(state.gamesPlayed, 1)} label="Draws" color="#4cc9f0" />
                <ProgressBar value={Math.max(0, state.gamesPlayed - state.gamesWon - state.gamesDrawn)} max={Math.max(state.gamesPlayed, 1)} label="Losses" color="#ef4444" />
              </div>
            </div>
            <div className="glass-card p-4">
              <p className="text-white font-bold mb-3">Lesson Scores</p>
              <div className="space-y-2">
                {LESSONS.map(lesson => (
                  <div key={lesson.id} className="flex items-center gap-2">
                    <span className="text-base w-6">{lesson.emoji}</span>
                    <span className="text-white/70 text-xs flex-1 truncate">{lesson.title}</span>
                    <StarDisplay stars={state.lessonsCompleted[lesson.id] || 0} max={3} size="sm" />
                  </div>
                ))}
              </div>
            </div>
          </motion.div>
        )}

        {tab === 'settings' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="space-y-4">
            <div className="glass-card p-4">
              <p className="text-white font-bold mb-3">Max AI Difficulty</p>
              <div className="flex gap-2">
                {['easy','medium','hard'].map(lvl => (
                  <button key={lvl} onClick={() => updateSettings({ maxDifficulty: lvl })}
                    className={'flex-1 py-2 rounded-xl text-xs font-bold capitalize ' + (state.settings.maxDifficulty === lvl ? 'bg-chess-green-light text-white' : 'bg-white/10 text-white/50')}>
                    {lvl}
                  </button>
                ))}
              </div>
              <p className="text-white/40 text-xs mt-2">Restricts which AI levels your child can access.</p>
            </div>
            <div className="glass-card p-4 space-y-4">
              {[
                { k: 'hintsEnabled',    l: 'Allow Hints',        d: 'Show hint button in games and puzzles' },
                { k: 'showCoordinates', l: 'Board Coordinates',  d: 'Show a-h and 1-8 labels on the board' },
              ].map(s => (
                <div key={s.k} className="flex items-center justify-between">
                  <div>
                    <p className="text-white font-bold text-sm">{s.l}</p>
                    <p className="text-white/40 text-xs">{s.d}</p>
                  </div>
                  <button onClick={() => updateSettings({ [s.k]: !state.settings[s.k] })}
                    className={'w-12 h-6 rounded-full relative transition-all ' + (state.settings[s.k] ? 'bg-chess-green-light' : 'bg-white/20')}>
                    <motion.div animate={{ x: state.settings[s.k] ? 24 : 2 }} className="absolute top-1 w-4 h-4 bg-white rounded-full shadow" />
                  </button>
                </div>
              ))}
            </div>
            <div className="glass-card p-4">
              <p className="text-white font-bold mb-3">Change Parent PIN</p>
              <div className="space-y-2">
                <input type="password" inputMode="numeric" maxLength={4} placeholder="New 4-digit PIN"
                  value={newPin} onChange={e => setNewPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-white/10 text-white rounded-xl px-4 py-2.5 text-sm outline-none border border-white/20 focus:border-green-400" />
                <input type="password" inputMode="numeric" maxLength={4} placeholder="Confirm new PIN"
                  value={confirmPin} onChange={e => setConfirmPin(e.target.value.replace(/\D/g, ''))}
                  className="w-full bg-white/10 text-white rounded-xl px-4 py-2.5 text-sm outline-none border border-white/20 focus:border-green-400" />
                {pinMsg && (
                  <p className={'text-xs font-semibold ' + (pinMsg.includes('updated') ? 'text-green-400' : 'text-red-400')}>{pinMsg}</p>
                )}
                <Button variant="primary" size="md" onClick={doPin} fullWidth>Update PIN</Button>
              </div>
            </div>
            <div className="glass-card p-4 border border-red-500/30">
              <p className="text-white font-bold mb-1">Reset All Progress</p>
              <p className="text-white/50 text-xs mb-3">Permanently erases lessons, puzzles, and game history.</p>
              {!showReset ? (
                <Button variant="danger" size="md" onClick={() => setShowReset(true)} fullWidth>Reset Progress</Button>
              ) : (
                <div className="flex gap-2">
                  <Button variant="ghost" size="md" onClick={() => setShowReset(false)} className="flex-1">Cancel</Button>
                  <Button variant="danger" size="md" onClick={() => { resetProgress(); setShowReset(false) }} className="flex-1">Yes, Reset</Button>
                </div>
              )}
            </div>
          </motion.div>
        )}

        {tab === 'badges' && (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="glass-card p-4">
              <p className="text-white font-bold mb-1">Badges Earned: {badges.length} / 8</p>
              <p className="text-white/50 text-xs mb-4">Complete lessons and puzzles to unlock all badges!</p>
              <BadgeGrid earnedIds={badges} />
            </div>
          </motion.div>
        )}
      </div>
    </div>
  )
}
