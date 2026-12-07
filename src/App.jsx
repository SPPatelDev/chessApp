import React from 'react'
import { BrowserRouter, Routes, Route } from 'react-router-dom'
import { AppProvider } from './contexts/AppContext'
import Navigation from './components/Layout/Navigation'
import Home from './pages/Home'
import Learn from './pages/Learn'
import LessonModule from './pages/LessonModule'
import Puzzles from './pages/Puzzles'
import Play from './pages/Play'
import Parent from './pages/Parent'

export default function App() {
  return (
    <AppProvider>
      <BrowserRouter>
        <div className="max-w-md mx-auto relative min-h-screen">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/learn" element={<Learn />} />
            <Route path="/learn/:lessonId" element={<LessonModule />} />
            <Route path="/puzzles" element={<Puzzles />} />
            <Route path="/play" element={<Play />} />
            <Route path="/parent" element={<Parent />} />
          </Routes>
          <Navigation />
        </div>
      </BrowserRouter>
    </AppProvider>
  )
}
