'use client';

import { useState, useEffect, useCallback, useRef } from 'react';
import {
  getMLService,
  type QuizQuestion,
  type QuestionAnalysis,
  type GeneratedQuestion,
  type QuestionTemplate,
} from '@/lib/ml';

export interface UseMLServiceOptions {
  autoInitialize?: boolean;
  enablePythonBackend?: boolean;
  pythonBackendUrl?: string;
}

export interface MLServiceState {
  isInitialized: boolean;
  isLoading: boolean;
  error: string | null;
}

/**
 * React Hook for using ML Service in components
 */
export function useMLService(options: UseMLServiceOptions = {}) {
  const {
    autoInitialize = true,
    enablePythonBackend = false,
    pythonBackendUrl = 'http://localhost:8000',
  } = options;

  const [state, setState] = useState<MLServiceState>({
    isInitialized: false,
    isLoading: false,
    error: null,
  });

  const serviceRef = useRef(getMLService({
    pythonBackendUrl: enablePythonBackend ? pythonBackendUrl : undefined,
  }));

  // Initialize service
  const initialize = useCallback(async () => {
    if (state.isInitialized) return;

    setState((prev) => ({ ...prev, isLoading: true, error: null }));

    try {
      await serviceRef.current.initialize();
      setState({ isInitialized: true, isLoading: false, error: null });
    } catch (error) {
      setState({
        isInitialized: false,
        isLoading: false,
        error: error instanceof Error ? error.message : 'Failed to initialize ML service',
      });
    }
  }, [state.isInitialized]);

  // Auto-initialize on mount
  useEffect(() => {
    if (autoInitialize) {
      initialize();
    }
  }, [autoInitialize, initialize]);

  // Analyze a question
  const analyzeQuestion = useCallback(
    async (question: string) => {
      if (!state.isInitialized) {
        await initialize();
      }
      return serviceRef.current.analyzeQuestion(question);
    },
    [state.isInitialized, initialize]
  );

  // Find similar questions
  const findSimilarQuestions = useCallback(
    async (question: string, pool: QuizQuestion[], topK = 5) => {
      if (!state.isInitialized) {
        await initialize();
      }
      return serviceRef.current.findSimilar(question, pool, topK);
    },
    [state.isInitialized, initialize]
  );

  // Find duplicates in question set
  const findDuplicates = useCallback(
    async (questions: QuizQuestion[], threshold = 0.85) => {
      if (!state.isInitialized) {
        await initialize();
      }
      return serviceRef.current.findDuplicates(questions, threshold);
    },
    [state.isInitialized, initialize]
  );

  // Generate new questions
  const generateQuestions = useCallback(
    async (templates: QuestionTemplate[]) => {
      if (!state.isInitialized) {
        await initialize();
      }
      return serviceRef.current.generateQuestions(templates);
    },
    [state.isInitialized, initialize]
  );

  // Get recommendations based on current question
  const getRecommendations = useCallback(
    async (currentQuestion: QuizQuestion, allQuestions: QuizQuestion[], count = 3) => {
      if (!state.isInitialized) {
        await initialize();
      }
      return serviceRef.current.getRecommendations(currentQuestion, allQuestions, count);
    },
    [state.isInitialized, initialize]
  );

  // Validate an answer
  const validateAnswer = useCallback(
    async (question: string, answer: string, context?: string) => {
      if (!state.isInitialized) {
        await initialize();
      }
      return serviceRef.current.validateAnswer(question, answer, context);
    },
    [state.isInitialized, initialize]
  );

  // Batch analyze difficulty
  const batchAnalyzeDifficulty = useCallback(
    async (questions: QuizQuestion[]) => {
      if (!state.isInitialized) {
        await initialize();
      }
      return serviceRef.current.batchAnalyzeDifficulty(questions);
    },
    [state.isInitialized, initialize]
  );

  // Get service stats
  const getStats = useCallback(() => {
    return serviceRef.current.getStats();
  }, []);

  // Python backend methods (only if enabled)
  const generateQuestionsWithAI = useCallback(
    async (contexts: string[], count = 5) => {
      if (!enablePythonBackend) {
        console.warn('Python backend not enabled');
        return [];
      }
      return serviceRef.current.generateQuestionsWithPython(contexts, count);
    },
    [enablePythonBackend]
  );

  const getAdvancedEmbeddings = useCallback(
    async (texts: string[]) => {
      if (!enablePythonBackend) {
        console.warn('Python backend not enabled');
        return [];
      }
      return serviceRef.current.getAdvancedEmbeddings(texts);
    },
    [enablePythonBackend]
  );

  return {
    // State
    ...state,

    // Core methods
    initialize,
    analyzeQuestion,
    findSimilarQuestions,
    findDuplicates,
    generateQuestions,
    getRecommendations,
    validateAnswer,
    batchAnalyzeDifficulty,
    getStats,

    // Python backend methods
    generateQuestionsWithAI,
    getAdvancedEmbeddings,
  };
}

