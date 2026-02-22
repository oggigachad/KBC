"use client"

import { useEffect, useState, useRef } from "react"

interface TimerProps {
  onTimeUp: () => void
  duration?: number
}

export function Timer({ onTimeUp, duration = 30 }: TimerProps) {
  const [timeLeft, setTimeLeft] = useState(duration)
  const onTimeUpRef = useRef(onTimeUp)
  const hasCalledTimeUpRef = useRef(false)

  useEffect(() => {
    onTimeUpRef.current = onTimeUp
  }, [onTimeUp])

  useEffect(() => {
    const interval = setInterval(() => {
      setTimeLeft((prev) => {
        if (prev <= 1) {
          clearInterval(interval)
          return 0
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(interval)
  }, [])

  useEffect(() => {
    if (timeLeft === 0 && !hasCalledTimeUpRef.current) {
      hasCalledTimeUpRef.current = true
      onTimeUpRef.current()
    }
  }, [timeLeft])

  const isLowTime = timeLeft <= 10

  return (
    <div className={`text-center ${isLowTime ? "animate-pulse" : ""}`}>
      <div className={`text-4xl font-bold ${isLowTime ? "text-red-400" : "text-yellow-300"}`}>{timeLeft}s</div>
      <div className="text-sm text-blue-200">Time Left</div>
    </div>
  )
}
