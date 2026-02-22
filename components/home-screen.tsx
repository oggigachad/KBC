"use client"

import { useEffect, useRef, useState } from "react"
import gsap from "gsap"
import { useGame } from "@/lib/game-context"
import { getPlayerProfile, getSkillLevelName, getPlayerSkillLevel, getSkillLevelColor, type PlayerProfile } from "@/lib/player-rating"
import { TrendingUp, TrendingDown, Minus, User, Trophy, Star, BarChart3 } from "lucide-react"

interface HomeScreenProps {
  questions: any[]
  onStart: () => void
}

export function HomeScreen({ questions, onStart }: HomeScreenProps) {
  const { startGame, setPlayerName, gameState } = useGame()
  const logoRef = useRef<HTMLDivElement>(null)
  const buttonRef = useRef<HTMLButtonElement>(null)
  const [showNameInput, setShowNameInput] = useState(false)
  const [inputName, setInputName] = useState("")
  const [currentPlayer, setCurrentPlayer] = useState<string | null>(null)
  const [playerProfile, setPlayerProfile] = useState<PlayerProfile | null>(null)
  const [showProfile, setShowProfile] = useState(false)

  useEffect(() => {
    // Load saved player from localStorage
    if (typeof window !== 'undefined') {
      const savedPlayer = localStorage.getItem('kbc_current_player')
      if (savedPlayer) {
        setCurrentPlayer(savedPlayer)
        setPlayerProfile(getPlayerProfile(savedPlayer))
        setPlayerName(savedPlayer)
      }
    }
  }, [setPlayerName])

  useEffect(() => {
    if (logoRef.current) {
      gsap.fromTo(logoRef.current, { opacity: 0, scale: 0.5 }, { opacity: 1, scale: 1, duration: 1, ease: "back.out" })
    }

    if (buttonRef.current) {
      gsap.fromTo(
        buttonRef.current,
        { opacity: 0, y: 20 },
        { opacity: 1, y: 0, duration: 0.8, delay: 0.5, ease: "power2.out" },
      )
    }
  }, [])

  const handleStart = () => {
    if (!currentPlayer) {
      setShowNameInput(true)
      return
    }
    startGame(questions, currentPlayer)
    onStart()
  }

  const handleNameSubmit = () => {
    const name = inputName.trim() || 'Guest'
    setCurrentPlayer(name)
    setPlayerProfile(getPlayerProfile(name))
    setPlayerName(name)
    localStorage.setItem('kbc_current_player', name)
    setShowNameInput(false)
    startGame(questions, name)
    onStart()
  }

  const getRatingTrend = () => {
    if (!playerProfile || playerProfile.ratingHistory.length < 2) return 'stable'
    const recent = playerProfile.ratingHistory.slice(-5)
    const first = recent[0].rating
    const last = recent[recent.length - 1].rating
    if (last > first + 20) return 'up'
    if (last < first - 20) return 'down'
    return 'stable'
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-blue-800 flex items-center justify-center p-4">
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-20 animate-pulse"></div>
      </div>

      <div className="relative z-10 text-center max-w-2xl mx-auto">
        {/* Player Banner */}
        {currentPlayer && playerProfile && (
          <div 
            onClick={() => setShowProfile(true)}
            className="mb-6 bg-white/10 backdrop-blur-sm px-6 py-3 rounded-full border border-yellow-400/50 inline-flex items-center gap-3 cursor-pointer hover:bg-white/20 transition-all"
          >
            <User className="w-5 h-5 text-yellow-400" />
            <span className="text-white font-semibold">{currentPlayer}</span>
            <span className="text-yellow-400 flex items-center gap-1">
              <Star className="w-4 h-4" />
              {playerProfile.rating} ELO
            </span>
            <span className={`text-sm ${getSkillLevelColor(getPlayerSkillLevel(playerProfile.rating))}`}>
              ({getSkillLevelName(getPlayerSkillLevel(playerProfile.rating))})
            </span>
            {getRatingTrend() === 'up' && <TrendingUp className="w-4 h-4 text-green-400" />}
            {getRatingTrend() === 'down' && <TrendingDown className="w-4 h-4 text-red-400" />}
            {getRatingTrend() === 'stable' && <Minus className="w-4 h-4 text-gray-400" />}
          </div>
        )}

        {/* Logo */}
        <div ref={logoRef} className="mb-8">
          <h1 className="text-5xl md:text-7xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-200 to-yellow-400 mb-2">
            Kaun Banega
          </h1>
          <h2 className="text-4xl md:text-6xl font-bold text-transparent bg-clip-text bg-gradient-to-r from-yellow-300 via-yellow-200 to-yellow-400">
            Crorepati
          </h2>
          <div className="mt-4 text-lg text-cyan-300 font-semibold">
            AI-Powered Adaptive Quiz Platform
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
            <div className="text-2xl md:text-3xl font-bold text-yellow-400">400</div>
            <div className="text-xs text-blue-200">Questions</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
            <div className="text-2xl md:text-3xl font-bold text-yellow-400">3</div>
            <div className="text-xs text-blue-200">Lifelines</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
            <div className="text-2xl md:text-3xl font-bold text-yellow-400">₹7Cr</div>
            <div className="text-xs text-blue-200">Grand Prize</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-lg p-3 border border-white/20">
            <div className="text-2xl md:text-3xl font-bold text-yellow-400">ELO</div>
            <div className="text-xs text-blue-200">Rating System</div>
          </div>
        </div>

        {/* Main Start Button */}
        <button
          ref={buttonRef}
          onClick={handleStart}
          className="px-12 py-4 bg-gradient-to-r from-yellow-400 to-yellow-500 text-blue-900 font-bold text-xl rounded-lg hover:from-yellow-300 hover:to-yellow-400 transition-all duration-300 shadow-2xl hover:shadow-yellow-500/50 hover:scale-105 mb-4"
        >
          {currentPlayer ? 'Start Game' : 'Play Now'}
        </button>

        {/* Secondary Actions */}
        {currentPlayer && (
          <div className="flex justify-center gap-3 mt-4">
            <button
              onClick={() => {
                setCurrentPlayer(null)
                setPlayerProfile(null)
                localStorage.removeItem('kbc_current_player')
              }}
              className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all text-sm"
            >
              Switch Player
            </button>
            <button
              onClick={() => setShowProfile(true)}
              className="px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all text-sm flex items-center gap-2"
            >
              <BarChart3 className="w-4 h-4" />
              My Stats
            </button>
          </div>
        )}

        <div className="mt-8 text-blue-200 text-sm">
          <p>Answer 15 questions correctly to win ₹7 Crore!</p>
          <p className="text-cyan-300 mt-1">Adaptive difficulty based on your ELO rating</p>
        </div>
      </div>

      {/* Name Input Modal */}
      {showNameInput && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4">
          <div className="bg-gradient-to-br from-blue-800 to-purple-900 rounded-2xl p-8 max-w-md w-full border border-yellow-400/30 shadow-2xl">
            <h3 className="text-2xl font-bold text-yellow-400 mb-4">Enter Your Name</h3>
            <p className="text-blue-200 mb-6">Your progress and ELO rating will be saved</p>
            <input
              type="text"
              value={inputName}
              onChange={(e) => setInputName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleNameSubmit()}
              placeholder="Your name..."
              className="w-full px-4 py-3 rounded-lg bg-white/10 border border-white/20 text-white placeholder-blue-300 focus:outline-none focus:border-yellow-400 mb-4"
              autoFocus
            />
            <div className="flex gap-3">
              <button
                onClick={handleNameSubmit}
                className="flex-1 px-6 py-3 bg-gradient-to-r from-yellow-400 to-yellow-500 text-blue-900 font-bold rounded-lg hover:from-yellow-300 hover:to-yellow-400 transition-all"
              >
                Start Playing
              </button>
              <button
                onClick={() => setShowNameInput(false)}
                className="px-6 py-3 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Player Profile Modal */}
      {showProfile && playerProfile && (
        <div className="fixed inset-0 bg-black/70 flex items-center justify-center z-50 p-4 overflow-y-auto">
          <div className="bg-gradient-to-br from-blue-800 to-purple-900 rounded-2xl p-6 max-w-lg w-full border border-yellow-400/30 shadow-2xl my-8">
            <div className="flex justify-between items-start mb-6">
              <h3 className="text-2xl font-bold text-yellow-400">Player Profile</h3>
              <button
                onClick={() => setShowProfile(false)}
                className="text-white/60 hover:text-white text-2xl leading-none"
              >
                ×
              </button>
            </div>
            
            {/* Rating Card */}
            <div className="bg-white/10 rounded-xl p-4 mb-4">
              <div className="flex items-center justify-between mb-2">
                <span className="text-blue-200">ELO Rating</span>
                <div className="flex items-center gap-2">
                  {getRatingTrend() === 'up' && <TrendingUp className="w-5 h-5 text-green-400" />}
                  {getRatingTrend() === 'down' && <TrendingDown className="w-5 h-5 text-red-400" />}
                  {getRatingTrend() === 'stable' && <Minus className="w-5 h-5 text-gray-400" />}
                </div>
              </div>
              <div className="text-4xl font-bold text-yellow-400">{playerProfile.rating}</div>
              <div className={`text-lg ${getSkillLevelColor(getPlayerSkillLevel(playerProfile.rating))}`}>
                {getSkillLevelName(getPlayerSkillLevel(playerProfile.rating))}
              </div>
            </div>

            {/* Stats Grid */}
            <div className="grid grid-cols-2 gap-3 mb-4">
              <div className="bg-white/5 rounded-lg p-3">
                <div className="text-blue-300 text-xs mb-1">Games Played</div>
                <div className="text-xl font-bold text-white">{playerProfile.gamesPlayed}</div>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <div className="text-blue-300 text-xs mb-1">Accuracy</div>
                <div className="text-xl font-bold text-white">
                  {playerProfile.questionsAnswered > 0 
                    ? Math.round((playerProfile.correctAnswers / playerProfile.questionsAnswered) * 100) 
                    : 0}%
                </div>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <div className="text-blue-300 text-xs mb-1">Best Streak</div>
                <div className="text-xl font-bold text-white">{playerProfile.maxStreak}</div>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <div className="text-blue-300 text-xs mb-1">Avg Time</div>
                <div className="text-xl font-bold text-white">{Math.round(playerProfile.avgTimePerQuestion)}s</div>
              </div>
            </div>

            {/* Difficulty Performance */}
            <div className="bg-white/5 rounded-lg p-4 mb-4">
              <div className="text-blue-200 text-sm mb-3">Difficulty Performance</div>
              <div className="space-y-2">
                {(['easy', 'medium', 'hard'] as const).map(diff => {
                  const stats = playerProfile.difficultyStats[diff]
                  const accuracy = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0
                  return (
                    <div key={diff} className="flex items-center gap-3">
                      <span className={`capitalize w-16 text-sm ${
                        diff === 'easy' ? 'text-green-400' : diff === 'medium' ? 'text-yellow-400' : 'text-red-400'
                      }`}>{diff}</span>
                      <div className="flex-1 bg-white/10 rounded-full h-2">
                        <div 
                          className={`h-2 rounded-full ${
                            diff === 'easy' ? 'bg-green-400' : diff === 'medium' ? 'bg-yellow-400' : 'bg-red-400'
                          }`}
                          style={{ width: `${accuracy}%` }}
                        />
                      </div>
                      <span className="text-white text-sm w-12 text-right">{Math.round(accuracy)}%</span>
                    </div>
                  )
                })}
              </div>
            </div>

            {/* Category Stats */}
            {Object.keys(playerProfile.categoryStats).length > 0 && (
              <div className="bg-white/5 rounded-lg p-4">
                <div className="text-blue-200 text-sm mb-3">Category Performance</div>
                <div className="space-y-2 max-h-40 overflow-y-auto">
                  {Object.entries(playerProfile.categoryStats)
                    .sort((a, b) => (b[1].correct / b[1].total) - (a[1].correct / a[1].total))
                    .map(([category, stats]) => {
                      const accuracy = stats.total > 0 ? (stats.correct / stats.total) * 100 : 0
                      return (
                        <div key={category} className="flex items-center gap-3">
                          <span className="text-white text-xs w-24 truncate">{category}</span>
                          <div className="flex-1 bg-white/10 rounded-full h-1.5">
                            <div 
                              className="h-1.5 rounded-full bg-cyan-400"
                              style={{ width: `${accuracy}%` }}
                            />
                          </div>
                          <span className="text-white text-xs w-10 text-right">{Math.round(accuracy)}%</span>
                        </div>
                      )
                    })}
                </div>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  )
}
