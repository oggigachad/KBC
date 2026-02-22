/**
 * KBC Adaptive Difficulty Engine
 * Dynamically adjusts question difficulty based on player performance
 */

import { getPlayerProfile, getPlayerSkillLevel } from './playerRating';

// Question difficulty mapping to prize levels
const DIFFICULTY_PRIZE_MAP = {
    1: [1000, 2000, 3000, 5000, 10000], // Easy: Q1-5
    2: [20000, 40000, 80000, 160000, 320000], // Medium: Q6-10
    3: [640000, 1250000, 2500000, 5000000, 70000000] // Hard: Q11-15
};

// Categories for questions
export const CATEGORIES = [
    'General Knowledge',
    'Science',
    'History',
    'Geography',
    'Sports',
    'Entertainment',
    'Literature',
    'Technology',
    'Indian History',
    'Indian Geography',
    'Current Affairs',
    'Mathematics'
];

// Assign difficulty and category to questions based on position
export const enhanceQuestion = (question, index) => {
    let difficulty;
    let prize;

    // Determine difficulty based on question index (1-400)
    if (index < 100) {
        difficulty = 1; // Easy
    } else if (index < 250) {
        difficulty = 2; // Medium
    } else {
        difficulty = 3; // Hard
    }

    // Assign category based on question content (simple heuristic)
    const category = detectCategory(question.question);

    // Calculate prize level within game (1-15)
    const gameLevel = (index % 15) + 1;
    prize = getPrizeForLevel(gameLevel);

    return {
        ...question,
        difficulty,
        category,
        prize,
        gameLevel
    };
};

// Detect category from question text
const detectCategory = (questionText) => {
    const text = questionText.toLowerCase();

    if (text.includes('india') || text.includes('indian') || text.includes('भारत')) {
        if (text.includes('history') || text.includes('independence') || text.includes('emperor') || text.includes('king')) {
            return 'Indian History';
        }
        return 'Indian Geography';
    }
    if (text.includes('capital') || text.includes('country') || text.includes('continent') || text.includes('river') || text.includes('mountain')) {
        return 'Geography';
    }
    if (text.includes('science') || text.includes('element') || text.includes('chemical') || text.includes('atom') || text.includes('physics') || text.includes('biology')) {
        return 'Science';
    }
    if (text.includes('sport') || text.includes('cricket') || text.includes('football') || text.includes('olympic') || text.includes('world cup')) {
        return 'Sports';
    }
    if (text.includes('movie') || text.includes('film') || text.includes('actor') || text.includes('music') || text.includes('song')) {
        return 'Entertainment';
    }
    if (text.includes('book') || text.includes('author') || text.includes('wrote') || text.includes('novel') || text.includes('poet')) {
        return 'Literature';
    }
    if (text.includes('computer') || text.includes('internet') || text.includes('technology') || text.includes('software') || text.includes('app')) {
        return 'Technology';
    }
    if (text.includes('war') || text.includes('century') || text.includes('year') || text.includes('born') || text.includes('died')) {
        return 'History';
    }
    if (text.includes('math') || text.includes('number') || text.includes('calculate') || text.includes('equation')) {
        return 'Mathematics';
    }

    return 'General Knowledge';
};

// Get prize for game level (1-15)
export const getPrizeForLevel = (level) => {
    const prizes = [
        1000, 2000, 3000, 5000, 10000, // Q1-5
        20000, 40000, 80000, 160000, 320000, // Q6-10
        640000, 1250000, 2500000, 5000000, 70000000 // Q11-15
    ];
    return prizes[level - 1] || 1000;
};

