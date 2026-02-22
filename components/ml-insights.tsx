'use client';

import React, { useState, useEffect } from 'react';
import { useMLService, useQuestionDifficulty, useQuestionSimilarity } from '@/hooks/use-ml-service';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Loader2, Brain, Search, Sparkles, BarChart3, Lightbulb } from 'lucide-react';

interface Question {
  id: number;
  question: string;
  options: string[];
  answer: string;
  hint: string;
}

interface MLInsightsProps {
  currentQuestion: Question;
  allQuestions: Question[];
}

/**
 * ML Insights Component
 * Shows AI-powered analysis of questions using various models
 */
export function MLInsights({ currentQuestion, allQuestions }: MLInsightsProps) {
  const {
    isInitialized,
    isLoading,
    error,
    analyzeQuestion,
    findSimilarQuestions,
    getStats,
  } = useMLService({ autoInitialize: true });

  const [analysis, setAnalysis] = useState<{
    difficulty: { difficulty: string; confidence: number; category: string } | null;
    similar: { question: Question; similarity: number }[];
  }>({
    difficulty: null,
    similar: [],
  });

  const [analyzing, setAnalyzing] = useState(false);

  useEffect(() => {
    async function analyze() {
      if (!isInitialized || !currentQuestion) return;

      setAnalyzing(true);
      try {
        // Analyze difficulty
        const result = await analyzeQuestion(currentQuestion.question);
        
        // Find similar questions
        const similar = await findSimilarQuestions(
          currentQuestion.question,
          allQuestions.filter(q => q.id !== currentQuestion.id),
          3
        );

        setAnalysis({
          difficulty: result.difficulty,
          similar,
        });
      } catch (err) {
        console.error('Analysis failed:', err);
      } finally {
        setAnalyzing(false);
      }
    }

    analyze();
  }, [currentQuestion, isInitialized, analyzeQuestion, findSimilarQuestions, allQuestions]);

  if (isLoading) {
    return (
      <Card className="bg-gradient-to-br from-purple-900/50 to-blue-900/50 border-purple-500/30">
        <CardContent className="flex items-center justify-center py-8">
          <Loader2 className="h-6 w-6 animate-spin text-purple-400 mr-2" />
          <span className="text-purple-200">Initializing AI Models...</span>
        </CardContent>
      </Card>
    );
  }

  if (error) {
    return (
      <Card className="bg-red-900/30 border-red-500/30">
        <CardContent className="py-4">
          <p className="text-red-400 text-sm">ML Service Error: {error}</p>
        </CardContent>
      </Card>
    );
  }

  const stats = getStats();
  const difficultyColors = {
    easy: 'bg-green-500',
    medium: 'bg-yellow-500',
    hard: 'bg-red-500',
  };

  return (
    <Card className="bg-gradient-to-br from-purple-900/50 to-blue-900/50 border-purple-500/30">
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2 text-purple-200">
          <Brain className="h-5 w-5" />
          AI Insights
          {analyzing && <Loader2 className="h-4 w-4 animate-spin" />}
        </CardTitle>
        <CardDescription className="text-purple-300/70">
          Powered by TransE, ComplEx, T5, and RoBERTa models
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Difficulty Analysis */}
        {analysis.difficulty && (
          <div className="space-y-2">
            <div className="flex items-center justify-between">
              <span className="text-sm text-purple-200 flex items-center gap-1">
                <BarChart3 className="h-4 w-4" />
                Difficulty
              </span>
              <Badge
                className={`${difficultyColors[analysis.difficulty.difficulty as keyof typeof difficultyColors]} text-white capitalize`}
              >
                {analysis.difficulty.difficulty}
              </Badge>
            </div>
            <Progress
              value={analysis.difficulty.confidence * 100}
              className="h-2 bg-purple-900/50"
            />
            <p className="text-xs text-purple-300/70">
              Category: {analysis.difficulty.category} • Confidence:{' '}
              {Math.round(analysis.difficulty.confidence * 100)}%
            </p>
          </div>
        )}

        {/* Similar Questions */}
        {analysis.similar.length > 0 && (
          <div className="space-y-2">
            <span className="text-sm text-purple-200 flex items-center gap-1">
              <Search className="h-4 w-4" />
              Similar Questions
            </span>
            <div className="space-y-1.5">
              {analysis.similar.map((item, idx) => (
                <div
                  key={idx}
                  className="text-xs bg-purple-900/30 rounded px-2 py-1.5 flex items-center justify-between"
                >
                  <span className="text-purple-200 truncate max-w-[200px]">
                    {item.question.question}
                  </span>
                  <Badge variant="outline" className="text-purple-300 border-purple-500/50 ml-2">
                    {Math.round(item.similarity * 100)}%
                  </Badge>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Model Stats */}
        <div className="pt-2 border-t border-purple-500/20">
          <div className="flex items-center justify-between text-xs text-purple-300/70">
            <span>Models Active</span>
            <div className="flex gap-1">
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-green-500/50 text-green-400">
                TransE
              </Badge>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-blue-500/50 text-blue-400">
                RoBERTa
              </Badge>
              <Badge variant="outline" className="text-[10px] px-1.5 py-0 border-purple-500/50 text-purple-400">
                T5
              </Badge>
            </div>
          </div>
          {stats.knowledgeGraphStats && (
            <p className="text-xs text-purple-300/50 mt-1">
              Knowledge Graph: {stats.knowledgeGraphStats.entityCount} entities,{' '}
              {stats.knowledgeGraphStats.tripleCount} facts
            </p>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * AI Hint Generator Component
 */
export function AIHintGenerator({
  question,
  answer,
  onHintGenerated,
}: {
  question: string;
  answer: string;
  onHintGenerated: (hint: string) => void;
}) {
  const [generating, setGenerating] = useState(false);
  const [hint, setHint] = useState<string | null>(null);

  const generateHint = async () => {
    setGenerating(true);
    try {
      // Try Python backend first
      const response = await fetch('http://localhost:8000/qa', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          question: `Generate a clever hint for this quiz question without revealing the answer: ${question}`,
          context: `The correct answer is "${answer}". Create a helpful clue that guides the player.`,
        }),
      });

      if (response.ok) {
        const data = await response.json();
        setHint(data.answer);
        onHintGenerated(data.answer);
      } else {
        throw new Error('Backend unavailable');
      }
    } catch {
      // Fallback to simple hint
      const fallbackHint = `Think about ${answer.charAt(0).toUpperCase()}...`;
      setHint(fallbackHint);
      onHintGenerated(fallbackHint);
    } finally {
      setGenerating(false);
    }
  };

  return (
    <div className="flex items-center gap-2">
      <Button
        size="sm"
        variant="outline"
        onClick={generateHint}
        disabled={generating || !!hint}
        className="border-amber-500/50 text-amber-400 hover:bg-amber-500/20"
      >
        {generating ? (
          <Loader2 className="h-4 w-4 animate-spin mr-1" />
        ) : (
          <Lightbulb className="h-4 w-4 mr-1" />
        )}
        {hint ? 'Hint Generated' : 'AI Hint'}
      </Button>
      {hint && (
        <span className="text-sm text-amber-300 italic">"{hint}"</span>
      )}
    </div>
  );
}

/**
 * Question Generator Panel
 */
export function QuestionGeneratorPanel({
  onQuestionsGenerated,
}: {
  onQuestionsGenerated: (questions: Question[]) => void;
}) {
  const { generateQuestions, isInitialized } = useMLService();
  const [topic, setTopic] = useState('');
  const [generating, setGenerating] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleGenerate = async () => {
    if (!topic.trim()) return;

    setGenerating(true);
    setError(null);

    try {
      const templates = [
        { topic, context: `Facts about ${topic}`, difficulty: 'easy' as const },
        { topic, context: `Details about ${topic}`, difficulty: 'medium' as const },
        { topic, context: `Advanced knowledge of ${topic}`, difficulty: 'hard' as const },
      ];

      const generated = await generateQuestions(templates);

      if (generated.length > 0) {
        const questions: Question[] = generated.map((q, idx) => ({
          id: Date.now() + idx,
          question: q.question,
          options: q.options,
          answer: q.answer,
          hint: q.hint,
        }));
        onQuestionsGenerated(questions);
      } else {
        setError('Could not generate questions. Try a different topic.');
      }
    } catch (err) {
      setError('Generation failed. Make sure the ML backend is running.');
    } finally {
      setGenerating(false);
    }
  };

  return (
    <Card className="bg-gradient-to-br from-emerald-900/50 to-teal-900/50 border-emerald-500/30">
      <CardHeader>
        <CardTitle className="text-lg flex items-center gap-2 text-emerald-200">
          <Sparkles className="h-5 w-5" />
          AI Question Generator
        </CardTitle>
        <CardDescription className="text-emerald-300/70">
          Generate new quiz questions using T5 and BART models
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="flex gap-2">
          <input
            type="text"
            value={topic}
            onChange={(e) => setTopic(e.target.value)}
            placeholder="Enter a topic (e.g., World History, Science)"
            className="flex-1 px-3 py-2 bg-emerald-950/50 border border-emerald-500/30 rounded-md text-emerald-100 placeholder:text-emerald-500/50 focus:outline-none focus:ring-2 focus:ring-emerald-500/50"
          />
          <Button
            onClick={handleGenerate}
            disabled={generating || !isInitialized || !topic.trim()}
            className="bg-emerald-600 hover:bg-emerald-700"
          >
            {generating ? (
              <Loader2 className="h-4 w-4 animate-spin" />
            ) : (
              'Generate'
            )}
          </Button>
        </div>
        {error && <p className="text-red-400 text-sm">{error}</p>}
      </CardContent>
    </Card>
  );
}

export default MLInsights;
