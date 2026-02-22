/**
 * ELO-based Player Rating System for KBC Quiz Game
 * Tracks player skill level and adapts difficulty accordingly
 */

// Constants for ELO calculation
const K_FACTOR = 32; // Standard K-factor for rating changes
const INITIAL_RATING = 1200; // Starting rating for new players
const MIN_RATING = 100;
const MAX_RATING = 3000;

// Skill levels based on ELO rating
export const SKILL_LEVELS = {
  BEGINNER: { min: 0, max: 1000, name: 'Beginner', level: 1 },
  INTERMEDIATE: { min: 1001, max: 1400, name: 'Intermediate', level: 2 },
  ADVANCED: { min: 1401, max: 1800, name: 'Advanced', level: 3 },
  EXPERT: { min: 1801, max: 2200, name: 'Expert', level: 4 },
  MASTER: { min: 2201, max: 3000, name: 'Master', level: 5 }
};

// Difficulty rating mappings
const DIFFICULTY_RATINGS: Record<number, number> = {
  1: 800,   // Easy questions
  2: 1200,  // Medium questions  
  3: 1600   // Hard questions
};

export interface PlayerProfile {
  name: string;
  rating: number;
  gamesPlayed: number;
  questionsAnswered: number;
  correctAnswers: number;
  wrongAnswers: number;
  totalTimePlayed: number;
  avgTimePerQuestion: number;
  streak: number;
  maxStreak: number;
  lastPlayed: string;
  difficultyStats: {
    easy: { correct: number; total: number };
    medium: { correct: number; total: number };
    hard: { correct: number; total: number };
  };
  categoryStats: Record<string, { correct: number; total: number }>;
  lifelines: {
    fiftyFiftyUsed: number;
    audiencePollUsed: number;
    askExpertUsed: number;
  };
  ratingHistory: { date: string; rating: number }[];
}

export interface SessionData {
  startTime: number;
  questionsAttempted: QuestionAttempt[];
  lifelinesUsed: string[];
  finalScore: number;
  prizeMoney: string;
}

export interface QuestionAttempt {
  questionId: number;
  questionIndex: number;
  difficulty: number;
  category: string;
  playerRatingAtTime: number;
  timeTaken: number;
  usedLifeline: boolean;
  lifelineType?: string;
  previousCorrect: number;
  runningAccuracy: number;
  correct: boolean;
}

const STORAGE_KEY = 'kbc_player_profiles';

/**
 * Get all player profiles from localStorage
 */
export function getAllProfiles(): Record<string, PlayerProfile> {
  if (typeof window === 'undefined') return {};
  
  try {
    const stored = localStorage.getItem(STORAGE_KEY);
    return stored ? JSON.parse(stored) : {};
  } catch {
    return {};
  }
}

/**
 * Save all player profiles to localStorage
 */
function saveProfiles(profiles: Record<string, PlayerProfile>): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(STORAGE_KEY, JSON.stringify(profiles));
}

/**
 * Create a new player profile
 */
function createNewProfile(name: string): PlayerProfile {
  return {
    name,
    rating: INITIAL_RATING,
    gamesPlayed: 0,
    questionsAnswered: 0,
    correctAnswers: 0,
    wrongAnswers: 0,
    totalTimePlayed: 0,
    avgTimePerQuestion: 0,
    streak: 0,
    maxStreak: 0,
    lastPlayed: new Date().toISOString(),
    difficultyStats: {
      easy: { correct: 0, total: 0 },
      medium: { correct: 0, total: 0 },
      hard: { correct: 0, total: 0 }
    },
    categoryStats: {},
    lifelines: {
      fiftyFiftyUsed: 0,
      audiencePollUsed: 0,
      askExpertUsed: 0
    },
    ratingHistory: [{ date: new Date().toISOString(), rating: INITIAL_RATING }]
  };
}

/**
 * Get or create a player profile
 */
