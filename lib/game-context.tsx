"use client"

import type React from "react"
import { createContext, useContext, useState, useCallback, useRef } from "react"
import { 
  getPlayerProfile, 
  updatePlayerRating, 
  trackLifelineUsage, 
  completeGameSession,
  getPlayerSkillLevel,
  getSkillLevelName,
  type PlayerProfile,
  type QuestionAttempt
} from './player-rating'
import { 
  selectQuestionsAdaptively, 
  enhanceQuestion,
  detectCategory,
  getDifficultyLabel,
  type EnhancedQuestion 
} from './adaptive-difficulty'
import { 
  createGameSession, 
  saveGameSession 
} from './analytics'

export interface Question {
  id: number
  question: string
  options: string[]
  answer: string
  hint: string
  difficulty?: number
  category?: string
}

export interface GameState {
  currentQuestion: number
  score: number
  selectedAnswer: string | null
  answered: boolean
  gameOver: boolean
  won: boolean
  lifelines: {
    fiftyFifty: boolean
    audiencePoll: boolean
    askExpert: boolean
  }
  removedOptions: number[]
  questions: EnhancedQuestion[]
  // New ML-related state
  playerName: string
  playerProfile: PlayerProfile | null
  sessionStartTime: number
  questionAttempts: QuestionAttempt[]
  currentLifelineUsed: string | null
  correctStreak: number
}

interface GameContextType {
  gameState: GameState
  startGame: (questions: Question[], playerName?: string) => void
  selectAnswer: (answer: string) => void
  nextQuestion: () => void
  useFiftyFifty: () => void
  useAudiencePoll: () => void
  useAskExpert: () => void
  resetGame: () => void
  getPrizeAmount: (level: number) => string
  setPlayerName: (name: string) => void
  getQuestionStartTime: () => number
  getCurrentDifficulty: () => number
  getCurrentCategory: () => string
}

const GameContext = createContext<GameContextType | undefined>(undefined)

