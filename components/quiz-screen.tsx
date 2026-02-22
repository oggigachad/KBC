"use client"

import { useEffect, useState, useRef } from "react"
import gsap from "gsap"
import { useGame } from "@/lib/game-context"
import { PrizeLadder } from "./prize-ladder"
import { Lifelines } from "./lifelines"
import { Timer } from "./timer"
import { Button } from "@/components/ui/button"
import { getDifficultyLabel, getDifficultyColor } from "@/lib/adaptive-difficulty"
import { Star, Zap } from "lucide-react"

export function QuizScreen() {
  const { gameState, selectAnswer, nextQuestion, getPrizeAmount } = useGame()
  const [timeUp, setTimeUp] = useState(false)
  const questionRef = useRef<HTMLDivElement>(null)
  const optionsRef = useRef<HTMLDivElement>(null)
  const autoAdvanceTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  const currentQuestion = gameState.questions[gameState.currentQuestion]

  useEffect(() => {
    if (questionRef.current) {
      gsap.fromTo(questionRef.current, { opacity: 0, y: 20 }, { opacity: 1, y: 0, duration: 0.6, ease: "power2.out" })
    }

    if (optionsRef.current) {
      const options = optionsRef.current.querySelectorAll(".option-button")
      gsap.fromTo(
        options,
        { opacity: 0, scale: 0.9 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.1,
          ease: "back.out",
        },
      )
    }
  }, [gameState.currentQuestion])

  useEffect(() => {
    if (gameState.answered) {
      const currentQ = gameState.questions[gameState.currentQuestion]
      const isCorrect = gameState.selectedAnswer === currentQ.answer

      if (isCorrect) {
        autoAdvanceTimeoutRef.current = setTimeout(() => {
          nextQuestion()
        }, 1500)
      }
    }

    return () => {
      if (autoAdvanceTimeoutRef.current) {
        clearTimeout(autoAdvanceTimeoutRef.current)
      }
    }
  }, [gameState.answered, gameState.selectedAnswer, gameState.currentQuestion, gameState.questions, nextQuestion])

  const handleSelectAnswer = (option: string) => {
    if (!gameState.answered) {
      selectAnswer(option)
    }
  }

  const handleTimeUp = () => {
    setTimeUp(true)
    if (!gameState.answered) {
      selectAnswer("")
    }
  }

  const handleNext = () => {
    setTimeUp(false)
    nextQuestion()
  }

  if (!currentQuestion) return null

  const isCorrect = gameState.answered && gameState.selectedAnswer === currentQuestion.answer
  const difficulty = currentQuestion.difficulty || 1
  const category = currentQuestion.category || 'General Knowledge'

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-blue-800 p-4 md:p-8">
      <div className="absolute inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
        <div className="absolute bottom-20 right-10 w-72 h-72 bg-purple-500 rounded-full mix-blend-multiply filter blur-3xl opacity-10 animate-pulse"></div>
      </div>

      <div className="relative z-10 max-w-6xl mx-auto">
        <div className="flex flex-col lg:flex-row gap-8">
          <div className="flex-1">
            {/* Header with Question Info */}
            <div className="flex flex-wrap justify-between items-center gap-3 mb-6">
              <div className="flex items-center gap-3">
                <div className="text-yellow-300 font-bold text-lg">Question {gameState.currentQuestion + 1}/15</div>
                {/* Difficulty Badge */}
                <span className={`px-2 py-1 rounded-full text-xs font-semibold ${getDifficultyColor(difficulty)}`}>
                  {getDifficultyLabel(difficulty)}
                </span>
                {/* Category Badge */}
                <span className="px-2 py-1 rounded-full text-xs font-semibold bg-purple-400/20 text-purple-300">
                  {category}
                </span>
              </div>
              <Timer onTimeUp={handleTimeUp} key={gameState.currentQuestion} />
            </div>

            {/* Player Stats Bar */}
            {gameState.playerProfile && (
              <div className="flex items-center gap-4 mb-4 bg-white/5 rounded-lg px-4 py-2">
                <div className="flex items-center gap-1 text-yellow-400">
                  <Star className="w-4 h-4" />
                  <span className="text-sm font-semibold">{gameState.playerProfile.rating} ELO</span>
                </div>
                <div className="flex items-center gap-1 text-cyan-400">
                  <Zap className="w-4 h-4" />
                  <span className="text-sm">Streak: {gameState.correctStreak}</span>
                </div>
                <div className="text-green-400 text-sm ml-auto">
                  Prize: {currentQuestion.prize || getPrizeAmount(gameState.currentQuestion)}
                </div>
              </div>
            )}

            <div
              ref={questionRef}
              className="bg-gradient-to-r from-blue-800 to-purple-800 rounded-xl p-8 mb-8 border-2 border-yellow-400 shadow-2xl shadow-yellow-400/20"
            >
              <h2 className="text-2xl md:text-3xl font-bold text-white text-balance">{currentQuestion.question}</h2>
            </div>

            <div ref={optionsRef} className="space-y-4 mb-8">
              {currentQuestion.options.map((option, index) => {
                const isRemoved = gameState.removedOptions.includes(index)
                const isSelected = gameState.selectedAnswer === option
                const isCorrectOption = option === currentQuestion.answer

                let buttonClass =
                  "option-button w-full p-4 text-left text-lg font-semibold rounded-lg transition-all duration-300 border-2 "

                if (isRemoved) {
                  buttonClass += "opacity-30 cursor-not-allowed bg-gray-700 border-gray-600"
                } else if (gameState.answered) {
                  if (isCorrectOption) {
                    buttonClass += "bg-green-600 border-green-400 text-white shadow-lg shadow-green-500/50"
                  } else if (isSelected) {
                    buttonClass += "bg-red-600 border-red-400 text-white shadow-lg shadow-red-500/50"
                  } else {
                    buttonClass += "bg-blue-700 border-blue-500 text-white hover:bg-blue-600"
                  }
                } else if (isSelected) {
                  buttonClass += "bg-yellow-500 border-yellow-300 text-blue-900 shadow-lg shadow-yellow-500/50"
                } else {
                  buttonClass +=
                    "bg-blue-700 border-blue-500 text-white hover:bg-blue-600 hover:border-blue-400 cursor-pointer"
                }

                return (
                  <button
                    key={index}
                    onClick={() => handleSelectAnswer(option)}
                    disabled={isRemoved || gameState.answered}
                    className={buttonClass}
                  >
                    <span className="font-bold text-yellow-300 mr-4">{String.fromCharCode(65 + index)}.</span>
                    {option}
                  </button>
                )
              })}
            </div>

            <Lifelines />

            {gameState.answered && !isCorrect && (
              <div className="mt-8">
                <Button
                  onClick={handleNext}
                  className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 text-blue-900 font-bold text-lg py-6 hover:from-yellow-300 hover:to-yellow-400"
                >
                  {gameState.currentQuestion === 14 ? "See Results" : "Next Question"}
                </Button>
              </div>
            )}
          </div>

          <div className="lg:w-64">
            <PrizeLadder />
          </div>
        </div>
      </div>
    </div>
  )
}