export function getPlayerProfile(playerName: string): PlayerProfile {
  if (!playerName) {
    return createNewProfile('Guest');
  }

  const profiles = getAllProfiles();
  if (!profiles[playerName]) {
    profiles[playerName] = createNewProfile(playerName);
    saveProfiles(profiles);
  }
  return profiles[playerName];
}

/**
 * Calculate expected score using ELO formula
 */
function calculateExpectedScore(playerRating: number, questionRating: number): number {
  return 1 / (1 + Math.pow(10, (questionRating - playerRating) / 400));
}

/**
 * Update player rating after answering a question
 */
export function updatePlayerRating(
  playerName: string,
  questionDifficulty: number,
  isCorrect: boolean,
  timeTaken: number,
  category?: string,
  usedLifeline?: boolean
): PlayerProfile {
  const profiles = getAllProfiles();
  let profile = profiles[playerName] || createNewProfile(playerName);

  const difficultyKey = questionDifficulty === 1 ? 'easy' : questionDifficulty === 2 ? 'medium' : 'hard';
  const questionRating = DIFFICULTY_RATINGS[questionDifficulty] || 1200;

  // ELO calculation with lifeline penalty
  const expectedScore = calculateExpectedScore(profile.rating, questionRating);
  const actualScore = isCorrect ? 1 : 0;
  
  // Reduce K-factor if lifeline was used (less rating change)
  const adjustedK = usedLifeline ? K_FACTOR * 0.5 : K_FACTOR;
  
  // Time bonus/penalty (faster = more rating gain, slower = less)
  const timeMultiplier = timeTaken < 10 ? 1.2 : timeTaken > 30 ? 0.8 : 1.0;
  
  let ratingChange = adjustedK * (actualScore - expectedScore) * timeMultiplier;
  ratingChange = Math.round(ratingChange);

  // Update rating with bounds
  profile.rating = Math.max(MIN_RATING, Math.min(MAX_RATING, profile.rating + ratingChange));

  // Update statistics
  profile.questionsAnswered++;
  if (isCorrect) {
    profile.correctAnswers++;
    profile.streak++;
    profile.maxStreak = Math.max(profile.maxStreak, profile.streak);
  } else {
    profile.wrongAnswers++;
    profile.streak = 0;
  }

  // Update difficulty stats
  profile.difficultyStats[difficultyKey].total++;
  if (isCorrect) {
    profile.difficultyStats[difficultyKey].correct++;
  }

  // Update category stats
  if (category) {
    if (!profile.categoryStats[category]) {
      profile.categoryStats[category] = { correct: 0, total: 0 };
    }
    profile.categoryStats[category].total++;
    if (isCorrect) {
      profile.categoryStats[category].correct++;
    }
  }

  // Update time stats
  profile.totalTimePlayed += timeTaken;
  profile.avgTimePerQuestion = profile.totalTimePlayed / profile.questionsAnswered;

  // Update rating history (keep last 50 entries)
  profile.ratingHistory.push({ date: new Date().toISOString(), rating: profile.rating });
  if (profile.ratingHistory.length > 50) {
    profile.ratingHistory = profile.ratingHistory.slice(-50);
  }

  profile.lastPlayed = new Date().toISOString();

  // Save updated profile
  profiles[playerName] = profile;
  saveProfiles(profiles);

  return profile;
}

/**
 * Track lifeline usage
 */
export function trackLifelineUsage(
  playerName: string,
  lifelineType: 'fiftyFifty' | 'audiencePoll' | 'askExpert'
): void {
  const profiles = getAllProfiles();
  const profile = profiles[playerName];
  if (!profile) return;

  if (lifelineType === 'fiftyFifty') {
    profile.lifelines.fiftyFiftyUsed++;
  } else if (lifelineType === 'audiencePoll') {
    profile.lifelines.audiencePollUsed++;
  } else if (lifelineType === 'askExpert') {
    profile.lifelines.askExpertUsed++;
  }

  profiles[playerName] = profile;
  saveProfiles(profiles);
}

