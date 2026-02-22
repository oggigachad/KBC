// Achievements System

export const ACHIEVEMENTS = {
    FIRST_WIN: {
        id: 'first_win',
        name: 'First Victory',
        description: 'Win your first game',
        icon: '🏅',
        condition: (stats) => stats.gamesWon >= 1
    },
    SPEED_DEMON: {
        id: 'speed_demon',
        name: 'Speed Demon',
        description: 'Answer a question in less than 10 seconds',
        icon: '⚡',
        condition: (stats) => stats.fastestAnswer <= 10
    },
    GENIUS: {
        id: 'genius',
        name: 'Pure Genius',
        description: 'Win without using any lifelines',
        icon: '🧠',
        condition: (stats) => stats.winsWithoutLifelines >= 1
    },
    COMEBACK_KING: {
        id: 'comeback_king',
        name: 'Comeback King',
        description: 'Win after using all three lifelines',
        icon: '💪',
        condition: (stats) => stats.winsWithAllLifelines >= 1
    },
    PERFECT_SCORE: {
        id: 'perfect_score',
        name: 'Crorepati',
        description: 'Win ₹7 Crore (Perfect Score)',
        icon: '🎯',
        condition: (stats) => stats.perfectScores >= 1
    },
    STREAK_MASTER: {
        id: 'streak_master',
        name: 'Streak Master',
        description: 'Win 5 games in a row',
        icon: '📊',
        condition: (stats) => stats.currentStreak >= 5
    },
    MILLIONAIRE: {
        id: 'millionaire',
        name: 'Millionaire',
        description: 'Win ₹10 Lakh or more',
        icon: '💰',
        condition: (stats) => stats.highestScore >= 1000000
    },
    PERSISTENT: {
        id: 'persistent',
        name: 'Persistent Player',
        description: 'Play 10 games',
        icon: '🎮',
        condition: (stats) => stats.totalGames >= 10
    },
    DEDICATED: {
        id: 'dedicated',
        name: 'Dedicated Player',
        description: 'Play 50 games',
        icon: '🌟',
        condition: (stats) => stats.totalGames >= 50
    },
    LEGEND: {
        id: 'legend',
        name: 'Legend',
        description: 'Play 100 games',
        icon: '👑',
        condition: (stats) => stats.totalGames >= 100
    }
};

// Get user statistics
export const getUserStats = () => {
    const defaultStats = {
        totalGames: 0,
        gamesWon: 0,
        highestScore: 0,
        totalWinnings: 0,
        currentStreak: 0,
        bestStreak: 0,
        fastestAnswer: Infinity,
        winsWithoutLifelines: 0,
        winsWithAllLifelines: 0,
        perfectScores: 0,
        achievements: []
    };

    const saved = localStorage.getItem('kbc-stats');
    return saved ? JSON.parse(saved) : defaultStats;
};

// Update user statistics
export const updateStats = (gameData) => {
    const stats = getUserStats();

    stats.totalGames += 1;

    if (gameData.won) {
        stats.gamesWon += 1;
        stats.currentStreak += 1;
        stats.bestStreak = Math.max(stats.bestStreak, stats.currentStreak);

        if (gameData.score >= 70000000) {
            stats.perfectScores += 1;
        }

        if (!gameData.lifelinesUsed || gameData.lifelinesUsed === 0) {
            stats.winsWithoutLifelines += 1;
        }

        if (gameData.lifelinesUsed === 3) {
            stats.winsWithAllLifelines += 1;
        }
    } else {
        stats.currentStreak = 0;
    }

    stats.highestScore = Math.max(stats.highestScore, gameData.score);
    stats.totalWinnings += gameData.score;

    if (gameData.fastestAnswer && gameData.fastestAnswer < stats.fastestAnswer) {
        stats.fastestAnswer = gameData.fastestAnswer;
    }

    // Check for new achievements
    const newAchievements = checkAchievements(stats);
    stats.achievements = [...new Set([...stats.achievements, ...newAchievements])];

    localStorage.setItem('kbc-stats', JSON.stringify(stats));

    return { stats, newAchievements };
};

// Check which achievements have been unlocked
export const checkAchievements = (stats) => {
    const unlocked = [];

    Object.values(ACHIEVEMENTS).forEach(achievement => {
        if (achievement.condition(stats) && !stats.achievements.includes(achievement.id)) {
            unlocked.push(achievement.id);
        }
    });

    return unlocked;
};

// Get achievement details by ID
export const getAchievement = (id) => {
    return Object.values(ACHIEVEMENTS).find(a => a.id === id);
};

// Reset statistics
export const resetStats = () => {
    if (window.confirm('Are you sure you want to reset all your statistics? This cannot be undone.')) {
        localStorage.removeItem('kbc-stats');
        return true;
    }
    return false;
};

// Get win rate percentage
export const getWinRate = (stats) => {
    if (stats.totalGames === 0) return 0;
    return Math.round((stats.gamesWon / stats.totalGames) * 100);
};

// Format total play time (if tracked)
export const formatPlayTime = (minutes) => {
    const hours = Math.floor(minutes / 60);
    const mins = minutes % 60;
    return hours > 0 ? `${hours}h ${mins}m` : `${mins}m`;
};