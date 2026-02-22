/**
 * KBC Player Rating System (ELO-based)
 * Tracks player skill and adapts game difficulty
 */

const INITIAL_RATING = 1200;
const K_FACTOR = 32; // How much rating changes per game

// Get player profile from localStorage
export const getPlayerProfile = (playerName) => {
    const profiles = JSON.parse(localStorage.getItem('kbc-player-profiles') || '{}');

    if (!profiles[playerName]) {
        profiles[playerName] = {
            name: playerName,
            rating: INITIAL_RATING,
            gamesPlayed: 0,
            totalCorrect: 0,
            totalQuestions: 0,
            categoryStats: {},
            difficultyStats: { 1: { correct: 0, total: 0 }, 2: { correct: 0, total: 0 }, 3: { correct: 0, total: 0 } },
            avgTimePerQuestion: 0,
            lifelinesUsed: { fiftyFifty: 0, audiencePoll: 0, phoneAFriend: 0 },
            lastPlayed: null,
            createdAt: new Date().toISOString()
        };
        localStorage.setItem('kbc-player-profiles', JSON.stringify(profiles));
    }

    return profiles[playerName];
};

// Calculate expected score (ELO formula)
const getExpectedScore = (playerRating, questionDifficulty) => {
    // Convert difficulty (1-3) to rating equivalent
    const difficultyRating = 1000 + (questionDifficulty * 200);
    return 1 / (1 + Math.pow(10, (difficultyRating - playerRating) / 400));
};

// Update player rating after answering a question
export const updatePlayerRating = (playerName, questionDifficulty, isCorrect, timeTaken, category) => {
    const profiles = JSON.parse(localStorage.getItem('kbc-player-profiles') || '{}');
    const profile = profiles[playerName] || getPlayerProfile(playerName);

    // Calculate rating change
    const expected = getExpectedScore(profile.rating, questionDifficulty);
    const actual = isCorrect ? 1 : 0;
    const ratingChange = Math.round(K_FACTOR * (actual - expected));

    // Update profile
    profile.rating = Math.max(100, Math.min(3000, profile.rating + ratingChange));
    profile.totalQuestions += 1;
    profile.totalCorrect += isCorrect ? 1 : 0;

    // Update difficulty stats
    if (!profile.difficultyStats[questionDifficulty]) {
        profile.difficultyStats[questionDifficulty] = { correct: 0, total: 0 };
    }
    profile.difficultyStats[questionDifficulty].total += 1;
    profile.difficultyStats[questionDifficulty].correct += isCorrect ? 1 : 0;

    // Update category stats
    if (category) {
        if (!profile.categoryStats[category]) {
            profile.categoryStats[category] = { correct: 0, total: 0 };
        }
        profile.categoryStats[category].total += 1;
        profile.categoryStats[category].correct += isCorrect ? 1 : 0;
    }

    // Update avg time
    const totalTime = profile.avgTimePerQuestion * (profile.totalQuestions - 1) + timeTaken;
    profile.avgTimePerQuestion = totalTime / profile.totalQuestions;

    profile.lastPlayed = new Date().toISOString();

    profiles[playerName] = profile;
    localStorage.setItem('kbc-player-profiles', JSON.stringify(profiles));

    return { profile, ratingChange };
};

// Get player's skill level (1-5)
export const getPlayerSkillLevel = (rating) => {
    if (rating < 1000) return 1; // Beginner
    if (rating < 1300) return 2; // Intermediate
    if (rating < 1600) return 3; // Advanced
    if (rating < 2000) return 4; // Expert
    return 5; // Master
};

// Get skill level name
export const getSkillLevelName = (level) => {
    const names = {
        1: 'Beginner',
        2: 'Intermediate',
        3: 'Advanced',
        4: 'Expert',
        5: 'Master'
    };
    return names[level] || 'Unknown';
};

// Track lifeline usage
export const trackLifelineUsage = (playerName, lifelineType) => {
    const profiles = JSON.parse(localStorage.getItem('kbc-player-profiles') || '{}');
    const profile = profiles[playerName];

    if (profile && profile.lifelinesUsed[lifelineType] !== undefined) {
        profile.lifelinesUsed[lifelineType] += 1;
        profiles[playerName] = profile;
        localStorage.setItem('kbc-player-profiles', JSON.stringify(profiles));
    }
};

// Complete a game session
export const completeGameSession = (playerName, finalScore, questionsAnswered, isWinner) => {
    const profiles = JSON.parse(localStorage.getItem('kbc-player-profiles') || '{}');
    const profile = profiles[playerName] || getPlayerProfile(playerName);

    profile.gamesPlayed += 1;

    // Bonus rating for winning
    if (isWinner) {
        profile.rating = Math.min(3000, profile.rating + 50);
    }

    profiles[playerName] = profile;
    localStorage.setItem('kbc-player-profiles', JSON.stringify(profiles));

    return profile;
};

// Get all player profiles for leaderboard
export const getAllPlayerRatings = () => {
    const profiles = JSON.parse(localStorage.getItem('kbc-player-profiles') || '{}');
    return Object.values(profiles)
        .sort((a, b) => b.rating - a.rating)
        .slice(0, 50);
};

// Get player's accuracy percentage
export const getPlayerAccuracy = (playerName) => {
    const profile = getPlayerProfile(playerName);
    if (profile.totalQuestions === 0) return 0;
    return Math.round((profile.totalCorrect / profile.totalQuestions) * 100);
};

// Get weak categories for a player
export const getWeakCategories = (playerName) => {
    const profile = getPlayerProfile(playerName);
    const weakCategories = [];

    Object.entries(profile.categoryStats).forEach(([category, stats]) => {
        if (stats.total >= 3) { // Need at least 3 questions in category
            const accuracy = (stats.correct / stats.total) * 100;
            if (accuracy < 50) {
                weakCategories.push({ category, accuracy: Math.round(accuracy) });
            }
        }
    });

    return weakCategories.sort((a, b) => a.accuracy - b.accuracy);
};

// Get strong categories for a player
export const getStrongCategories = (playerName) => {
    const profile = getPlayerProfile(playerName);
    const strongCategories = [];

    Object.entries(profile.categoryStats).forEach(([category, stats]) => {
        if (stats.total >= 3) {
            const accuracy = (stats.correct / stats.total) * 100;
            if (accuracy >= 70) {
                strongCategories.push({ category, accuracy: Math.round(accuracy) });
            }
        }
    });

    return strongCategories.sort((a, b) => b.accuracy - a.accuracy);
};