/**
 * Complete a game session
 */
export function completeGameSession(
  playerName: string,
  finalScore: number,
  totalTime: number
): PlayerProfile {
  const profiles = getAllProfiles();
  let profile = profiles[playerName] || createNewProfile(playerName);

  profile.gamesPlayed++;
  profile.lastPlayed = new Date().toISOString();

  profiles[playerName] = profile;
  saveProfiles(profiles);

  return profile;
}

/**
 * Get player skill level based on rating
 */
export function getPlayerSkillLevel(rating: number): number {
  if (rating <= SKILL_LEVELS.BEGINNER.max) return 1;
  if (rating <= SKILL_LEVELS.INTERMEDIATE.max) return 2;
  if (rating <= SKILL_LEVELS.ADVANCED.max) return 3;
  if (rating <= SKILL_LEVELS.EXPERT.max) return 4;
  return 5;
}

/**
 * Get skill level name
 */
export function getSkillLevelName(level: number): string {
  switch (level) {
    case 1: return 'Beginner';
    case 2: return 'Intermediate';
    case 3: return 'Advanced';
    case 4: return 'Expert';
    case 5: return 'Master';
    default: return 'Unknown';
  }
}

/**
 * Get skill level color
 */
export function getSkillLevelColor(level: number): string {
  switch (level) {
    case 1: return 'text-gray-400';
    case 2: return 'text-green-400';
    case 3: return 'text-blue-400';
    case 4: return 'text-purple-400';
    case 5: return 'text-yellow-400';
    default: return 'text-white';
  }
}

/**
 * Get weak categories for a player
 */
export function getWeakCategories(profile: PlayerProfile, minAttempts: number = 3): string[] {
  const weakCategories: string[] = [];

  for (const [category, stats] of Object.entries(profile.categoryStats)) {
    if (stats.total >= minAttempts) {
      const accuracy = stats.correct / stats.total;
      if (accuracy < 0.5) {
        weakCategories.push(category);
      }
    }
  }

  return weakCategories.sort((a, b) => {
    const accA = profile.categoryStats[a].correct / profile.categoryStats[a].total;
    const accB = profile.categoryStats[b].correct / profile.categoryStats[b].total;
    return accA - accB;
  });
}

/**
 * Get strong categories for a player
 */
export function getStrongCategories(profile: PlayerProfile, minAttempts: number = 3): string[] {
  const strongCategories: string[] = [];

  for (const [category, stats] of Object.entries(profile.categoryStats)) {
    if (stats.total >= minAttempts) {
      const accuracy = stats.correct / stats.total;
      if (accuracy >= 0.7) {
        strongCategories.push(category);
      }
    }
  }

  return strongCategories.sort((a, b) => {
    const accA = profile.categoryStats[a].correct / profile.categoryStats[a].total;
    const accB = profile.categoryStats[b].correct / profile.categoryStats[b].total;
    return accB - accA;
  });
}

/**
 * Get all player ratings sorted by rating
 */
export function getAllPlayerRatings(): { name: string; rating: number; skillLevel: string }[] {
  const profiles = getAllProfiles();
  
  return Object.values(profiles)
    .map(profile => ({
      name: profile.name,
      rating: profile.rating,
      skillLevel: getSkillLevelName(getPlayerSkillLevel(profile.rating))
    }))
    .sort((a, b) => b.rating - a.rating);
}

/**
 * Get rating trend (up, down, or stable)
 */
export function getRatingTrend(profile: PlayerProfile): 'up' | 'down' | 'stable' {
  if (profile.ratingHistory.length < 2) return 'stable';
  
  const recent = profile.ratingHistory.slice(-5);
  const firstRating = recent[0].rating;
  const lastRating = recent[recent.length - 1].rating;
  
  if (lastRating > firstRating + 20) return 'up';
  if (lastRating < firstRating - 20) return 'down';
  return 'stable';
}
