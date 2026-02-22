/**
 * Analytics System for KBC Quiz Game
 * Collects ML training data and provides insights
 */

import { getAllProfiles, type PlayerProfile, type QuestionAttempt, getPlayerSkillLevel, getSkillLevelName } from './player-rating';

export interface GameSession {
  id: string;
  playerName: string;
  playerRating: number;
  skillLevel: string;
  startTime: string;
  endTime: string;
  duration: number;
  totalQuestions: number;
  correctAnswers: number;
  accuracy: number;
  finalScore: number;
  prizeMoney: string;
  lifelinesUsed: string[];
  questionAttempts: QuestionAttempt[];
}

export interface AnalyticsOverview {
  totalPlayers: number;
  totalGames: number;
  totalQuestions: number;
  avgAccuracy: number;
  avgRating: number;
  topPlayers: { name: string; rating: number; games: number }[];
  difficultyBreakdown: {
    easy: { total: number; correct: number; accuracy: number };
    medium: { total: number; correct: number; accuracy: number };
    hard: { total: number; correct: number; accuracy: number };
  };
  categoryBreakdown: Record<string, { total: number; correct: number; accuracy: number }>;
  lifelineUsage: {
    fiftyFifty: number;
    audiencePoll: number;
    askExpert: number;
  };
}

export interface MLTrainingData {
  features: {
    question_index: number;
    difficulty: number;
    category_encoded: number;
    player_rating: number;
    player_skill_level: number;
    time_taken: number;
    used_lifeline: number;
    lifeline_type_encoded: number;
    previous_correct: number;
    running_accuracy: number;
    streak: number;
  };
  target: {
    correct: number;
  };
}

const SESSIONS_STORAGE_KEY = 'kbc_game_sessions';

/**
 * Get all game sessions from localStorage
 */
export function getAllSessions(): GameSession[] {
  if (typeof window === 'undefined') return [];
  
  try {
    const stored = localStorage.getItem(SESSIONS_STORAGE_KEY);
    return stored ? JSON.parse(stored) : [];
  } catch {
    return [];
  }
}

/**
 * Save a game session
 */
export function saveGameSession(session: GameSession): void {
  if (typeof window === 'undefined') return;
  
  const sessions = getAllSessions();
  sessions.push(session);
  
  // Keep only last 1000 sessions to manage storage
  const trimmedSessions = sessions.slice(-1000);
  localStorage.setItem(SESSIONS_STORAGE_KEY, JSON.stringify(trimmedSessions));
}

/**
 * Create a game session from attempt data
 */
