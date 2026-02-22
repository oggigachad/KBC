"use client"

import { useGame } from "@/lib/game-context"
import { useEffect, useRef } from "react"

const PRIZES = [
  "₹1,000",
  "₹2,000",
  "₹3,000",
  "₹5,000",
  "₹10,000",
  "₹20,000",
  "₹40,000",
  "₹80,000",
  "₹1,60,000",
  "₹3,20,000",
  "₹6,40,000",
  "₹12,50,000",
  "₹25,00,000",
  "₹50,00,000",
  "₹7 Crore",
]

const SAFE_ZONES = [4, 9, 14] // Indices for safe zones

export function PrizeLadder() {
  const { gameState } = useGame()
  const scrollContainerRef = useRef<HTMLDivElement>(null)
  const currentItemRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (currentItemRef.current && scrollContainerRef.current) {
      currentItemRef.current.scrollIntoView({
        behavior: "smooth",
        block: "center",
      })
    }
  }, [gameState.currentQuestion])

  return (
    <div className="bg-gradient-to-b from-blue-800 to-purple-800 rounded-xl p-6 border-2 border-yellow-400 shadow-2xl">
      <h3 className="text-xl font-bold text-yellow-300 mb-4 text-center">Prize Ladder</h3>

      <div
        ref={scrollContainerRef}
        className="space-y-2 max-h-96 overflow-y-auto scrollbar-hide"
        style={{
          scrollbarWidth: "none",
          msOverflowStyle: "none",
        }}
      >
        <style>{`
          .scrollbar-hide::-webkit-scrollbar {
            display: none;
          }
        `}</style>
        {PRIZES.map((prize, index) => {
          const isCurrent = index === gameState.currentQuestion
          const isPassed = index < gameState.currentQuestion
          const isSafeZone = SAFE_ZONES.includes(index)

          return (
            <div
              ref={isCurrent ? currentItemRef : null}
              key={index}
              className={`p-3 rounded-lg font-semibold text-sm transition-all duration-300 ${
                isCurrent
                  ? "bg-gradient-to-r from-yellow-400 to-yellow-300 text-blue-900 scale-105 shadow-lg shadow-yellow-400/50"
                  : isPassed
                    ? "bg-green-600 text-white"
                    : "bg-blue-700 text-blue-100"
              } ${isSafeZone ? "border-2 border-green-400" : ""}`}
            >
              <div className="flex justify-between items-center">
                <span>Q{index + 1}</span>
                <span>{prize}</span>
              </div>
            </div>
          )
        })}
      </div>

      <div className="mt-4 text-xs text-blue-200 text-center">
        <p>Safe Zones: Q5, Q10, Q15</p>
      </div>
    </div>
  )
}
