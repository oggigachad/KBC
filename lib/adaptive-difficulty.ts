/**
 * Adaptive Difficulty System for KBC Quiz Game
 * Selects questions based on player skill level and performance
 */

import { getPlayerSkillLevel, type PlayerProfile } from './player-rating';

export interface Question {
  id: number;
  question: string;
  options: string[];
  answer: string;
  hint: string;
  difficulty?: number;
  category?: string;
  prize?: string;
}

export interface EnhancedQuestion extends Question {
  difficulty: number;
  category: string;
  prize: string;
  prizeIndex: number;
}

// Prize ladder for KBC
const PRIZE_LADDER = [
  { amount: '₹1,000', index: 0 },
  { amount: '₹2,000', index: 1 },
  { amount: '₹3,000', index: 2 },
  { amount: '₹5,000', index: 3 },
  { amount: '₹10,000', index: 4 },
  { amount: '₹20,000', index: 5 },
  { amount: '₹40,000', index: 6 },
  { amount: '₹80,000', index: 7 },
  { amount: '₹1,60,000', index: 8 },
  { amount: '₹3,20,000', index: 9 },
  { amount: '₹6,40,000', index: 10 },
  { amount: '₹12,50,000', index: 11 },
  { amount: '₹25,00,000', index: 12 },
  { amount: '₹50,00,000', index: 13 },
  { amount: '₹7 Crore', index: 14 }
];

// Category keywords for detection
const CATEGORY_KEYWORDS: Record<string, string[]> = {
  Science: ['science', 'physics', 'chemistry', 'biology', 'element', 'atom', 'molecule', 'cell', 'dna', 'planet', 'solar', 'gravity', 'energy', 'force', 'evolution', 'species', 'chemical', 'compound', 'electron', 'proton', 'neutron', 'quantum', 'theory', 'experiment', 'laboratory', 'scientist'],
  History: ['history', 'war', 'battle', 'empire', 'king', 'queen', 'dynasty', 'ancient', 'medieval', 'century', 'revolution', 'independence', 'colonial', 'civilization', 'pharaoh', 'roman', 'greek', 'mughal', 'british', 'freedom', 'movement', 'gandhi', 'nehru', 'historical'],
  Geography: ['geography', 'country', 'capital', 'river', 'mountain', 'ocean', 'continent', 'island', 'lake', 'desert', 'forest', 'border', 'population', 'climate', 'region', 'state', 'city', 'located', 'latitude', 'longitude', 'hemisphere', 'equator', 'pole'],
  Literature: ['literature', 'author', 'book', 'novel', 'poem', 'poet', 'writer', 'story', 'character', 'play', 'drama', 'tragedy', 'comedy', 'shakespeare', 'wrote', 'published', 'literary', 'fiction', 'prose', 'verse', 'chapter', 'epic', 'mythology'],
  Sports: ['sports', 'cricket', 'football', 'tennis', 'hockey', 'olympic', 'world cup', 'champion', 'medal', 'gold', 'silver', 'bronze', 'player', 'team', 'match', 'tournament', 'score', 'goal', 'wicket', 'run', 'race', 'athlete', 'game'],
  Entertainment: ['entertainment', 'movie', 'film', 'actor', 'actress', 'director', 'music', 'song', 'singer', 'album', 'award', 'oscar', 'bollywood', 'hollywood', 'cinema', 'television', 'tv', 'show', 'series', 'episode', 'celebrity'],
  Technology: ['technology', 'computer', 'internet', 'software', 'hardware', 'programming', 'code', 'digital', 'electronic', 'device', 'smartphone', 'app', 'website', 'artificial', 'intelligence', 'machine', 'learning', 'data', 'algorithm', 'network', 'cyber', 'innovation'],
  'General Knowledge': ['general', 'world', 'famous', 'first', 'largest', 'smallest', 'highest', 'longest', 'known', 'called', 'national', 'international', 'symbol', 'logo', 'currency', 'language', 'religion', 'culture', 'tradition', 'festival']
};

