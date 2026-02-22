"use client"

import { useEffect, useState } from "react"
import { GameProvider, useGame } from "@/lib/game-context"
import { HomeScreen } from "@/components/home-screen"
import { QuizScreen } from "@/components/quiz-screen"
import { ResultScreen } from "@/components/result-screen"

interface Question {
  id: number
  question: string
  options: string[]
  answer: string
  hint: string
}

function GameContent() {
  const [screen, setScreen] = useState<"home" | "quiz" | "result">("home")
  const [questions, setQuestions] = useState<Question[]>([])
  const { gameState } = useGame()

  useEffect(() => {
    fetch("/questions.json")
      .then((res) => res.json())
      .then((data) => setQuestions(data))
  }, [])

  useEffect(() => {
    if (gameState.gameOver) {
      setScreen("result")
    }
  }, [gameState.gameOver])

  return (
    <>
      {screen === "home" && <HomeScreen questions={questions} onStart={() => setScreen("quiz")} />}
      {screen === "quiz" && <QuizScreen />}
      {screen === "result" && <ResultScreen onPlayAgain={() => setScreen("home")} />}
    </>
  )
}

export default function Home() {
  return (
    <GameProvider>
      <GameContent />
    </GameProvider>
  )
}
