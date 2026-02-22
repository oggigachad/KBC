import React, { useState } from 'react';
import { zoomIn } from '../utils/animations';

const PlayerNameModal = ({ onStart, onSkip }) => {
  const [name, setName] = useState('');
  const modalRef = React.useRef(null);

  React.useEffect(() => {
    if (modalRef.current) {
      zoomIn(modalRef.current, 0.8);
    }
  }, []);

  const handleSubmit = (e) => {
    e.preventDefault();
    if (name.trim()) {
      onStart(name.trim());
    }
  };

  const handleSkip = () => {
    onSkip('Anonymous Player');
  };

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
      <div 
        ref={modalRef}
        className="bg-gradient-to-br from-kbc-purple to-kbc-blue p-8 rounded-3xl border-4 border-kbc-gold shadow-2xl max-w-md w-full glow-border"
      >
        <div className="text-center mb-6">
          <div className="text-6xl mb-4">🎮</div>
          <h2 className="text-3xl font-bold text-kbc-gold glow-text mb-2">
            Welcome to KBC!
          </h2>
          <p className="text-white text-sm opacity-80">
            Enter your name to start playing
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Enter your name"
              className="w-full px-6 py-4 rounded-2xl bg-kbc-blue/50 text-white text-center text-xl border-2 border-kbc-gold/50 focus:border-kbc-gold focus:outline-none placeholder-gray-400 font-semibold"
              maxLength={20}
              autoFocus
            />
            <p className="text-xs text-gray-400 mt-2 text-center">
              {name.length}/20 characters
            </p>
          </div>

          <button
            type="submit"
            disabled={!name.trim()}
            className={`w-full bg-gradient-to-r from-kbc-gold to-yellow-500 text-kbc-blue font-bold py-4 rounded-2xl text-xl transition-all transform ${
              name.trim() 
                ? 'hover:scale-105 hover:from-yellow-500 hover:to-kbc-gold shadow-2xl' 
                : 'opacity-50 cursor-not-allowed'
            }`}
          >
            Start Game
          </button>

          <button
            type="button"
            onClick={handleSkip}
            className="w-full bg-kbc-blue/50 text-white font-semibold py-3 rounded-2xl border-2 border-kbc-gold/30 hover:border-kbc-gold/60 transition-all"
          >
            Play as Guest
          </button>
        </form>

        <div className="mt-6 text-center text-xs text-gray-400">
          <p>Your name will be saved to the leaderboard</p>
        </div>
      </div>
    </div>
  );
};

export default PlayerNameModal;