/**
 * Detect category from question text
 */
export function detectCategory(questionText: string): string {
  const lowerText = questionText.toLowerCase();
  
  let maxScore = 0;
  let detectedCategory = 'General Knowledge';
  
  for (const [category, keywords] of Object.entries(CATEGORY_KEYWORDS)) {
    let score = 0;
    for (const keyword of keywords) {
      if (lowerText.includes(keyword)) {
        score++;
      }
    }
    if (score > maxScore) {
      maxScore = score;
      detectedCategory = category;
    }
  }
  
  return detectedCategory;
}

/**
 * Estimate difficulty based on question characteristics
 */
export function estimateDifficulty(questionText: string, options: string[]): number {
  const wordCount = questionText.split(' ').length;
  const avgOptionLength = options.reduce((sum, opt) => sum + opt.length, 0) / options.length;
  const hasNumbers = /\d/.test(questionText);
  const hasComplexWords = /specifically|precisely|approximately|technical|scientific/i.test(questionText);
  
  let difficulty = 1;
  
  // Longer questions tend to be harder
  if (wordCount > 20) difficulty++;
  if (wordCount > 35) difficulty++;
  
  // Longer options often indicate harder questions
  if (avgOptionLength > 30) difficulty++;
  
  // Numbers and complex words indicate harder questions
  if (hasNumbers && hasComplexWords) difficulty++;
  
  // Clamp to 1-3 range
  return Math.min(3, Math.max(1, difficulty));
}

/**
 * Enhance a question with metadata
 */
export function enhanceQuestion(question: Question, prizeIndex: number): EnhancedQuestion {
  const difficulty = question.difficulty || estimateDifficulty(question.question, question.options);
  const category = question.category || detectCategory(question.question);
  const prize = question.prize || PRIZE_LADDER[prizeIndex]?.amount || '₹1,000';
  
  return {
    ...question,
    difficulty,
    category,
    prize,
    prizeIndex
  };
}

/**
 * Get prize amount for a question level
 */
export function getPrizeForLevel(level: number): string {
  return PRIZE_LADDER[level]?.amount || '₹1,000';
}

/**
 * Get difficulty distribution based on skill level
 */
function getDifficultyDistribution(skillLevel: number): { easy: number; medium: number; hard: number } {
  switch (skillLevel) {
    case 1: // Beginner - mostly easy
      return { easy: 0.7, medium: 0.25, hard: 0.05 };
    case 2: // Intermediate - balanced towards easy/medium
      return { easy: 0.4, medium: 0.45, hard: 0.15 };
    case 3: // Advanced - balanced
      return { easy: 0.25, medium: 0.45, hard: 0.3 };
    case 4: // Expert - more hard questions
      return { easy: 0.15, medium: 0.35, hard: 0.5 };
    case 5: // Master - mostly hard
      return { easy: 0.1, medium: 0.3, hard: 0.6 };
    default:
      return { easy: 0.4, medium: 0.4, hard: 0.2 };
  }
}

/**
 * Select questions adaptively based on player skill level
 */