// Adaptive question selection based on player performance
export const selectQuestionsAdaptively = (allQuestions, playerName, sessionPerformance = []) => {
    const profile = getPlayerProfile(playerName);
    const skillLevel = getPlayerSkillLevel(profile.rating);

    // Enhance all questions with metadata
    const enhancedQuestions = allQuestions.map((q, i) => enhanceQuestion(q, i));

    // Separate by difficulty
    const easyQuestions = enhancedQuestions.filter(q => q.difficulty === 1);
    const mediumQuestions = enhancedQuestions.filter(q => q.difficulty === 2);
    const hardQuestions = enhancedQuestions.filter(q => q.difficulty === 3);

    // Shuffle each pool
    const shuffle = (arr) => arr.sort(() => Math.random() - 0.5);
    shuffle(easyQuestions);
    shuffle(mediumQuestions);
    shuffle(hardQuestions);

    // Select questions based on skill level
    let selected = [];

    switch (skillLevel) {
        case 1: // Beginner - More easy questions
            selected = [
                ...easyQuestions.slice(0, 7),
                ...mediumQuestions.slice(0, 5),
                ...hardQuestions.slice(0, 3)
            ];
            break;
        case 2: // Intermediate - Balanced
            selected = [
                ...easyQuestions.slice(0, 5),
                ...mediumQuestions.slice(0, 6),
                ...hardQuestions.slice(0, 4)
            ];
            break;
        case 3: // Advanced - More medium/hard
            selected = [
                ...easyQuestions.slice(0, 4),
                ...mediumQuestions.slice(0, 6),
                ...hardQuestions.slice(0, 5)
            ];
            break;
        case 4: // Expert - Challenging
            selected = [
                ...easyQuestions.slice(0, 3),
                ...mediumQuestions.slice(0, 6),
                ...hardQuestions.slice(0, 6)
            ];
            break;
        case 5: // Master - Maximum difficulty
            selected = [
                ...easyQuestions.slice(0, 3),
                ...mediumQuestions.slice(0, 5),
                ...hardQuestions.slice(0, 7)
            ];
            break;
        default:
            selected = [
                ...easyQuestions.slice(0, 5),
                ...mediumQuestions.slice(0, 5),
                ...hardQuestions.slice(0, 5)
            ];
    }

    // Sort by difficulty for progressive gameplay
    return selected
        .sort((a, b) => a.difficulty - b.difficulty)
        .slice(0, 15)
        .map((q, index) => ({
            ...q,
            gameLevel: index + 1,
            prize: getPrizeForLevel(index + 1)
        }));
};

// Real-time difficulty adjustment during game
export const adjustDifficultyInGame = (currentQuestionIndex, correctAnswers, totalAnswered) => {
    if (totalAnswered < 3) return 'normal'; // Not enough data

    const accuracy = correctAnswers / totalAnswered;

    if (accuracy >= 0.9) {
        return 'increase'; // Player is doing great, increase difficulty
    } else if (accuracy < 0.5) {
        return 'decrease'; // Player struggling, decrease difficulty
    }

    return 'normal';
};

// Get recommended category for player (avoid weak, include strong)
export const getRecommendedCategories = (playerName) => {
    const profile = getPlayerProfile(playerName);
    const recommendations = {
        practice: [], // Categories to practice (weak)
        strength: [] // Categories player is good at
    };

    Object.entries(profile.categoryStats).forEach(([category, stats]) => {
        if (stats.total >= 5) {
            const accuracy = (stats.correct / stats.total) * 100;
            if (accuracy < 50) {
                recommendations.practice.push({ category, accuracy });
            } else if (accuracy >= 75) {
                recommendations.strength.push({ category, accuracy });
            }
        }
    });

    return recommendations;
};

// Calculate streaks and bonuses
export const calculatePerformanceBonus = (sessionData) => {
    let bonus = 0;
    let streak = 0;
    let maxStreak = 0;

    sessionData.forEach(q => {
        if (q.correct) {
            streak++;
            maxStreak = Math.max(maxStreak, streak);
        } else {
            streak = 0;
        }
    });

    // Streak bonuses
    if (maxStreak >= 10) bonus += 100;
    else if (maxStreak >= 7) bonus += 50;
    else if (maxStreak >= 5) bonus += 25;

    // Speed bonus (avg time under 15 seconds)
    const avgTime = sessionData.reduce((acc, q) => acc + q.timeTaken, 0) / sessionData.length;
    if (avgTime < 15) bonus += 25;

    return { bonus, maxStreak, avgTime };
};