export function createGameSession(
  playerName: string,
  playerRating: number,
  startTime: number,
  questionAttempts: QuestionAttempt[],
  lifelinesUsed: string[],
  finalScore: number,
  prizeMoney: string
): GameSession {
  const endTime = Date.now();
  const correctAnswers = questionAttempts.filter(q => q.correct).length;
  
  return {
    id: `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
    playerName,
    playerRating,
    skillLevel: getSkillLevelName(getPlayerSkillLevel(playerRating)),
    startTime: new Date(startTime).toISOString(),
    endTime: new Date(endTime).toISOString(),
    duration: Math.round((endTime - startTime) / 1000),
    totalQuestions: questionAttempts.length,
    correctAnswers,
    accuracy: questionAttempts.length > 0 ? correctAnswers / questionAttempts.length : 0,
    finalScore,
    prizeMoney,
    lifelinesUsed,
    questionAttempts
  };
}

/**
 * Get analytics overview
 */
export function getAnalyticsOverview(): AnalyticsOverview {
  const profiles = getAllProfiles();
  const sessions = getAllSessions();
  
  const profileValues = Object.values(profiles);
  
  // Calculate aggregate stats
  const totalPlayers = profileValues.length;
  const totalGames = profileValues.reduce((sum, p) => sum + p.gamesPlayed, 0);
  const totalQuestions = profileValues.reduce((sum, p) => sum + p.questionsAnswered, 0);
  const totalCorrect = profileValues.reduce((sum, p) => sum + p.correctAnswers, 0);
  const avgAccuracy = totalQuestions > 0 ? totalCorrect / totalQuestions : 0;
  const avgRating = totalPlayers > 0 
    ? profileValues.reduce((sum, p) => sum + p.rating, 0) / totalPlayers 
    : 1200;
  
  // Top players by rating
  const topPlayers = profileValues
    .sort((a, b) => b.rating - a.rating)
    .slice(0, 10)
    .map(p => ({ name: p.name, rating: p.rating, games: p.gamesPlayed }));
  
  // Difficulty breakdown
  const difficultyBreakdown = {
    easy: { total: 0, correct: 0, accuracy: 0 },
    medium: { total: 0, correct: 0, accuracy: 0 },
    hard: { total: 0, correct: 0, accuracy: 0 }
  };
  
  profileValues.forEach(p => {
    difficultyBreakdown.easy.total += p.difficultyStats.easy.total;
    difficultyBreakdown.easy.correct += p.difficultyStats.easy.correct;
    difficultyBreakdown.medium.total += p.difficultyStats.medium.total;
    difficultyBreakdown.medium.correct += p.difficultyStats.medium.correct;
    difficultyBreakdown.hard.total += p.difficultyStats.hard.total;
    difficultyBreakdown.hard.correct += p.difficultyStats.hard.correct;
  });
  
  difficultyBreakdown.easy.accuracy = difficultyBreakdown.easy.total > 0 
    ? difficultyBreakdown.easy.correct / difficultyBreakdown.easy.total : 0;
  difficultyBreakdown.medium.accuracy = difficultyBreakdown.medium.total > 0 
    ? difficultyBreakdown.medium.correct / difficultyBreakdown.medium.total : 0;
  difficultyBreakdown.hard.accuracy = difficultyBreakdown.hard.total > 0 
    ? difficultyBreakdown.hard.correct / difficultyBreakdown.hard.total : 0;
  
  // Category breakdown
  const categoryBreakdown: Record<string, { total: number; correct: number; accuracy: number }> = {};
  
  profileValues.forEach(p => {
    for (const [category, stats] of Object.entries(p.categoryStats)) {
      if (!categoryBreakdown[category]) {
        categoryBreakdown[category] = { total: 0, correct: 0, accuracy: 0 };
      }
      categoryBreakdown[category].total += stats.total;
      categoryBreakdown[category].correct += stats.correct;
    }
  });
  
  for (const stats of Object.values(categoryBreakdown)) {
    stats.accuracy = stats.total > 0 ? stats.correct / stats.total : 0;
  }
  
  // Lifeline usage
  const lifelineUsage = {
    fiftyFifty: profileValues.reduce((sum, p) => sum + p.lifelines.fiftyFiftyUsed, 0),
    audiencePoll: profileValues.reduce((sum, p) => sum + p.lifelines.audiencePollUsed, 0),
    askExpert: profileValues.reduce((sum, p) => sum + p.lifelines.askExpertUsed, 0)
  };
  
  return {
    totalPlayers,
    totalGames,
    totalQuestions,
    avgAccuracy,
    avgRating,
    topPlayers,
    difficultyBreakdown,
    categoryBreakdown,
    lifelineUsage
  };
}

// Category encoding for ML
const CATEGORY_ENCODING: Record<string, number> = {
  'Science': 0,
  'History': 1,
  'Geography': 2,
  'Literature': 3,
  'Sports': 4,
  'Entertainment': 5,
  'Technology': 6,
  'General Knowledge': 7
};

// Lifeline type encoding
const LIFELINE_ENCODING: Record<string, number> = {
  'none': 0,
  'fiftyFifty': 1,
  'audiencePoll': 2,
  'askExpert': 3
};

/**
 * Export ML training data in format suitable for model training
 */
export function exportMLTrainingData(): MLTrainingData[] {
  const sessions = getAllSessions();
  const trainingData: MLTrainingData[] = [];
  
  sessions.forEach(session => {
    session.questionAttempts.forEach(attempt => {
      trainingData.push({
        features: {
          question_index: attempt.questionIndex,
          difficulty: attempt.difficulty,
          category_encoded: CATEGORY_ENCODING[attempt.category] ?? 7,
          player_rating: attempt.playerRatingAtTime,
          player_skill_level: getPlayerSkillLevel(attempt.playerRatingAtTime),
          time_taken: attempt.timeTaken,
          used_lifeline: attempt.usedLifeline ? 1 : 0,
          lifeline_type_encoded: LIFELINE_ENCODING[attempt.lifelineType || 'none'] ?? 0,
          previous_correct: attempt.previousCorrect,
          running_accuracy: attempt.runningAccuracy,
          streak: attempt.previousCorrect // Simplified streak
        },
        target: {
          correct: attempt.correct ? 1 : 0
        }
      });
    });
  });
  
  return trainingData;
}

/**
 * Export training data as CSV string
 */
export function exportMLTrainingDataAsCSV(): string {
  const data = exportMLTrainingData();
  
  if (data.length === 0) return '';
  
  // CSV header
  const headers = [
    'question_index',
    'difficulty',
    'category_encoded',
    'player_rating',
    'player_skill_level',
    'time_taken',
    'used_lifeline',
    'lifeline_type_encoded',
    'previous_correct',
    'running_accuracy',
    'streak',
    'correct'
  ];
  
  const rows = [headers.join(',')];
  
  data.forEach(d => {
    const row = [
      d.features.question_index,
      d.features.difficulty,
      d.features.category_encoded,
      d.features.player_rating,
      d.features.player_skill_level,
      d.features.time_taken,
      d.features.used_lifeline,
      d.features.lifeline_type_encoded,
      d.features.previous_correct,
      d.features.running_accuracy.toFixed(3),
      d.features.streak,
      d.target.correct
    ];
    rows.push(row.join(','));
  });
  
  return rows.join('\n');
}

/**
 * Get player performance trends
 */
export function getPlayerTrends(playerName: string): {
  ratingTrend: { date: string; rating: number }[];
  accuracyTrend: { session: string; accuracy: number }[];
  categoryProgress: Record<string, { accuracy: number; improvement: number }>;
} {
  const profile = getAllProfiles()[playerName];
  const sessions = getAllSessions().filter(s => s.playerName === playerName);
  
  if (!profile) {
    return {
      ratingTrend: [],
      accuracyTrend: [],
      categoryProgress: {}
    };
  }
  
  // Rating trend from profile
  const ratingTrend = profile.ratingHistory;
  
  // Accuracy trend from sessions
  const accuracyTrend = sessions.slice(-20).map((s, i) => ({
    session: `Game ${i + 1}`,
    accuracy: s.accuracy
  }));
  
  // Category progress (current accuracy vs initial)
  const categoryProgress: Record<string, { accuracy: number; improvement: number }> = {};
  
  for (const [category, stats] of Object.entries(profile.categoryStats)) {
    if (stats.total >= 3) {
      const accuracy = stats.correct / stats.total;
      // Estimate improvement based on how far above 50% they are
      const improvement = accuracy - 0.5;
      categoryProgress[category] = { accuracy, improvement };
    }
  }
  
  return {
    ratingTrend,
    accuracyTrend,
    categoryProgress
  };
}

/**
 * Analyze question difficulty accuracy (for adjusting question difficulty ratings)
 */
export function analyzeQuestionDifficulty(): {
  questionId: number;
  expectedDifficulty: number;
  actualDifficulty: number;
  attempts: number;
  accuracy: number;
}[] {
  const sessions = getAllSessions();
  const questionStats: Record<number, { correct: number; total: number; difficulty: number }> = {};
  
  sessions.forEach(session => {
    session.questionAttempts.forEach(attempt => {
      if (!questionStats[attempt.questionId]) {
        questionStats[attempt.questionId] = { correct: 0, total: 0, difficulty: attempt.difficulty };
      }
      questionStats[attempt.questionId].total++;
      if (attempt.correct) {
        questionStats[attempt.questionId].correct++;
      }
    });
  });
  
  return Object.entries(questionStats)
    .filter(([, stats]) => stats.total >= 5)
    .map(([id, stats]) => {
      const accuracy = stats.correct / stats.total;
      // Infer actual difficulty from accuracy
      let actualDifficulty = 2;
      if (accuracy >= 0.7) actualDifficulty = 1;
      else if (accuracy <= 0.3) actualDifficulty = 3;
      
      return {
        questionId: parseInt(id),
        expectedDifficulty: stats.difficulty,
        actualDifficulty,
        attempts: stats.total,
        accuracy
      };
    })
    .filter(q => q.expectedDifficulty !== q.actualDifficulty);
}

/**
 * Get session statistics for a time period
 */
export function getSessionStats(days: number = 7): {
  totalSessions: number;
  avgDuration: number;
  avgScore: number;
  avgAccuracy: number;
  peakHour: number;
} {
  const sessions = getAllSessions();
  const cutoff = Date.now() - (days * 24 * 60 * 60 * 1000);
  
  const recentSessions = sessions.filter(s => new Date(s.startTime).getTime() > cutoff);
  
  if (recentSessions.length === 0) {
    return {
      totalSessions: 0,
      avgDuration: 0,
      avgScore: 0,
      avgAccuracy: 0,
      peakHour: 0
    };
  }
  
  const avgDuration = recentSessions.reduce((sum, s) => sum + s.duration, 0) / recentSessions.length;
  const avgScore = recentSessions.reduce((sum, s) => sum + s.finalScore, 0) / recentSessions.length;
  const avgAccuracy = recentSessions.reduce((sum, s) => sum + s.accuracy, 0) / recentSessions.length;
  
  // Find peak hour
  const hourCounts: Record<number, number> = {};
  recentSessions.forEach(s => {
    const hour = new Date(s.startTime).getHours();
    hourCounts[hour] = (hourCounts[hour] || 0) + 1;
  });
  
  let peakHour = 0;
  let maxCount = 0;
  for (const [hour, count] of Object.entries(hourCounts)) {
    if (count > maxCount) {
      maxCount = count;
      peakHour = parseInt(hour);
    }
  }
  
  return {
    totalSessions: recentSessions.length,
    avgDuration: Math.round(avgDuration),
    avgScore: Math.round(avgScore * 10) / 10,
    avgAccuracy: Math.round(avgAccuracy * 1000) / 10,
    peakHour
  };
}

/**
 * Clear all analytics data (for testing/reset)
 */
export function clearAnalyticsData(): void {
  if (typeof window === 'undefined') return;
  localStorage.removeItem(SESSIONS_STORAGE_KEY);
}
