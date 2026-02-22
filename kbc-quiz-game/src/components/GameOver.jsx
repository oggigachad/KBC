import React, { useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTrophy, FaHome, FaRedo } from 'react-icons/fa';
import { confettiExplosion, zoomIn } from '../utils/animations';
import { PRIZE_LADDER } from '../constants/gameConfig';
import { saveScore, isTopScore } from '../utils/leaderboard';
import ShareScore from './ShareScore';

const GameOver = ({ score, isWinner, onPlayAgain }) => {
  const containerRef = useRef(null);
  const cardRef = useRef(null);
  const navigate = useNavigate();

  useEffect(() => {
    if (cardRef.current) {
      zoomIn(cardRef.current, 1);
    }
    
    if (isWinner && containerRef.current) {
      confettiExplosion();
    }

    // Save score to leaderboard
    const playerName = localStorage.getItem('kbc-current-player') || 'Anonymous';
    const level = PRIZE_LADDER.findIndex(p => p.value === score) + 1;
    saveScore(playerName, score, level, isWinner);
  }, [isWinner, score]);

  const getScoreMessage = () => {
    if (isWinner) {
      return "🎉 Congratulations! You're a CROREPATI! 🎉";
    } else if (score >= 320000) {
      return "🌟 Excellent Performance! 🌟";
    } else if (score >= 10000) {
      return "👏 Well Played! 👏";
    } else {
      return "Better Luck Next Time!";
    }
  };

  const formatCurrency = (amount) => {
    if (amount >= 10000000) {
      return `₹ ${(amount / 10000000).toFixed(2)} Crore`;
    } else if (amount >= 100000) {
      return `₹ ${(amount / 100000).toFixed(2)} Lakh`;
    } else {
      return `₹ ${amount.toLocaleString('en-IN')}`;
    }
  };

  const handleViewLeaderboard = () => {
    navigate('/leaderboard');
  };  return (
    <div ref={containerRef} className="min-h-screen animated-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="spotlight"></div>
      
      <div ref={cardRef} className="max-w-2xl w-full bg-gradient-to-br from-kbc-purple to-kbc-blue p-8 md:p-12 rounded-3xl border-4 border-kbc-gold glow-border relative z-10">
        <div className="text-center">
          {/* Trophy/Icon */}
          <div className="text-8xl mb-6">
            {isWinner ? '🏆' : score >= 10000 ? '⭐' : '🎯'}
          </div>

          {/* Message */}
          <h1 className="text-4xl md:text-5xl font-bold text-kbc-gold glow-text mb-6">
            {getScoreMessage()}
          </h1>

          {/* Score Display */}
          <div className="bg-kbc-blue bg-opacity-50 p-6 rounded-2xl border-2 border-kbc-gold mb-8">
            <p className="text-white text-xl mb-2">Your Total Winnings</p>
            <p className="text-kbc-gold text-5xl md:text-6xl font-bold glow-text">
              {formatCurrency(score)}
            </p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 gap-4 mb-8">
            <div className="bg-kbc-blue bg-opacity-30 p-4 rounded-lg border border-kbc-gold">
              <p className="text-kbc-gold text-sm mb-1">Questions Answered</p>
              <p className="text-white text-2xl font-bold">
                {PRIZE_LADDER.findIndex(p => p.value === score) + 1}
              </p>
            </div>
            <div className="bg-kbc-blue bg-opacity-30 p-4 rounded-lg border border-kbc-gold">
              <p className="text-kbc-gold text-sm mb-1">Accuracy</p>
              <p className="text-white text-2xl font-bold">
                {score > 0 ? '100%' : '0%'}
              </p>
            </div>
          </div>

          {/* Social Sharing */}
          <ShareScore 
            score={score} 
            isWinner={isWinner}
            playerName={localStorage.getItem('kbc-current-player') || 'Player'}
          />

          {/* Buttons */}
          <div className="space-y-4">
            <button
              onClick={onPlayAgain}
              className="w-full bg-gradient-to-r from-kbc-gold to-yellow-500 text-kbc-blue px-12 py-4 rounded-full text-2xl font-bold hover:from-yellow-500 hover:to-kbc-gold transition-all transform hover:scale-110 shadow-2xl inline-flex items-center justify-center gap-3"
            >
              <FaRedo />
              Play Again
            </button>

            <button
              onClick={handleViewLeaderboard}
              className="w-full bg-gradient-to-r from-purple-600 to-purple-800 text-white px-12 py-4 rounded-full text-xl font-bold hover:from-purple-700 hover:to-purple-900 transition-all transform hover:scale-110 shadow-2xl border-2 border-purple-400 inline-flex items-center justify-center gap-3"
            >
              <FaTrophy />
              View Leaderboard
            </button>
          </div>

          {/* Top Score Badge */}
          {isTopScore(score) && score > 0 && (
            <div className="mt-6 bg-yellow-500/20 border-2 border-yellow-400 rounded-lg p-4">
              <p className="text-yellow-400 font-bold text-center flex items-center justify-center gap-2">
                <FaTrophy /> Top 10 Score! Check the Leaderboard!
              </p>
            </div>
          )}

          {/* Additional Message */}
          <p className="text-white text-lg mt-6 opacity-80">
            Thank you for playing Kaun Banega Crorepati!
          </p>
        </div>
      </div>
    </div>
  );
};

export default GameOver;