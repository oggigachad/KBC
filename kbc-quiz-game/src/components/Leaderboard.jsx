import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTrophy, FaMedal, FaCrown, FaStar, FaHome } from 'react-icons/fa';
import { fadeIn, zoomIn } from '../utils/animations';

const Leaderboard = () => {
  const navigate = useNavigate();
  const [scores, setScores] = useState([]);
  const containerRef = useRef(null);

  useEffect(() => {
    // Load scores from localStorage
    const savedScores = JSON.parse(localStorage.getItem('kbc-leaderboard') || '[]');
    setScores(savedScores.sort((a, b) => b.amount - a.amount).slice(0, 10));

    if (containerRef.current) {
      fadeIn(containerRef.current, 1);
    }
  }, []);

  const formatCurrency = (amount) => {
    if (amount >= 10000000) {
      return `₹ ${(amount / 10000000).toFixed(2)} Cr`;
    } else if (amount >= 100000) {
      return `₹ ${(amount / 100000).toFixed(2)} L`;
    } else {
      return `₹ ${amount.toLocaleString('en-IN')}`;
    }
  };

  const getRankIcon = (index) => {
    switch (index) {
      case 0:
        return <FaCrown className="text-yellow-400 text-3xl" />;
      case 1:
        return <FaMedal className="text-gray-300 text-3xl" />;
      case 2:
        return <FaMedal className="text-orange-400 text-3xl" />;
      default:
        return <FaStar className="text-blue-400 text-2xl" />;
    }
  };

  const getRankClass = (index) => {
    switch (index) {
      case 0:
        return 'bg-gradient-to-r from-yellow-600/30 to-yellow-500/30 border-yellow-400 scale-105';
      case 1:
        return 'bg-gradient-to-r from-gray-600/30 to-gray-500/30 border-gray-400';
      case 2:
        return 'bg-gradient-to-r from-orange-600/30 to-orange-500/30 border-orange-400';
      default:
        return 'bg-kbc-purple/30 border-kbc-gold/30';
    }
  };

  return (
    <div className="min-h-screen animated-bg relative overflow-hidden">
      <div className="spotlight"></div>

      <div ref={containerRef} className="relative z-10 min-h-screen p-4 md:p-8">
        <div className="max-w-4xl mx-auto">
          {/* Header */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center gap-3 mb-4">
              <FaTrophy className="text-6xl text-kbc-gold animate-pulse" />
              <h1 className="text-5xl md:text-6xl font-bold text-kbc-gold glow-text">
                Leaderboard
              </h1>
              <FaTrophy className="text-6xl text-kbc-gold animate-pulse" />
            </div>
            <p className="text-white text-lg opacity-80">
              Top 10 Players - Hall of Fame
            </p>
          </div>

          {/* Leaderboard */}
          <div className="bg-gradient-to-br from-kbc-purple/50 to-kbc-blue/50 backdrop-blur-md rounded-3xl border-4 border-kbc-gold p-6 md:p-8 glow-border">
            {scores.length === 0 ? (
              <div className="text-center py-16">
                <FaTrophy className="text-6xl text-gray-600 mx-auto mb-4" />
                <p className="text-gray-400 text-xl mb-2">No scores yet!</p>
                <p className="text-gray-500">Be the first to make it to the leaderboard</p>
              </div>
            ) : (
              <div className="space-y-4">
                {scores.map((score, index) => (
                  <div
                    key={index}
                    className={`flex items-center gap-4 p-4 md:p-6 rounded-2xl border-2 transition-all transform hover:scale-105 ${getRankClass(index)}`}
                  >
                    {/* Rank & Icon */}
                    <div className="flex items-center justify-center w-16 md:w-20">
                      {getRankIcon(index)}
                    </div>

                    {/* Rank Number */}
                    <div className="flex items-center justify-center w-12">
                      <span className="text-3xl md:text-4xl font-bold text-kbc-gold">
                        #{index + 1}
                      </span>
                    </div>

                    {/* Player Info */}
                    <div className="flex-1 min-w-0">
                      <p className="text-white font-bold text-xl md:text-2xl truncate">
                        {score.name || 'Anonymous'}
                      </p>
                      <div className="flex items-center gap-3 mt-1">
                        <p className="text-sm text-gray-300">
                          Level {score.level}
                        </p>
                        <span className="text-gray-500">•</span>
                        <p className="text-sm text-gray-400">
                          {score.date}
                        </p>
                      </div>
                    </div>

                    {/* Score */}
                    <div className="text-right">
                      <p className="text-2xl md:text-3xl font-bold text-green-400">
                        {formatCurrency(score.amount)}
                      </p>
                      {score.isWinner && (
                        <p className="text-xs text-yellow-400 mt-1 font-semibold">
                          🏆 WINNER
                        </p>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Stats Section */}
          {scores.length > 0 && (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mt-8">
              <div className="bg-kbc-blue/50 backdrop-blur-md p-6 rounded-2xl border-2 border-kbc-gold/30 text-center">
                <p className="text-kbc-gold text-sm mb-2">Highest Score</p>
                <p className="text-white text-2xl font-bold">
                  {formatCurrency(scores[0]?.amount || 0)}
                </p>
              </div>
              <div className="bg-kbc-blue/50 backdrop-blur-md p-6 rounded-2xl border-2 border-kbc-gold/30 text-center">
                <p className="text-kbc-gold text-sm mb-2">Total Players</p>
                <p className="text-white text-2xl font-bold">{scores.length}</p>
              </div>
              <div className="bg-kbc-blue/50 backdrop-blur-md p-6 rounded-2xl border-2 border-kbc-gold/30 text-center">
                <p className="text-kbc-gold text-sm mb-2">Winners</p>
                <p className="text-white text-2xl font-bold">
                  {scores.filter(s => s.isWinner).length}
                </p>
              </div>
            </div>
          )}

          {/* Back to Home Button */}
          <div className="text-center mt-8">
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

export default Leaderboard;
