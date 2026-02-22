/**
 * KBC Analytics System
 * Collects data for ML training and player insights
 */

// Save game session data (ML training data)
export const saveGameSession = (sessionData) => {
    const sessions = JSON.parse(localStorage.getItem('kbc-analytics-sessions') || '[]');

    const session = {
        id: Date.now(),
        timestamp: new Date().toISOString(),
        playerName: sessionData.playerName,
        playerRating: sessionData.playerRating,
        questions: sessionData.questions.map(q => ({
            questionId: q.id,
            difficulty: q.difficulty,
            category: q.category,
            timeTaken: q.timeTaken,
            correct: q.correct,
            usedLifeline: q.usedLifeline || null,
            playerRatingAtTime: q.playerRatingAtTime
        })),
        totalCorrect: sessionData.totalCorrect,
        totalQuestions: sessionData.totalQuestions,
        finalPrize: sessionData.finalPrize,
        isWinner: sessionData.isWinner,
        lifelinesUsed: sessionData.lifelinesUsed,
        avgTimePerQuestion: sessionData.avgTimePerQuestion
    };

    sessions.push(session);

    // Keep last 1000 sessions for analysis
    const trimmedSessions = sessions.slice(-1000);
    localStorage.setItem('kbc-analytics-sessions', JSON.stringify(trimmedSessions));

    return session;
};

// Get analytics for dashboard
export const getAnalytics = () => {
    const sessions = JSON.parse(localStorage.getItem('kbc-analytics-sessions') || '[]');

    if (sessions.length === 0) {
        return {
            totalGames: 0,
            totalPlayers: 0,
            avgAccuracy: 0,
            avgTimePerQuestion: 0,
            difficultyBreakdown: {},
            categoryPerformance: {},
            lifelineUsage: {},
            winRate: 0
        };
    }

    // Calculate aggregates
    const totalGames = sessions.length;
    const uniquePlayers = new Set(sessions.map(s => s.playerName)).size;

    let totalCorrect = 0;
    let totalQuestions = 0;
    let totalTime = 0;
    let totalWins = 0;
    const difficultyStats = { 1: { correct: 0, total: 0 }, 2: { correct: 0, total: 0 }, 3: { correct: 0, total: 0 } };
    const categoryStats = {};
    const lifelineStats = { fiftyFifty: 0, audiencePoll: 0, phoneAFriend: 0 };

    sessions.forEach(session => {
        totalCorrect += session.totalCorrect;
        totalQuestions += session.totalQuestions;
        totalTime += session.avgTimePerQuestion * session.totalQuestions;

        if (session.isWinner) totalWins++;

        // Lifeline usage
        if (session.lifelinesUsed) {
            Object.keys(lifelineStats).forEach(key => {
                if (session.lifelinesUsed[key]) lifelineStats[key]++;
            });
        }

        // Question-level analysis
        session.questions.forEach(q => {
            // Difficulty stats
            if (difficultyStats[q.difficulty]) {
                difficultyStats[q.difficulty].total++;
                if (q.correct) difficultyStats[q.difficulty].correct++;
            }

            // Category stats
            if (q.category) {
                if (!categoryStats[q.category]) {
                    categoryStats[q.category] = { correct: 0, total: 0 };
                }
                categoryStats[q.category].total++;
                if (q.correct) categoryStats[q.category].correct++;
            }
        });
    });

    return {
        totalGames,
        totalPlayers: uniquePlayers,
        avgAccuracy: totalQuestions > 0 ? Math.round((totalCorrect / totalQuestions) * 100) : 0,
        avgTimePerQuestion: totalQuestions > 0 ? Math.round(totalTime / totalQuestions) : 0,
        difficultyBreakdown: Object.entries(difficultyStats).reduce((acc, [diff, stats]) => {
            acc[diff] = {
                accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
                total: stats.total
            };
            return acc;
        }, {}),
        categoryPerformance: Object.entries(categoryStats).reduce((acc, [cat, stats]) => {
            acc[cat] = {
                accuracy: stats.total > 0 ? Math.round((stats.correct / stats.total) * 100) : 0,
                total: stats.total
            };
            return acc;
        }, {}),
        lifelineUsage: lifelineStats,
        winRate: totalGames > 0 ? Math.round((totalWins / totalGames) * 100) : 0
    };
};

