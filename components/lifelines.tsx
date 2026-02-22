"use client"

import { useState } from "react"
import { useGame } from "@/lib/game-context"
import { Button } from "@/components/ui/button"
import { AudiencePoll } from "./audience-poll"
import { ExpertHint } from "./expert-hint"

export function Lifelines() {
  const { gameState, useFiftyFifty, useAudiencePoll, useAskExpert } = useGame()
  const [showPoll, setShowPoll] = useState(false)
  const [showHint, setShowHint] = useState(false)

  const currentQuestion = gameState.questions[gameState.currentQuestion]

  const handleFiftyFifty = () => {
    useFiftyFifty()
  }

  const handleAudiencePoll = () => {
    setShowPoll(true)
  }

  const handleAskExpert = () => {
    setShowHint(true)
  }

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-3 gap-3">
        <Button
          onClick={handleFiftyFifty}
          disabled={gameState.lifelines.fiftyFifty || gameState.answered}
          className={`py-3 font-semibold rounded-lg transition-all ${
            gameState.lifelines.fiftyFifty
              ? "bg-gray-600 text-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-500 text-white"
          }`}
        >
          50-50
        </Button>

        <Button
          onClick={handleAudiencePoll}
          disabled={gameState.lifelines.audiencePoll || gameState.answered}
          className={`py-3 font-semibold rounded-lg transition-all ${
            gameState.lifelines.audiencePoll
              ? "bg-gray-600 text-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-500 text-white"
          }`}
        >
          Audience
        </Button>

        <Button
          onClick={handleAskExpert}
          disabled={gameState.lifelines.askExpert || gameState.answered}
          className={`py-3 font-semibold rounded-lg transition-all ${
            gameState.lifelines.askExpert
              ? "bg-gray-600 text-gray-400 cursor-not-allowed"
              : "bg-blue-600 hover:bg-blue-500 text-white"
          }`}
        >
          Expert
        </Button>
      </div>

      {showPoll && (
        <AudiencePoll
          options={currentQuestion.options}
          onClose={() => {
            setShowPoll(false)
            useAudiencePoll()
          }}
        />
      )}

      {showHint && (
        <ExpertHint
          hint={currentQuestion.hint}
          onClose={() => {
            setShowHint(false)
            useAskExpert()
          }}
        />
      )}
    </div>
  )
}
