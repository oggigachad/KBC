import React, { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaTrophy, FaPlay, FaChartLine, FaCog, FaChartBar, FaUser, FaStar } from 'react-icons/fa';
import { zoomIn, fadeOut } from '../utils/animations';
import PlayerNameModal from '../components/PlayerNameModal';
import Settings from '../components/Settings';
import PlayerProfile from '../components/PlayerProfile';
import { getPlayerProfile, getPlayerSkillLevel, getSkillLevelName } from '../utils/playerRating';

const Home = () => {
  const navigate = useNavigate();
  const logoRef = useRef(null);
  const buttonRef = useRef(null);
  const containerRef = useRef(null);
  const [showNameModal, setShowNameModal] = useState(false);
  const [showSettings, setShowSettings] = useState(false);
  const [showProfile, setShowProfile] = useState(false);
  const [currentPlayer, setCurrentPlayer] = useState(null);
  const [playerProfile, setPlayerProfile] = useState(null);

  useEffect(() => {
    if (logoRef.current) {
      zoomIn(logoRef.current, 1.2);
    }
    setTimeout(() => {
      if (buttonRef.current) {
        zoomIn(buttonRef.current, 0.8);
      }
    }, 500);
    
    // Load existing player
    const savedPlayer = localStorage.getItem('kbc-current-player');
    if (savedPlayer) {
      setCurrentPlayer(savedPlayer);
      setPlayerProfile(getPlayerProfile(savedPlayer));
    }
  }, []);

  const handleStartGame = () => {
    setShowNameModal(true);
  };

  const handleNameSubmit = (playerName) => {
    localStorage.setItem('kbc-current-player', playerName);
    setCurrentPlayer(playerName);
    setPlayerProfile(getPlayerProfile(playerName));
    setShowNameModal(false);
    if (containerRef.current) {
      fadeOut(containerRef.current, 0.5).then(() => {
        navigate('/game');
      });
    }
  };

  const handleViewLeaderboard = () => {
    navigate('/leaderboard');
  };

  return (
    <div ref={containerRef} className="min-h-screen animated-bg flex items-center justify-center p-4 relative overflow-hidden">
      <div className="spotlight"></div>
      
      <div className="text-center relative z-10">
        {/* Player Welcome Banner */}
        {currentPlayer && playerProfile && (
          <div className="mb-6 bg-kbc-purple bg-opacity-50 px-6 py-3 rounded-full border border-kbc-gold inline-flex items-center gap-3 cursor-pointer hover:bg-opacity-70 transition-all"
               onClick={() => setShowProfile(true)}>
            <FaUser className="text-kbc-gold" />
            <span className="text-white font-semibold">{currentPlayer}</span>
            <span className="text-yellow-400 flex items-center gap-1">
              <FaStar className="text-sm" />
              {playerProfile.rating} ELO
            </span>
            <span className="text-green-400 text-sm">
              ({getSkillLevelName(getPlayerSkillLevel(playerProfile.rating))})
            </span>
          </div>
        )}

        {/* Logo */}
        <div ref={logoRef} className="mb-12">
          <h1 className="text-6xl md:text-8xl font-bold text-kbc-gold glow-text mb-4">
            KBC
          </h1>
          <p className="text-2xl md:text-4xl text-white font-semibold">
            Kaun Banega Crorepati
          </p>
          <p className="text-lg md:text-xl text-kbc-gold mt-2 italic">
            AI-Powered Adaptive Quiz
          </p>
        </div>

        {/* Game Info */}
        <div className="bg-kbc-blue bg-opacity-50 p-6 rounded-2xl border-2 border-kbc-gold mb-8 max-w-2xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-white">
            <div className="p-4">
              <p className="text-4xl font-bold text-kbc-gold mb-2">400</p>
              <p className="text-sm">Questions</p>
            </div>
            <div className="p-4">
              <p className="text-4xl font-bold text-kbc-gold mb-2">3</p>
              <p className="text-sm">Lifelines</p>
            </div>
            <div className="p-4">
              <p className="text-4xl font-bold text-kbc-gold mb-2">₹7Cr</p>
              <p className="text-sm">Grand Prize</p>
            </div>
            <div className="p-4">
              <p className="text-4xl font-bold text-kbc-gold mb-2">ELO</p>
              <p className="text-sm">Rating System</p>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div ref={buttonRef} className="space-y-4">
          <button
            onClick={handleStartGame}
            className="bg-gradient-to-r from-kbc-gold to-yellow-500 text-kbc-blue px-16 py-5 rounded-full text-3xl font-bold hover:from-yellow-500 hover:to-kbc-gold transition-all transform hover:scale-110 shadow-2xl animate-glow inline-flex items-center gap-3"
          >
            <FaPlay />
            START GAME
          </button>

          <div className="flex flex-col sm:flex-row gap-4 justify-center flex-wrap">
            <button
              onClick={() => setShowSettings(true)}
              className="bg-gradient-to-r from-gray-600 to-gray-800 text-white px-6 py-3 rounded-full text-lg font-bold hover:from-gray-700 hover:to-gray-900 transition-all transform hover:scale-110 shadow-xl border-2 border-gray-400 inline-flex items-center gap-2 justify-center"
            >
              <FaCog />
              Settings
            </button>

            <button
              onClick={handleViewLeaderboard}
              className="bg-gradient-to-r from-purple-600 to-purple-800 text-white px-6 py-3 rounded-full text-lg font-bold hover:from-purple-700 hover:to-purple-900 transition-all transform hover:scale-110 shadow-xl border-2 border-purple-400 inline-flex items-center gap-2 justify-center"
            >
              <FaTrophy />
              Leaderboard
            </button>

            <button
              onClick={() => navigate('/statistics')}
              className="bg-gradient-to-r from-green-600 to-green-800 text-white px-6 py-3 rounded-full text-lg font-bold hover:from-green-700 hover:to-green-900 transition-all transform hover:scale-110 shadow-xl border-2 border-green-400 inline-flex items-center gap-2 justify-center"
            >
              <FaChartLine />
              Statistics
            </button>

            <button
              onClick={() => navigate('/analytics')}
              className="bg-gradient-to-r from-blue-600 to-blue-800 text-white px-6 py-3 rounded-full text-lg font-bold hover:from-blue-700 hover:to-blue-900 transition-all transform hover:scale-110 shadow-xl border-2 border-blue-400 inline-flex items-center gap-2 justify-center"
            >
              <FaChartBar />
              Analytics
            </button>
          </div>
        </div>

        {/* Instructions */}
        <div className="mt-8 text-white text-sm max-w-md mx-auto">
          <p className="opacity-80">
            Answer 15 questions correctly to win ₹7 Crore!
            <br />
            Adaptive difficulty based on your skill level.
          </p>
        </div>
      </div>

      {/* Player Name Modal */}
      {showNameModal && (
        <PlayerNameModal 
          onStart={handleNameSubmit}
          onSkip={handleNameSubmit}
        />
      )}

      {/* Settings Modal */}
      {showSettings && <Settings onClose={() => setShowSettings(false)} />}

      {/* Player Profile Modal */}
      {showProfile && currentPlayer && (
        <PlayerProfile 
          playerName={currentPlayer} 
          onClose={() => setShowProfile(false)} 
        />
      )}
    </div>
  );
};

export default Home;