// Get data for ML model training (export format)
export const exportMLTrainingData = () => {
    const sessions = JSON.parse(localStorage.getItem('kbc-analytics-sessions') || '[]');

    const trainingData = [];

    sessions.forEach(session => {
        session.questions.forEach((q, index) => {
            trainingData.push({
                // Features
                question_index: index + 1,
                difficulty: q.difficulty,
                category: q.category,
                player_rating: q.playerRatingAtTime,
                time_taken: q.timeTaken,
                used_lifeline: q.usedLifeline ? 1 : 0,
                lifeline_type: q.usedLifeline || 'none',
                previous_correct: index > 0 ? (session.questions[index - 1].correct ? 1 : 0) : 1,
                running_accuracy: index > 0 ?
                    session.questions.slice(0, index).filter(q => q.correct).length / index :
                    1,

                // Target
                correct: q.correct ? 1 : 0
            });
        });
    });

    return trainingData;
};

// Get player performance trends
export const getPlayerTrends = (playerName, days = 30) => {
    const sessions = JSON.parse(localStorage.getItem('kbc-analytics-sessions') || '[]');
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - days);

    const playerSessions = sessions.filter(s =>
        s.playerName === playerName &&
        new Date(s.timestamp) >= cutoffDate
    );

    if (playerSessions.length === 0) {
        return { sessions: [], trend: 'neutral', improvement: 0 };
    }

    // Calculate trend
    const firstHalf = playerSessions.slice(0, Math.floor(playerSessions.length / 2));
    const secondHalf = playerSessions.slice(Math.floor(playerSessions.length / 2));

    const firstAvg = firstHalf.reduce((acc, s) => acc + (s.totalCorrect / s.totalQuestions), 0) / firstHalf.length;
    const secondAvg = secondHalf.reduce((acc, s) => acc + (s.totalCorrect / s.totalQuestions), 0) / secondHalf.length;

    const improvement = Math.round((secondAvg - firstAvg) * 100);
    let trend = 'neutral';
    if (improvement > 5) trend = 'improving';
    else if (improvement < -5) trend = 'declining';

    return {
        sessions: playerSessions.map(s => ({
            date: s.timestamp,
            accuracy: Math.round((s.totalCorrect / s.totalQuestions) * 100),
            rating: s.playerRating
        })),
        trend,
        improvement
    };
};

// Question difficulty analysis
export const analyzeQuestionDifficulty = () => {
    const sessions = JSON.parse(localStorage.getItem('kbc-analytics-sessions') || '[]');
    const questionStats = {};

    sessions.forEach(session => {
        session.questions.forEach(q => {
            if (!questionStats[q.questionId]) {
                questionStats[q.questionId] = {
                    id: q.questionId,
                    attempts: 0,
                    correct: 0,
                    avgTime: 0,
                    totalTime: 0,
                    difficulty: q.difficulty,
                    category: q.category
                };
            }

            questionStats[q.questionId].attempts++;
            questionStats[q.questionId].correct += q.correct ? 1 : 0;
            questionStats[q.questionId].totalTime += q.timeTaken;
            questionStats[q.questionId].avgTime =
                questionStats[q.questionId].totalTime / questionStats[q.questionId].attempts;
        });
    });

    // Find questions that need difficulty adjustment
    const adjustments = Object.values(questionStats)
        .filter(q => q.attempts >= 10)
        .map(q => {
            const actualDifficulty = q.correct / q.attempts;
            let suggestedDifficulty;

            if (actualDifficulty > 0.8) suggestedDifficulty = 1; // Too easy
            else if (actualDifficulty > 0.5) suggestedDifficulty = 2; // Medium
            else suggestedDifficulty = 3; // Hard

            return {
                ...q,
                actualSuccessRate: Math.round(actualDifficulty * 100),
                suggestedDifficulty,
                needsAdjustment: suggestedDifficulty !== q.difficulty
            };
        });

    return adjustments;
};

// Clear analytics data
export const clearAnalytics = () => {
    if (window.confirm('Are you sure you want to clear all analytics data?')) {
        localStorage.removeItem('kbc-analytics-sessions');
        return true;
    }
    return false;
};