export function selectQuestionsAdaptively(
  allQuestions: Question[],
  playerProfile: PlayerProfile | null,
  count: number = 15
): EnhancedQuestion[] {
  const skillLevel = playerProfile ? getPlayerSkillLevel(playerProfile.rating) : 2;
  const distribution = getDifficultyDistribution(skillLevel);
  
  // Enhance all questions with metadata
  const enhancedQuestions = allQuestions.map((q, i) => enhanceQuestion(q, i % 15));
  
  // Separate by difficulty
  const easyQuestions = enhancedQuestions.filter(q => q.difficulty === 1);
  const mediumQuestions = enhancedQuestions.filter(q => q.difficulty === 2);
  const hardQuestions = enhancedQuestions.filter(q => q.difficulty === 3);
  
  // Calculate how many of each difficulty
  const easyCount = Math.round(count * distribution.easy);
  const mediumCount = Math.round(count * distribution.medium);
  const hardCount = count - easyCount - mediumCount;
  
  // Shuffle and select
  const shuffle = <T>(arr: T[]): T[] => [...arr].sort(() => Math.random() - 0.5);
  
  const selectedQuestions: EnhancedQuestion[] = [];
  
  // Select from each difficulty pool (with fallbacks)
  const easySelected = shuffle(easyQuestions).slice(0, easyCount);
  const mediumSelected = shuffle(mediumQuestions).slice(0, mediumCount);
  const hardSelected = shuffle(hardQuestions).slice(0, hardCount);
  
  selectedQuestions.push(...easySelected, ...mediumSelected, ...hardSelected);
  
  // If we don't have enough, fill with random questions
  if (selectedQuestions.length < count) {
    const remaining = shuffle(enhancedQuestions.filter(
      q => !selectedQuestions.some(s => s.id === q.id)
    )).slice(0, count - selectedQuestions.length);
    selectedQuestions.push(...remaining);
  }
  
  // Sort by prize index (easier to harder)
  const sortedQuestions = selectedQuestions.slice(0, count).sort((a, b) => a.difficulty - b.difficulty);
  
  // Assign prize indices based on position
  return sortedQuestions.map((q, index) => ({
    ...q,
    prizeIndex: index,
    prize: PRIZE_LADDER[index].amount
  }));
}

/**
 * Get the next question difficulty based on recent performance
 */
export function getNextQuestionDifficulty(
  currentDifficulty: number,
  recentCorrect: number,
  recentTotal: number
): number {
  if (recentTotal < 2) return currentDifficulty;
  
  const accuracy = recentCorrect / recentTotal;
  
  // Increase difficulty if doing well
  if (accuracy >= 0.8 && currentDifficulty < 3) {
    return currentDifficulty + 1;
  }
  
  // Decrease difficulty if struggling
  if (accuracy <= 0.4 && currentDifficulty > 1) {
    return currentDifficulty - 1;
  }
  
  return currentDifficulty;
}

/**
 * Calculate performance bonus based on time and accuracy
 */
export function calculatePerformanceBonus(
  timeTaken: number,
  maxTime: number,
  isCorrect: boolean,
  usedLifeline: boolean
): number {
  if (!isCorrect) return 0;
  
  let bonus = 100; // Base bonus for correct answer
  
  // Time bonus (faster = more bonus)
  const timeRatio = 1 - (timeTaken / maxTime);
  bonus += Math.round(timeRatio * 50);
  
  // Penalty for using lifeline
  if (usedLifeline) {
    bonus = Math.round(bonus * 0.7);
  }
  
  return bonus;
}

/**
 * Get recommended categories based on player weaknesses
 */
export function getRecommendedCategories(profile: PlayerProfile): string[] {
  const weakCategories: { category: string; accuracy: number }[] = [];
  
  for (const [category, stats] of Object.entries(profile.categoryStats)) {
    if (stats.total >= 2) {
      const accuracy = stats.correct / stats.total;
      if (accuracy < 0.6) {
        weakCategories.push({ category, accuracy });
      }
    }
  }
  
  // Sort by accuracy (lowest first)
  weakCategories.sort((a, b) => a.accuracy - b.accuracy);
  
  return weakCategories.slice(0, 3).map(wc => wc.category);
}

/**
 * Get difficulty description
 */
export function getDifficultyLabel(difficulty: number): string {
  switch (difficulty) {
    case 1: return 'Easy';
    case 2: return 'Medium';
    case 3: return 'Hard';
    default: return 'Unknown';
  }
}

/**
 * Get difficulty color
 */
export function getDifficultyColor(difficulty: number): string {
  switch (difficulty) {
    case 1: return 'text-green-400 bg-green-400/20';
    case 2: return 'text-yellow-400 bg-yellow-400/20';
    case 3: return 'text-red-400 bg-red-400/20';
    default: return 'text-gray-400 bg-gray-400/20';
  }
}