/**
 * Hook for question difficulty classification
 */
export function useQuestionDifficulty() {
  const { analyzeQuestion, isInitialized, isLoading } = useMLService();
  const [difficultyCache, setDifficultyCache] = useState<Map<string, QuestionAnalysis>>(new Map());

  const classifyDifficulty = useCallback(
    async (question: string): Promise<QuestionAnalysis | null> => {
      // Check cache
      if (difficultyCache.has(question)) {
        return difficultyCache.get(question)!;
      }

      try {
        const analysis = await analyzeQuestion(question);
        setDifficultyCache((prev) => new Map(prev).set(question, analysis.difficulty));
        return analysis.difficulty;
      } catch (error) {
        console.error('Failed to classify difficulty:', error);
        return null;
      }
    },
    [analyzeQuestion, difficultyCache]
  );

  return {
    classifyDifficulty,
    isReady: isInitialized && !isLoading,
    cache: difficultyCache,
  };
}

/**
 * Hook for question similarity search
 */
export function useQuestionSimilarity(questionPool: QuizQuestion[]) {
  const { findSimilarQuestions, isInitialized } = useMLService();
  const [similarQuestions, setSimilarQuestions] = useState<
    { question: QuizQuestion; similarity: number }[]
  >([]);
  const [isSearching, setIsSearching] = useState(false);

  const searchSimilar = useCallback(
    async (query: string, topK = 5) => {
      if (!isInitialized || questionPool.length === 0) return;

      setIsSearching(true);
      try {
        const results = await findSimilarQuestions(query, questionPool, topK);
        setSimilarQuestions(results);
      } catch (error) {
        console.error('Similarity search failed:', error);
      } finally {
        setIsSearching(false);
      }
    },
    [findSimilarQuestions, isInitialized, questionPool]
  );

  return {
    similarQuestions,
    searchSimilar,
    isSearching,
  };
}

/**
 * Hook for AI-powered hint generation
 */
export function useAIHints() {
  const { isInitialized, initialize } = useMLService({ enablePythonBackend: true });
  const [generatingHint, setGeneratingHint] = useState(false);

  const generateHint = useCallback(
    async (question: string, answer: string): Promise<string> => {
      if (!isInitialized) {
        await initialize();
      }

      setGeneratingHint(true);
      try {
        // Call Python backend for hint generation
        const response = await fetch('http://localhost:8000/qa', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            question: `Generate a helpful hint for: ${question}`,
            context: `The answer is ${answer}. Provide a clue without revealing it.`,
          }),
        });

        if (!response.ok) {
          throw new Error('Hint generation failed');
        }

        const data = await response.json();
        return data.answer || `This is related to ${answer.charAt(0)}...`;
      } catch (error) {
        console.error('Hint generation error:', error);
        return 'Think carefully about this one!';
      } finally {
        setGeneratingHint(false);
      }
    },
    [isInitialized, initialize]
  );

  return {
    generateHint,
    generatingHint,
  };
}
