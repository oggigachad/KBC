import React, { useState, useEffect } from 'react';
import { FaCog, FaVolumeMute, FaVolumeUp, FaMoon, FaSun, FaTimes } from 'react-icons/fa';

const Settings = ({ isOpen, onClose }) => {
  const [settings, setSettings] = useState({
    soundEnabled: true,
    musicEnabled: true,
    difficulty: 'medium',
    theme: 'dark',
    language: 'english',
    timerDuration: 30,
    vibration: true
  });

  useEffect(() => {
    // Load settings from localStorage
    const savedSettings = localStorage.getItem('kbc-settings');
    if (savedSettings) {
      setSettings(JSON.parse(savedSettings));
    }
  }, []);

  const updateSetting = (key, value) => {
    const newSettings = { ...settings, [key]: value };
    setSettings(newSettings);
    localStorage.setItem('kbc-settings', JSON.stringify(newSettings));
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-black/90 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-kbc-purple to-kbc-blue p-8 rounded-3xl border-4 border-kbc-gold shadow-2xl max-w-2xl w-full glow-border relative">
        {/* Close Button */}
        <button
          onClick={onClose}
          className="absolute top-4 right-4 text-white hover:text-kbc-gold transition-colors"
        >
          <FaTimes size={24} />
        </button>

        {/* Header */}
        <div className="text-center mb-8">
          <FaCog className="text-6xl text-kbc-gold mx-auto mb-4 animate-spin-slow" />
          <h2 className="text-4xl font-bold text-kbc-gold glow-text">Settings</h2>
        </div>

        <div className="space-y-6">
          {/* Sound Effects */}
          <div className="flex items-center justify-between p-4 bg-kbc-blue/30 rounded-lg border border-kbc-gold/30">
            <div className="flex items-center gap-3">
              {settings.soundEnabled ? <FaVolumeUp className="text-kbc-gold" /> : <FaVolumeMute className="text-gray-400" />}
              <span className="text-white font-semibold">Sound Effects</span>
            </div>
            <button
              onClick={() => updateSetting('soundEnabled', !settings.soundEnabled)}
              className={`px-6 py-2 rounded-full font-bold transition-all ${
                settings.soundEnabled
                  ? 'bg-green-500 text-white'
                  : 'bg-red-500 text-white'
              }`}
            >
              {settings.soundEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Background Music */}
          <div className="flex items-center justify-between p-4 bg-kbc-blue/30 rounded-lg border border-kbc-gold/30">
            <div className="flex items-center gap-3">
              {settings.musicEnabled ? <FaVolumeUp className="text-kbc-gold" /> : <FaVolumeMute className="text-gray-400" />}
              <span className="text-white font-semibold">Background Music</span>
            </div>
            <button
              onClick={() => updateSetting('musicEnabled', !settings.musicEnabled)}
              className={`px-6 py-2 rounded-full font-bold transition-all ${
                settings.musicEnabled
                  ? 'bg-green-500 text-white'
                  : 'bg-red-500 text-white'
              }`}
            >
              {settings.musicEnabled ? 'ON' : 'OFF'}
            </button>
          </div>

          {/* Theme */}
          <div className="flex items-center justify-between p-4 bg-kbc-blue/30 rounded-lg border border-kbc-gold/30">
            <div className="flex items-center gap-3">
              {settings.theme === 'dark' ? <FaMoon className="text-kbc-gold" /> : <FaSun className="text-kbc-gold" />}
              <span className="text-white font-semibold">Theme</span>
            </div>
            <select
              value={settings.theme}
              onChange={(e) => updateSetting('theme', e.target.value)}
              className="bg-kbc-blue text-white px-6 py-2 rounded-lg border-2 border-kbc-gold/50 focus:border-kbc-gold focus:outline-none font-semibold"
            >
              <option value="dark">Dark</option>
              <option value="light">Light</option>
              <option value="classic">Classic KBC</option>
              <option value="neon">Neon</option>
            </select>
          </div>

          {/* Difficulty */}
          <div className="flex items-center justify-between p-4 bg-kbc-blue/30 rounded-lg border border-kbc-gold/30">
            <span className="text-white font-semibold">Difficulty Level</span>
            <select
              value={settings.difficulty}
              onChange={(e) => updateSetting('difficulty', e.target.value)}
              className="bg-kbc-blue text-white px-6 py-2 rounded-lg border-2 border-kbc-gold/50 focus:border-kbc-gold focus:outline-none font-semibold"
            >
              <option value="easy">Easy</option>
              <option value="medium">Medium</option>
              <option value="hard">Hard</option>
              <option value="expert">Expert</option>
            </select>
          </div>

          {/* Language */}
          <div className="flex items-center justify-between p-4 bg-kbc-blue/30 rounded-lg border border-kbc-gold/30">
            <span className="text-white font-semibold">Language</span>
            <select
              value={settings.language}
              onChange={(e) => updateSetting('language', e.target.value)}
              className="bg-kbc-blue text-white px-6 py-2 rounded-lg border-2 border-kbc-gold/50 focus:border-kbc-gold focus:outline-none font-semibold"
            >
              <option value="english">English</option>
              <option value="hindi">हिंदी (Hindi)</option>
            </select>
          </div>

          {/* Timer Duration */}
          <div className="flex items-center justify-between p-4 bg-kbc-blue/30 rounded-lg border border-kbc-gold/30">
            <span className="text-white font-semibold">Timer Duration</span>
            <select
              value={settings.timerDuration}
              onChange={(e) => updateSetting('timerDuration', Number(e.target.value))}
              className="bg-kbc-blue text-white px-6 py-2 rounded-lg border-2 border-kbc-gold/50 focus:border-kbc-gold focus:outline-none font-semibold"
            >
              <option value={15}>15 seconds</option>
              <option value={20}>20 seconds</option>
              <option value={30}>30 seconds</option>
              <option value={45}>45 seconds</option>
              <option value={60}>60 seconds</option>
            </select>
          </div>

          {/* Vibration */}
          <div className="flex items-center justify-between p-4 bg-kbc-blue/30 rounded-lg border border-kbc-gold/30">
            <span className="text-white font-semibold">Vibration Feedback</span>
            <button
              onClick={() => updateSetting('vibration', !settings.vibration)}
              className={`px-6 py-2 rounded-full font-bold transition-all ${
                settings.vibration
                  ? 'bg-green-500 text-white'
                  : 'bg-red-500 text-white'
              }`}
            >
              {settings.vibration ? 'ON' : 'OFF'}
            </button>
          </div>
        </div>

        {/* Save Button */}
        <div className="mt-8 text-center">
          <button
            onClick={onClose}
            className="bg-gradient-to-r from-kbc-gold to-yellow-500 text-kbc-blue px-12 py-4 rounded-full text-xl font-bold hover:from-yellow-500 hover:to-kbc-gold transition-all transform hover:scale-110 shadow-2xl"
          >
            Save & Close
          </button>
        </div>
      </div>
    </div>
  );
};

export default Settings;

// Export getSettings function for use in other components
export const getSettings = () => {
  const defaultSettings = {
    soundEnabled: true,
    musicEnabled: true,
    difficulty: 'medium',
    theme: 'dark',
    language: 'english',
    timerDuration: 30,
    vibration: true
  };
  
  const savedSettings = localStorage.getItem('kbc-settings');
  return savedSettings ? JSON.parse(savedSettings) : defaultSettings;
};
