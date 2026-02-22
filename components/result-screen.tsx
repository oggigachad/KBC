"use client"

import { useEffect, useRef } from "react"
import gsap from "gsap"
import { useGame } from "@/lib/game-context"
import { Button } from "@/components/ui/button"

interface ResultScreenProps {
  onPlayAgain: () => void
}

export function ResultScreen({ onPlayAgain }: ResultScreenProps) {
  const { gameState, getPrizeAmount, resetGame } = useGame()
  const confettiRef = useRef<HTMLDivElement>(null)
  const resultRef = useRef<HTMLDivElement>(null)
  const countdownRef = useRef<HTMLDivElement>(null)
  const redirectTimeoutRef = useRef<NodeJS.Timeout | null>(null)

  useEffect(() => {
    if (confettiRef.current && gameState.won) {
      createConfetti()
    }

    if (resultRef.current) {
      gsap.fromTo(
        resultRef.current,
        { opacity: 0, scale: 0.5 },
        { opacity: 1, scale: 1, duration: 0.8, ease: "back.out" },
      )
    }

    let countdown = 5
    if (countdownRef.current) {
      countdownRef.current.textContent = countdown.toString()
    }

    const countdownInterval = setInterval(() => {
      countdown -= 1
      if (countdownRef.current) {
        countdownRef.current.textContent = countdown.toString()
      }

      if (countdown === 0) {
        clearInterval(countdownInterval)
      }
    }, 1000)

    redirectTimeoutRef.current = setTimeout(() => {
      resetGame()
      onPlayAgain()
    }, 5000)

    return () => {
      clearInterval(countdownInterval)
      if (redirectTimeoutRef.current) {
        clearTimeout(redirectTimeoutRef.current)
      }
    }
  }, [gameState.won, resetGame, onPlayAgain])

  const handlePlayAgain = () => {
    if (redirectTimeoutRef.current) {
      clearTimeout(redirectTimeoutRef.current)
    }
    resetGame()
    onPlayAgain()
  }

  const createConfetti = () => {
    if (!confettiRef.current) return

    for (let i = 0; i < 50; i++) {
      const confetti = document.createElement("div")
      confetti.className = "fixed w-2 h-2 bg-yellow-400 rounded-full pointer-events-none"
      confetti.style.left = Math.random() * 100 + "%"
      confetti.style.top = "-10px"

      confettiRef.current.appendChild(confetti)

      gsap.to(confetti, {
        y: window.innerHeight + 10,
        x: (Math.random() - 0.5) * 200,
        opacity: 0,
        duration: 2 + Math.random() * 1,
        ease: "power2.in",
        onComplete: () => confetti.remove(),
      })
    }
  }

  const prizeWon = getPrizeAmount(gameState.score - 1)
  const guaranteedPrize = gameState.score <= 5 ? "₹0" : gameState.score <= 10 ? "₹10,000" : "₹3,20,000"

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-blue-800 flex items-center justify-center p-4">
      <div ref={confettiRef}></div>

      <div
        ref={resultRef}
        className="text-center max-w-md w-full bg-gradient-to-br from-blue-800 to-purple-800 rounded-2xl p-8 border-2 border-yellow-400 shadow-2xl"
      >
        {gameState.won ? (
          <>
            <h1 className="text-4xl font-bold text-yellow-300 mb-4">Congratulations!</h1>
            <p className="text-xl text-blue-100 mb-6">You've won the jackpot!</p>
            <div className="bg-gradient-to-r from-yellow-400 to-yellow-300 text-blue-900 rounded-xl p-6 mb-8">
              <p className="text-sm text-blue-800 mb-2">Total Winnings</p>
              <p className="text-5xl font-bold">₹7 Crore</p>
            </div>
          </>
        ) : (
          <>
            <h1 className="text-4xl font-bold text-red-400 mb-4">Game Over!</h1>
            <p className="text-xl text-blue-100 mb-6">You answered {gameState.score} out of 15 questions correctly.</p>
            <div className="space-y-4 mb-8">
              <div className="bg-blue-700 rounded-lg p-4">
                <p className="text-sm text-blue-200 mb-1">Prize Won</p>
                <p className="text-3xl font-bold text-yellow-300">{prizeWon}</p>
              </div>
              <div className="bg-blue-700 rounded-lg p-4">
                <p className="text-sm text-blue-200 mb-1">Guaranteed Prize</p>
                <p className="text-2xl font-bold text-green-400">{guaranteedPrize}</p>
              </div>
            </div>
          </>
        )}

        <div className="mb-4 text-blue-200">
          <p className="text-sm">Redirecting to home in...</p>
          <p ref={countdownRef} className="text-3xl font-bold text-yellow-300">
            5
          </p>
        </div>

        <Button
          onClick={handlePlayAgain}
          className="w-full bg-gradient-to-r from-yellow-400 to-yellow-500 text-blue-900 font-bold text-lg py-6 hover:from-yellow-300 hover:to-yellow-400"
        >
          Play Again Now
        </Button>
      </div>
    </div>
  )
}
