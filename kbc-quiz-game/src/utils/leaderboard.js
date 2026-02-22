// Leaderboard utility functions

export const saveScore = (playerName, amount, level, isWinner = false) => {
    const scores = getLeaderboard();

    const newScore = {
        name: playerName,
        amount: amount,
        level: level,
        isWinner: isWinner,
        date: new Date().toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric',
            hour: '2-digit',
            minute: '2-digit'
        }),
        timestamp: new Date().getTime()
    };

    scores.push(newScore);

    // Sort by amount (descending) and keep top 50
    scores.sort((a, b) => b.amount - a.amount);
    const topScores = scores.slice(0, 50);

    localStorage.setItem('kbc-leaderboard', JSON.stringify(topScores));

    return newScore;
};

export const getLeaderboard = () => {
    try {
        const scores = localStorage.getItem('kbc-leaderboard');
        return scores ? JSON.parse(scores) : [];
    } catch (error) {
        console.error('Error loading leaderboard:', error);
        return [];
    }
};

export const getTopScores = (limit = 10) => {
    const scores = getLeaderboard();
    return scores.slice(0, limit);
};

export const getPlayerRank = (amount) => {
    const scores = getLeaderboard();
    const sortedScores = scores.sort((a, b) => b.amount - a.amount);
    const rank = sortedScores.findIndex(score => amount >= score.amount);
    return rank === -1 ? sortedScores.length + 1 : rank + 1;
};

export const clearLeaderboard = () => {
    if (window.confirm('Are you sure you want to clear all leaderboard data?')) {
        localStorage.removeItem('kbc-leaderboard');
        return true;
    }
    return false;
};

export const isTopScore = (amount) => {
    const scores = getLeaderboard();
    if (scores.length === 0) return true;

    const topScores = scores.sort((a, b) => b.amount - a.amount).slice(0, 10);
    if (topScores.length < 10) return true;

    return amount > topScores[topScores.length - 1].amount;
};

export const getPersonalBest = (playerName) => {
    const scores = getLeaderboard();
    const playerScores = scores.filter(score => score.name === playerName);

    if (playerScores.length === 0) return null;

    return playerScores.sort((a, b) => b.amount - a.amount)[0];
};