const PRIZE_LADDER = [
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

export function GameProvider({ children }: { children: React.ReactNode }) {
  const [gameState, setGameState] = useState<GameState>({
    currentQuestion: 0,
    score: 0,
    selectedAnswer: null,
    answered: false,
    gameOver: false,
    won: false,
    lifelines: {
      fiftyFifty: false,
      audiencePoll: false,
      askExpert: false,
    },
    removedOptions: [],
    questions: [],
    playerName: '',
    playerProfile: null,
    sessionStartTime: 0,
    questionAttempts: [],
    currentLifelineUsed: null,
    correctStreak: 0
  })

  const questionStartTimeRef = useRef<number>(Date.now())
  const lifelinesUsedInSessionRef = useRef<string[]>([])

  const setPlayerName = useCallback((name: string) => {
    const profile = getPlayerProfile(name)
    setGameState(prev => ({
      ...prev,
      playerName: name,
      playerProfile: profile
    }))
  }, [])

  const getQuestionStartTime = useCallback(() => {
    return questionStartTimeRef.current
  }, [])

  const getCurrentDifficulty = useCallback(() => {
    const { questions, currentQuestion } = gameState
    if (questions.length === 0 || currentQuestion >= questions.length) return 1
    return questions[currentQuestion].difficulty || 1
  }, [gameState])

  const getCurrentCategory = useCallback(() => {
    const { questions, currentQuestion } = gameState
    if (questions.length === 0 || currentQuestion >= questions.length) return 'General Knowledge'
    return questions[currentQuestion].category || 'General Knowledge'
  }, [gameState])

  const startGame = useCallback((questions: Question[], playerName?: string) => {
    const name = playerName || gameState.playerName || 'Guest'
    const profile = getPlayerProfile(name)
    
    // Select questions adaptively based on player skill
    const enhancedQuestions = selectQuestionsAdaptively(questions, profile, 15)
    
    questionStartTimeRef.current = Date.now()
    lifelinesUsedInSessionRef.current = []
    
    setGameState({
      currentQuestion: 0,
      score: 0,
      selectedAnswer: null,
      answered: false,
      gameOver: false,
      won: false,
      lifelines: {
        fiftyFifty: false,
        audiencePoll: false,
        askExpert: false,
      },
      removedOptions: [],
      questions: enhancedQuestions,
      playerName: name,
      playerProfile: profile,
      sessionStartTime: Date.now(),
      questionAttempts: [],
      currentLifelineUsed: null,
      correctStreak: 0
    })
  }, [gameState.playerName])

  const selectAnswer = useCallback((answer: string) => {
    const timeTaken = Math.round((Date.now() - questionStartTimeRef.current) / 1000)
    
    setGameState((prev) => {
      const currentQ = prev.questions[prev.currentQuestion]
      const isCorrect = answer === currentQ.answer
      const usedLifeline = prev.currentLifelineUsed !== null
      
      // Calculate running accuracy
      const previousCorrect = prev.questionAttempts.filter(a => a.correct).length
      const runningAccuracy = prev.questionAttempts.length > 0 
        ? previousCorrect / prev.questionAttempts.length 
        : 0
      
      // Create question attempt record
      const attempt: QuestionAttempt = {
        questionId: currentQ.id,
        questionIndex: prev.currentQuestion,
        difficulty: currentQ.difficulty || 1,
        category: currentQ.category || 'General Knowledge',
        playerRatingAtTime: prev.playerProfile?.rating || 1200,
        timeTaken,
        usedLifeline,
        lifelineType: prev.currentLifelineUsed || undefined,
        previousCorrect,
        runningAccuracy,
        correct: isCorrect
      }
      
      // Update player rating
      if (prev.playerName) {
        const updatedProfile = updatePlayerRating(
          prev.playerName,
          currentQ.difficulty || 1,
          isCorrect,
          timeTaken,
          currentQ.category,
          usedLifeline
        )
        
        return {
          ...prev,
          selectedAnswer: answer,
          answered: true,
          playerProfile: updatedProfile,
          questionAttempts: [...prev.questionAttempts, attempt],
          correctStreak: isCorrect ? prev.correctStreak + 1 : 0,
          currentLifelineUsed: null
        }
      }
      
      return {
        ...prev,
        selectedAnswer: answer,
        answered: true,
        questionAttempts: [...prev.questionAttempts, attempt],
        correctStreak: isCorrect ? prev.correctStreak + 1 : 0,
        currentLifelineUsed: null
      }
    })
  }, [])

  const nextQuestion = useCallback(() => {
    setGameState((prev) => {
      const currentQuestion = prev.questions[prev.currentQuestion]
      const isCorrect = prev.selectedAnswer === currentQuestion.answer

      if (!isCorrect) {
        // Game over - save session data
        if (prev.playerName) {
          completeGameSession(prev.playerName, prev.score, Date.now() - prev.sessionStartTime)
          
          const session = createGameSession(
            prev.playerName,
            prev.playerProfile?.rating || 1200,
            prev.sessionStartTime,
            prev.questionAttempts,
            lifelinesUsedInSessionRef.current,
            prev.score,
            PRIZE_LADDER[Math.max(0, prev.score - 1)] || '₹0'
          )
          saveGameSession(session)
        }
        
        return {
          ...prev,
          gameOver: true,
          answered: false,
          selectedAnswer: null,
          removedOptions: [],
        }
      }

      const nextIndex = prev.currentQuestion + 1
      const won = nextIndex === prev.questions.length

      if (won) {
        // Player won - save session data
        if (prev.playerName) {
          completeGameSession(prev.playerName, prev.score + 1, Date.now() - prev.sessionStartTime)
          
          const session = createGameSession(
            prev.playerName,
            prev.playerProfile?.rating || 1200,
            prev.sessionStartTime,
            prev.questionAttempts,
            lifelinesUsedInSessionRef.current,
            prev.score + 1,
            '₹7 Crore'
          )
          saveGameSession(session)
        }
      }

      // Reset question start time for next question
      questionStartTimeRef.current = Date.now()

      return {
        ...prev,
        currentQuestion: nextIndex,
        score: prev.score + 1,
        selectedAnswer: null,
        answered: false,
        gameOver: won ? true : false,
        won: won,
        removedOptions: [],
      }
    })
  }, [])

  const useFiftyFifty = useCallback(() => {
    setGameState((prev) => {
      if (prev.lifelines.fiftyFifty || prev.answered) return prev

      const currentQuestion = prev.questions[prev.currentQuestion]
      const correctAnswer = currentQuestion.answer
      const wrongOptions = currentQuestion.options
        .map((opt, idx) => (opt !== correctAnswer ? idx : -1))
        .filter((idx) => idx !== -1)

      const toRemove = wrongOptions.sort(() => Math.random() - 0.5).slice(0, 2)

      // Track lifeline usage
      if (prev.playerName) {
        trackLifelineUsage(prev.playerName, 'fiftyFifty')
      }
      lifelinesUsedInSessionRef.current.push('fiftyFifty')

      return {
        ...prev,
        lifelines: { ...prev.lifelines, fiftyFifty: true },
        removedOptions: toRemove,
        currentLifelineUsed: 'fiftyFifty'
      }
    })
  }, [])

  const useAudiencePoll = useCallback(() => {
    setGameState((prev) => {
      if (prev.lifelines.audiencePoll || prev.answered) return prev
      
      // Track lifeline usage
      if (prev.playerName) {
        trackLifelineUsage(prev.playerName, 'audiencePoll')
      }
      lifelinesUsedInSessionRef.current.push('audiencePoll')

      return {
        ...prev,
        lifelines: { ...prev.lifelines, audiencePoll: true },
        currentLifelineUsed: 'audiencePoll'
      }
    })
  }, [])

  const useAskExpert = useCallback(() => {
    setGameState((prev) => {
      if (prev.lifelines.askExpert || prev.answered) return prev
      
      // Track lifeline usage
      if (prev.playerName) {
        trackLifelineUsage(prev.playerName, 'askExpert')
      }
      lifelinesUsedInSessionRef.current.push('askExpert')

      return {
        ...prev,
        lifelines: { ...prev.lifelines, askExpert: true },
        currentLifelineUsed: 'askExpert'
      }
    })
  }, [])

  const resetGame = useCallback(() => {
    lifelinesUsedInSessionRef.current = []
    questionStartTimeRef.current = Date.now()
    
    setGameState(prev => ({
      currentQuestion: 0,
      score: 0,
      selectedAnswer: null,
      answered: false,
      gameOver: false,
      won: false,
      lifelines: {
        fiftyFifty: false,
        audiencePoll: false,
        askExpert: false,
      },
      removedOptions: [],
      questions: [],
      playerName: prev.playerName,
      playerProfile: prev.playerName ? getPlayerProfile(prev.playerName) : null,
      sessionStartTime: 0,
      questionAttempts: [],
      currentLifelineUsed: null,
      correctStreak: 0
    }))
  }, [])

  const getPrizeAmount = (level: number) => {
    return PRIZE_LADDER[level] || "₹0"
  }

  return (
    <GameContext.Provider
      value={{
        gameState,
        startGame,
        selectAnswer,
        nextQuestion,
        useFiftyFifty,
        useAudiencePoll,
        useAskExpert,
        resetGame,
        getPrizeAmount,
        setPlayerName,
        getQuestionStartTime,
        getCurrentDifficulty,
        getCurrentCategory,
      }}
    >
      {children}
    </GameContext.Provider>
  )
}

export function useGame() {
  const context = useContext(GameContext)
  if (!context) {
    throw new Error("useGame must be used within GameProvider")
  }
  return context
}
