import React from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTrophy, FaGamepad, FaChartLine, FaClock, FaFire, FaMedal, FaHome } from 'react-icons/fa';
import { getUserStats, getWinRate, ACHIEVEMENTS, getAchievement } from '../utils/achievements';

const Statistics = () => {
  const navigate = useNavigate();
  const stats = getUserStats();
  const winRate = getWinRate(stats);

  const formatCurrency = (amount) => {
    if (amount >= 10000000) {
      return `₹${(amount / 10000000).toFixed(2)} Cr`;
    } else if (amount >= 100000) {
      return `₹${(amount / 100000).toFixed(2)} L`;
    } else {
      return `₹${amount.toLocaleString('en-IN')}`;
    }
  };

  return (
    <div className="min-h-screen animated-bg relative overflow-hidden">
      <div className="spotlight"></div>

      <div className="relative z-10 min-h-screen p-4 md:p-8">
        <div className="max-w-6xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <FaChartLine className="text-6xl text-kbc-gold mx-auto mb-4" />
            <h1 className="text-5xl md:text-6xl font-bold text-kbc-gold glow-text mb-2">
              Statistics
            </h1>
            <p className="text-white text-lg opacity-80">Your Gaming Journey</p>
          </div>

          {/* Main Stats Grid */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
            <div className="bg-gradient-to-br from-blue-600/30 to-blue-800/30 backdrop-blur-md p-6 rounded-2xl border-2 border-blue-400">
              <FaGamepad className="text-4xl text-blue-400 mb-3" />
              <p className="text-blue-200 text-sm mb-1">Total Games</p>
              <p className="text-white text-3xl font-bold">{stats.totalGames}</p>
            </div>

            <div className="bg-gradient-to-br from-green-600/30 to-green-800/30 backdrop-blur-md p-6 rounded-2xl border-2 border-green-400">
              <FaTrophy className="text-4xl text-green-400 mb-3" />
              <p className="text-green-200 text-sm mb-1">Games Won</p>
              <p className="text-white text-3xl font-bold">{stats.gamesWon}</p>
            </div>

            <div className="bg-gradient-to-br from-yellow-600/30 to-yellow-800/30 backdrop-blur-md p-6 rounded-2xl border-2 border-yellow-400">
              <FaChartLine className="text-4xl text-yellow-400 mb-3" />
              <p className="text-yellow-200 text-sm mb-1">Win Rate</p>
              <p className="text-white text-3xl font-bold">{winRate}%</p>
            </div>

            <div className="bg-gradient-to-br from-purple-600/30 to-purple-800/30 backdrop-blur-md p-6 rounded-2xl border-2 border-purple-400">
              <FaFire className="text-4xl text-purple-400 mb-3" />
              <p className="text-purple-200 text-sm mb-1">Current Streak</p>
              <p className="text-white text-3xl font-bold">{stats.currentStreak}</p>
            </div>
          </div>

          {/* Detailed Stats */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-8">
            <div className="bg-kbc-purple/50 backdrop-blur-md p-6 rounded-2xl border-2 border-kbc-gold">
              <h3 className="text-kbc-gold text-xl font-bold mb-4">Financial Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-white">Highest Score:</span>
                  <span className="text-green-400 font-bold">{formatCurrency(stats.highestScore)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white">Total Winnings:</span>
                  <span className="text-green-400 font-bold">{formatCurrency(stats.totalWinnings)}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white">Avg Winnings:</span>
                  <span className="text-green-400 font-bold">
                    {stats.totalGames > 0 ? formatCurrency(Math.round(stats.totalWinnings / stats.totalGames)) : '₹0'}
                  </span>
                </div>
              </div>
            </div>

            <div className="bg-kbc-purple/50 backdrop-blur-md p-6 rounded-2xl border-2 border-kbc-gold">
              <h3 className="text-kbc-gold text-xl font-bold mb-4">Performance Stats</h3>
              <div className="space-y-3">
                <div className="flex justify-between items-center">
                  <span className="text-white">Best Streak:</span>
                  <span className="text-orange-400 font-bold">{stats.bestStreak} games</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white">Fastest Answer:</span>
                  <span className="text-blue-400 font-bold">
                    {stats.fastestAnswer === Infinity ? 'N/A' : `${stats.fastestAnswer}s`}
                  </span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-white">Perfect Scores:</span>
                  <span className="text-purple-400 font-bold">{stats.perfectScores}</span>
                </div>
              </div>
            </div>
          </div>

          {/* Achievements */}
          <div className="bg-kbc-purple/50 backdrop-blur-md p-6 rounded-2xl border-2 border-kbc-gold mb-8">
            <h3 className="text-kbc-gold text-2xl font-bold mb-6 flex items-center gap-3">
              <FaMedal className="text-3xl" />
              Achievements ({stats.achievements.length}/{Object.keys(ACHIEVEMENTS).length})
            </h3>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
              {Object.values(ACHIEVEMENTS).map((achievement) => {
                const unlocked = stats.achievements.includes(achievement.id);
                return (
                  <div
                    key={achievement.id}
                    className={`p-4 rounded-lg border-2 text-center transition-all ${
                      unlocked
                        ? 'bg-yellow-600/20 border-yellow-400 transform hover:scale-105'
                        : 'bg-gray-800/30 border-gray-600 opacity-50'
                    }`}
                  >
                    <div className={`text-4xl mb-2 ${unlocked ? '' : 'grayscale'}`}>
                      {achievement.icon}
                    </div>
                    <p className={`font-bold text-sm ${unlocked ? 'text-yellow-400' : 'text-gray-400'}`}>
                      {achievement.name}
                    </p>
                    <p className="text-xs text-gray-300 mt-1">{achievement.description}</p>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Progress Bars */}
          <div className="bg-kbc-purple/50 backdrop-blur-md p-6 rounded-2xl border-2 border-kbc-gold mb-8">
            <h3 className="text-kbc-gold text-xl font-bold mb-4">Milestones Progress</h3>
            <div className="space-y-4">
              {/* 10 Games Milestone */}
              <div>
                <div className="flex justify-between text-white mb-2">
                  <span>Persistent Player (10 games)</span>
                  <span>{Math.min(stats.totalGames, 10)}/10</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-blue-500 to-blue-700 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((stats.totalGames / 10) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* 5 Win Streak */}
              <div>
                <div className="flex justify-between text-white mb-2">
                  <span>Streak Master (5 wins in a row)</span>
                  <span>{Math.min(stats.currentStreak, 5)}/5</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-orange-500 to-red-700 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((stats.currentStreak / 5) * 100, 100)}%` }}
                  />
                </div>
              </div>

              {/* Millionaire */}
              <div>
                <div className="flex justify-between text-white mb-2">
                  <span>Millionaire (₹10 Lakh)</span>
                  <span>{formatCurrency(Math.min(stats.highestScore, 1000000))}/₹10L</span>
                </div>
                <div className="w-full bg-gray-700 rounded-full h-3">
                  <div
                    className="bg-gradient-to-r from-green-500 to-green-700 h-3 rounded-full transition-all duration-500"
                    style={{ width: `${Math.min((stats.highestScore / 1000000) * 100, 100)}%` }}
                  />
                </div>
              </div>
            </div>
          </div>

          {/* Back Button */}
          <div className="text-center">
            <button
              onClick={() => navigate('/')}
              className="bg-gradient-to-r from-kbc-gold to-yellow-500 text-kbc-blue px-12 py-4 rounded-full text-xl font-bold hover:from-yellow-500 hover:to-kbc-gold transition-all transform hover:scale-110 shadow-2xl inline-flex items-center gap-3"
            >
              <FaHome />
              Back to Home
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Statistics;
