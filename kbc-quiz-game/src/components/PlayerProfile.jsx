import React, { useState, useEffect } from 'react';
import { FaStar, FaTrophy, FaChartLine, FaBrain, FaCrown, FaFire } from 'react-icons/fa';
import { getPlayerProfile, getPlayerSkillLevel, getSkillLevelName, getWeakCategories, getStrongCategories } from '../utils/playerRating';
import { getPlayerTrends } from '../utils/analytics';

const PlayerProfile = ({ playerName, onClose }) => {
  const [profile, setProfile] = useState(null);
  const [trends, setTrends] = useState(null);
  const [weakCategories, setWeakCategories] = useState([]);
  const [strongCategories, setStrongCategories] = useState([]);

  useEffect(() => {
    if (playerName) {
      const playerProfile = getPlayerProfile(playerName);
      setProfile(playerProfile);
      
      const playerTrends = getPlayerTrends(playerName, 30);
      setTrends(playerTrends);
      
      setWeakCategories(getWeakCategories(playerName));
      setStrongCategories(getStrongCategories(playerName));
    }
  }, [playerName]);

  if (!profile) {
    return null;
  }

  const skillLevel = getPlayerSkillLevel(profile.rating);
  const accuracy = profile.totalQuestions > 0 
    ? Math.round((profile.totalCorrect / profile.totalQuestions) * 100) 
    : 0;

  const getRankColor = (level) => {
    const colors = {
      1: 'text-gray-400',
      2: 'text-green-400',
      3: 'text-blue-400',
      4: 'text-purple-400',
      5: 'text-yellow-400'
    };
    return colors[level] || 'text-white';
  };

  const getRankIcon = (level) => {
    if (level === 5) return <FaCrown className="text-yellow-400" />;
    if (level >= 4) return <FaStar className="text-purple-400" />;
    if (level >= 3) return <FaFire className="text-orange-400" />;
    return <FaChartLine className="text-green-400" />;
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-kbc-purple to-kbc-blue rounded-3xl border-4 border-kbc-gold p-6 max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="flex justify-between items-start mb-6">
          <div>
            <h2 className="text-3xl font-bold text-kbc-gold flex items-center gap-3">
              {getRankIcon(skillLevel)}
              {profile.name}
            </h2>
            <p className={`text-lg font-semibold ${getRankColor(skillLevel)}`}>
              {getSkillLevelName(skillLevel)} Player
            </p>
          </div>
          <button
            onClick={onClose}
            className="text-white hover:text-kbc-gold text-2xl"
          >
            ✕
          </button>
        </div>

        {/* Rating Card */}
        <div className="bg-kbc-blue bg-opacity-50 rounded-xl p-6 mb-6 border-2 border-kbc-gold">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
            <div>
              <p className="text-kbc-gold text-4xl font-bold">{profile.rating}</p>
              <p className="text-white text-sm">ELO Rating</p>
            </div>
            <div>
              <p className="text-green-400 text-4xl font-bold">{accuracy}%</p>
              <p className="text-white text-sm">Accuracy</p>
            </div>
            <div>
              <p className="text-purple-400 text-4xl font-bold">{profile.gamesPlayed}</p>
              <p className="text-white text-sm">Games Played</p>
            </div>
            <div>
              <p className="text-yellow-400 text-4xl font-bold">{profile.totalCorrect}</p>
              <p className="text-white text-sm">Correct Answers</p>
            </div>
          </div>
        </div>

        {/* Trend Indicator */}
        {trends && trends.trend !== 'neutral' && (
          <div className={`p-4 rounded-xl mb-6 ${
            trends.trend === 'improving' 
              ? 'bg-green-600 bg-opacity-30 border border-green-400' 
              : 'bg-red-600 bg-opacity-30 border border-red-400'
          }`}>
            <p className="text-white font-semibold flex items-center gap-2">
              {trends.trend === 'improving' ? (
                <>
                  <FaChartLine className="text-green-400" />
                  You're improving! +{trends.improvement}% accuracy this month
                </>
              ) : (
                <>
                  <FaChartLine className="text-red-400" />
                  Performance dip: {trends.improvement}% this month
                </>
              )}
            </p>
          </div>
        )}

        {/* Difficulty Performance */}
        <div className="mb-6">
          <h3 className="text-xl font-bold text-white mb-3 flex items-center gap-2">
            <FaBrain className="text-purple-400" />
            Difficulty Performance
          </h3>
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map(diff => {
              const stats = profile.difficultyStats[diff] || { correct: 0, total: 0 };
              const diffAccuracy = stats.total > 0 
                ? Math.round((stats.correct / stats.total) * 100) 
                : 0;
              const diffNames = ['Easy', 'Medium', 'Hard'];
              const diffColors = ['text-green-400', 'text-yellow-400', 'text-red-400'];
              
              return (
                <div key={diff} className="bg-kbc-blue bg-opacity-30 rounded-lg p-4 text-center">
                  <p className={`text-lg font-bold ${diffColors[diff - 1]}`}>
                    {diffNames[diff - 1]}
                  </p>
                  <p className="text-2xl font-bold text-white">{diffAccuracy}%</p>
                  <p className="text-xs text-gray-400">{stats.total} questions</p>
                </div>
              );
            })}
          </div>
        </div>

        {/* Category Insights */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {/* Strong Categories */}
          {strongCategories.length > 0 && (
            <div className="bg-green-600 bg-opacity-20 rounded-xl p-4 border border-green-500">
              <h3 className="text-green-400 font-bold mb-2 flex items-center gap-2">
                <FaTrophy />
                Your Strengths
              </h3>
              <ul className="space-y-1">
                {strongCategories.slice(0, 3).map(cat => (
                  <li key={cat.category} className="text-white text-sm flex justify-between">
                    <span>{cat.category}</span>
                    <span className="text-green-400">{cat.accuracy}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Weak Categories */}
          {weakCategories.length > 0 && (
            <div className="bg-red-600 bg-opacity-20 rounded-xl p-4 border border-red-500">
              <h3 className="text-red-400 font-bold mb-2 flex items-center gap-2">
                <FaBrain />
                Areas to Improve
              </h3>
              <ul className="space-y-1">
                {weakCategories.slice(0, 3).map(cat => (
                  <li key={cat.category} className="text-white text-sm flex justify-between">
                    <span>{cat.category}</span>
                    <span className="text-red-400">{cat.accuracy}%</span>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        {/* Average Time */}
        <div className="mt-6 text-center text-gray-400 text-sm">
          <p>Average time per question: {Math.round(profile.avgTimePerQuestion)}s</p>
          <p>Last played: {profile.lastPlayed ? new Date(profile.lastPlayed).toLocaleDateString() : 'Never'}</p>
        </div>
      </div>
    </div>
  );
};

export default PlayerProfile;
