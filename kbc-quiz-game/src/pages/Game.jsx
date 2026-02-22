import React, { useState, useEffect, useRef } from 'react';
import { useNavigate } from 'react-router-dom';
import { questions, generateAudiencePoll, shuffleArray } from '../utils/questions';
import { fadeIn, fadeOut, zoomIn, confettiExplosion } from '../utils/animations';
import { getPlayerProfile, updatePlayerRating, trackLifelineUsage, completeGameSession, getPlayerSkillLevel, getSkillLevelName } from '../utils/playerRating';
import { selectQuestionsAdaptively, enhanceQuestion, getPrizeForLevel } from '../utils/adaptiveDifficulty';
import { saveGameSession } from '../utils/analytics';
import GameOver from '../components/GameOver';
import { FaPhone, FaUsers, FaLightbulb, FaClock, FaTrophy, FaStar } from 'react-icons/fa';

const prizeList = [
  { level: 1, amount: '₹1,000', value: 1000 },
  { level: 2, amount: '₹2,000', value: 2000 },
  { level: 3, amount: '₹3,000', value: 3000 },
  { level: 4, amount: '₹5,000', value: 5000 },
  { level: 5, amount: '₹10,000', value: 10000 },
  { level: 6, amount: '₹20,000', value: 20000 },
  { level: 7, amount: '₹40,000', value: 40000 },
  { level: 8, amount: '₹80,000', value: 80000 },
  { level: 9, amount: '₹1,60,000', value: 160000 },
  { level: 10, amount: '₹3,20,000', value: 320000 },
  { level: 11, amount: '₹6,40,000', value: 640000 },
  { level: 12, amount: '₹12,50,000', value: 1250000 },
  { level: 13, amount: '₹25,00,000', value: 2500000 },
  { level: 14, amount: '₹50,00,000', value: 5000000 },
  { level: 15, amount: '₹7,00,00,000', value: 70000000 }
];

// Difficulty-based question selection (uses all 400 questions)
const getQuestionsByDifficulty = () => {
  const allQuestions = [...questions];
  const shuffled = shuffleArray(allQuestions);
  
  // Divide 400 questions into difficulty levels
  // Questions 1-5: Easy (first 100 questions)
  const easy = shuffled.slice(0, 100);
  // Questions 6-10: Medium (next 100 questions)
  const medium = shuffled.slice(100, 200);
  // Questions 11-13: Hard (next 100 questions)
  const hard = shuffled.slice(200, 300);
  // Questions 14-15: Expert (last 100 questions)
  const expert = shuffled.slice(300, 400);
  
  // Select random questions from each difficulty
  const selectedQuestions = [
    ...shuffleArray(easy).slice(0, 5),    // 5 easy questions
    ...shuffleArray(medium).slice(0, 5),  // 5 medium questions
    ...shuffleArray(hard).slice(0, 3),    // 3 hard questions
    ...shuffleArray(expert).slice(0, 2)   // 2 expert questions
  ];
  
  return selectedQuestions;
};

const Game = () => {
  const navigate = useNavigate();
  const [playerName, setPlayerName] = useState('');
  const [playerProfile, setPlayerProfile] = useState(null);
  const [gameQuestions, setGameQuestions] = useState([]);
  const [currentQuestionIndex, setCurrentQuestionIndex] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [isAnswerLocked, setIsAnswerLocked] = useState(false);
  const [gameOver, setGameOver] = useState(false);
  const [score, setScore] = useState(0);
  const [isWinner, setIsWinner] = useState(false);
  const [timeLeft, setTimeLeft] = useState(60);
  const [timerActive, setTimerActive] = useState(true);
  const [questionStartTime, setQuestionStartTime] = useState(Date.now());
  
  // Session tracking for analytics
  const [sessionData, setSessionData] = useState([]);
  const [lifelinesUsedInSession, setLifelinesUsedInSession] = useState({
    fiftyFifty: false,
    audiencePoll: false,
    phoneAFriend: false
  });
  
  // Lifelines
  const [lifelines, setLifelines] = useState({
    fiftyFifty: true,
    audiencePoll: true,
    phoneAFriend: true
  });
  const [removedOptions, setRemovedOptions] = useState([]);
  const [showAudiencePoll, setShowAudiencePoll] = useState(false);
  const [audiencePollData, setAudiencePollData] = useState(null);
  const [showExpertHint, setShowExpertHint] = useState(false);
  const [currentLifelineUsed, setCurrentLifelineUsed] = useState(null);
  
  const questionRef = useRef(null);
  const optionsRef = useRef([]);
  const timerRef = useRef(null);

  // Initialize game with adaptive difficulty
  useEffect(() => {
    const name = localStorage.getItem('kbc-current-player') || 'Player';
    setPlayerName(name);
    
    // Get player profile for adaptive difficulty
    const profile = getPlayerProfile(name);
    setPlayerProfile(profile);
    
    // Get questions adapted to player skill level
    const selectedQuestions = selectQuestionsAdaptively(questions, name);
    setGameQuestions(selectedQuestions);
    
    // Reset question start time
    setQuestionStartTime(Date.now());
  }, []);

  // Timer
  useEffect(() => {
    if (timerActive && !gameOver && !isAnswerLocked) {
      timerRef.current = setInterval(() => {
        setTimeLeft((prev) => {
          if (prev <= 1) {
            handleTimeout();
            return 0;
          }
          return prev - 1;
        });
      }, 1000);
    }
    return () => clearInterval(timerRef.current);
  }, [timerActive, gameOver, isAnswerLocked, currentQuestionIndex]);

  // Animations
  useEffect(() => {
    if (questionRef.current) {
      fadeIn(questionRef.current, 0.8);
    }
    optionsRef.current.forEach((ref, index) => {
      if (ref) {
        setTimeout(() => fadeIn(ref, 0.5), index * 100);
      }
    });
  }, [currentQuestionIndex]);

  const handleTimeout = () => {
    setTimerActive(false);
    
    // Track timeout as wrong answer
    const currentQuestion = gameQuestions[currentQuestionIndex];
    const timeTaken = 60; // Full time used
    
    // Update session data
    setSessionData(prev => [...prev, {
      id: currentQuestion.id,
      difficulty: currentQuestion.difficulty || 2,
      category: currentQuestion.category || 'General Knowledge',
      timeTaken,
      correct: false,
      usedLifeline: currentLifelineUsed,
      playerRatingAtTime: playerProfile?.rating || 1200
    }]);
    
    // Update player rating
    if (playerName) {
      updatePlayerRating(playerName, currentQuestion.difficulty || 2, false, timeTaken, currentQuestion.category);
    }
    
    endGame(false);
  };

  const handleAnswerClick = (option) => {
    if (isAnswerLocked || gameOver) return;
    
    setSelectedAnswer(option);
    setIsAnswerLocked(true);
    setTimerActive(false);
    
    const currentQuestion = gameQuestions[currentQuestionIndex];
    const isCorrect = option === currentQuestion.answer;
    const timeTaken = Math.round((Date.now() - questionStartTime) / 1000);
    
    // Track this question's performance
    const questionData = {
      id: currentQuestion.id,
      difficulty: currentQuestion.difficulty || 2,
      category: currentQuestion.category || 'General Knowledge',
      timeTaken,
      correct: isCorrect,
      usedLifeline: currentLifelineUsed,
      playerRatingAtTime: playerProfile?.rating || 1200
    };
    
    setSessionData(prev => [...prev, questionData]);
    
    // Update player rating in real-time
    if (playerName) {
      const { profile: updatedProfile, ratingChange } = updatePlayerRating(
        playerName, 
        currentQuestion.difficulty || 2, 
        isCorrect, 
        timeTaken, 
        currentQuestion.category
      );
      setPlayerProfile(updatedProfile);
    }
    
    setTimeout(() => {
      if (isCorrect) {
        const newScore = currentQuestionIndex + 1;
        setScore(newScore);
        
        if (currentQuestionIndex === 14) {
          // Winner!
          confettiExplosion();
          setIsWinner(true);
          setTimeout(() => endGame(true), 2000);
        } else {
          // Next question - reset for new question
          setTimeout(() => {
            setCurrentQuestionIndex(currentQuestionIndex + 1);
            setSelectedAnswer(null);
            setIsAnswerLocked(false);
            setTimeLeft(60);
            setTimerActive(true);
            setRemovedOptions([]);
            setShowAudiencePoll(false);
            setShowExpertHint(false);
            setCurrentLifelineUsed(null);
            setQuestionStartTime(Date.now());
          }, 1500);
        }
      } else {
        // Wrong answer
        setTimeout(() => endGame(false), 1500);
      }
    }, 1000);
  };

  const endGame = (won) => {
    setGameOver(true);
    
    // Calculate prize value based on questions answered
    const finalScore = won ? 15 : currentQuestionIndex;
    const prizeValue = prizeList[finalScore > 0 ? finalScore - 1 : 0]?.value || 0;
    
    // Update leaderboard
    const leaderboard = JSON.parse(localStorage.getItem('kbc-leaderboard') || '[]');
    const prizeWon = prizeList[finalScore > 0 ? finalScore - 1 : 0]?.amount || '₹0';
    
    leaderboard.push({
      name: playerName,
      score: finalScore,
      prize: prizeWon,
      date: new Date().toLocaleDateString()
    });
    
    leaderboard.sort((a, b) => b.score - a.score);
    localStorage.setItem('kbc-leaderboard', JSON.stringify(leaderboard.slice(0, 10)));
    
    // Update statistics
    const stats = JSON.parse(localStorage.getItem('kbc-statistics') || JSON.stringify({
      gamesPlayed: 0,
      totalWinnings: 0,
      highestScore: 0,
      averageScore: 0
    }));
    
    stats.gamesPlayed += 1;
    stats.highestScore = Math.max(stats.highestScore, finalScore);
    stats.averageScore = ((stats.averageScore * (stats.gamesPlayed - 1)) + finalScore) / stats.gamesPlayed;
    
    localStorage.setItem('kbc-statistics', JSON.stringify(stats));
    
    // Complete game session for rating update
    completeGameSession(playerName, finalScore, sessionData.length, won);
    
    // Save analytics data for ML training
    const totalCorrectAnswers = sessionData.filter(q => q.correct).length;
    const avgTime = sessionData.length > 0 
      ? sessionData.reduce((acc, q) => acc + q.timeTaken, 0) / sessionData.length 
      : 0;
    
    saveGameSession({
      playerName,
      playerRating: playerProfile?.rating || 1200,
      questions: sessionData,
      totalCorrect: totalCorrectAnswers,
      totalQuestions: sessionData.length,
      finalPrize: prizeValue,
      isWinner: won,
      lifelinesUsed: lifelinesUsedInSession,
      avgTimePerQuestion: Math.round(avgTime)
    });
    
    // Store final score value for GameOver component
    setScore(prizeValue);
  };

  // Lifeline: 50-50
  const useFiftyFifty = () => {
    if (!lifelines.fiftyFifty || isAnswerLocked) return;
    
    const currentQuestion = gameQuestions[currentQuestionIndex];
    const wrongOptions = currentQuestion.options.filter(opt => opt !== currentQuestion.answer);
    const toRemove = shuffleArray(wrongOptions).slice(0, 2);
    
    setRemovedOptions(toRemove);
    setLifelines({ ...lifelines, fiftyFifty: false });
    setCurrentLifelineUsed('fiftyFifty');
    setLifelinesUsedInSession(prev => ({ ...prev, fiftyFifty: true }));
    trackLifelineUsage(playerName, 'fiftyFifty');
  };

  // Lifeline: Audience Poll
  const useAudiencePoll = () => {
    if (!lifelines.audiencePoll || isAnswerLocked) return;
    
    const currentQuestion = gameQuestions[currentQuestionIndex];
    const pollData = generateAudiencePoll(currentQuestion);
    
    setAudiencePollData(pollData);
    setShowAudiencePoll(true);
    setLifelines({ ...lifelines, audiencePoll: false });
    setCurrentLifelineUsed('audiencePoll');
    setLifelinesUsedInSession(prev => ({ ...prev, audiencePoll: true }));
    trackLifelineUsage(playerName, 'audiencePoll');
  };

  // Lifeline: Phone a Friend (Expert Hint)
  const usePhoneAFriend = () => {
    if (!lifelines.phoneAFriend || isAnswerLocked) return;
    
    setShowExpertHint(true);
    setLifelines({ ...lifelines, phoneAFriend: false });
    setCurrentLifelineUsed('phoneAFriend');
    setLifelinesUsedInSession(prev => ({ ...prev, phoneAFriend: true }));
    trackLifelineUsage(playerName, 'phoneAFriend');
  };

  if (gameQuestions.length === 0) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center">
        <div className="text-white text-2xl">Loading questions...</div>
      </div>
    );
  }

  if (gameOver) {
    return (
      <GameOver
        score={score}
        isWinner={isWinner}
        onPlayAgain={() => navigate('/')}
      />
    );
  }

  const currentQuestion = gameQuestions[currentQuestionIndex];
  const isOptionRemoved = (option) => removedOptions.includes(option);
  const getOptionClass = (option) => {
    let baseClass = "w-full p-4 text-left rounded-xl text-lg font-semibold transition-all transform hover:scale-105 border-2 ";
    
    if (isOptionRemoved(option)) {
      return baseClass + "opacity-30 cursor-not-allowed bg-gray-600 border-gray-700";
    }
    
    if (selectedAnswer === option) {
      const isCorrect = option === currentQuestion.answer;
      return baseClass + (isCorrect 
        ? "bg-green-500 border-green-300 text-white animate-pulse" 
        : "bg-red-500 border-red-300 text-white animate-pulse");
    }
    
    return baseClass + "bg-kbc-blue border-kbc-gold text-white hover:bg-purple-700 hover:border-yellow-300";
  };

  return (
    <div className="min-h-screen animated-bg p-4">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-6">
          <div className="text-white">
            <h2 className="text-2xl font-bold text-kbc-gold">{playerName}</h2>
            <div className="flex items-center gap-2 text-sm">
              <FaStar className="text-yellow-400" />
              <span className="text-yellow-400 font-semibold">
                {playerProfile ? `${playerProfile.rating} ELO` : '1200 ELO'}
              </span>
              <span className="opacity-60">•</span>
              <span className="text-green-400">
                {playerProfile ? getSkillLevelName(getPlayerSkillLevel(playerProfile.rating)) : 'Intermediate'}
              </span>
            </div>
            <p className="text-sm opacity-80">Question {currentQuestionIndex + 1} of 15</p>
          </div>
          
          {/* Timer */}
          <div className="text-center">
            <div className={`text-4xl font-bold ${timeLeft <= 10 ? 'text-red-500 animate-pulse' : 'text-kbc-gold'}`}>
              <FaClock className="inline mr-2" />
              {timeLeft}s
            </div>
            {currentQuestion.difficulty && (
              <p className="text-xs text-gray-300 mt-1">
                Difficulty: {['Easy', 'Medium', 'Hard'][currentQuestion.difficulty - 1] || 'Medium'}
              </p>
            )}
          </div>
          
          <div className="text-right text-white">
            <p className="text-sm opacity-80">Prize Money</p>
            <p className="text-2xl font-bold text-kbc-gold">{prizeList[currentQuestionIndex].amount}</p>
            {currentQuestion.category && (
              <p className="text-xs text-purple-300">{currentQuestion.category}</p>
            )}
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Main Question Area */}
          <div className="lg:col-span-3 space-y-6">
            {/* Lifelines */}
            <div className="flex justify-center gap-4 flex-wrap">
              <button
                onClick={useFiftyFifty}
                disabled={!lifelines.fiftyFifty || isAnswerLocked}
                className={`px-6 py-3 rounded-full font-bold transition-all transform hover:scale-110 border-2 ${
                  lifelines.fiftyFifty 
                    ? 'bg-blue-600 text-white border-blue-400 hover:bg-blue-700' 
                    : 'bg-gray-600 text-gray-400 border-gray-500 cursor-not-allowed opacity-50'
                }`}
              >
                50:50
              </button>
              
              <button
                onClick={useAudiencePoll}
                disabled={!lifelines.audiencePoll || isAnswerLocked}
                className={`px-6 py-3 rounded-full font-bold transition-all transform hover:scale-110 border-2 inline-flex items-center gap-2 ${
                  lifelines.audiencePoll 
                    ? 'bg-green-600 text-white border-green-400 hover:bg-green-700' 
                    : 'bg-gray-600 text-gray-400 border-gray-500 cursor-not-allowed opacity-50'
                }`}
              >
                <FaUsers /> Audience Poll
              </button>
              
              <button
                onClick={usePhoneAFriend}
                disabled={!lifelines.phoneAFriend || isAnswerLocked}
                className={`px-6 py-3 rounded-full font-bold transition-all transform hover:scale-110 border-2 inline-flex items-center gap-2 ${
                  lifelines.phoneAFriend 
                    ? 'bg-purple-600 text-white border-purple-400 hover:bg-purple-700' 
                    : 'bg-gray-600 text-gray-400 border-gray-500 cursor-not-allowed opacity-50'
                }`}
              >
                <FaPhone /> Phone a Friend
              </button>
            </div>

            {/* Question */}
            <div ref={questionRef} className="bg-kbc-blue bg-opacity-90 p-8 rounded-2xl border-2 border-kbc-gold">
              <p className="text-2xl md:text-3xl text-white font-semibold text-center">
                {currentQuestion.question}
              </p>
            </div>

            {/* Expert Hint */}
            {showExpertHint && (
              <div className="bg-purple-600 bg-opacity-90 p-6 rounded-xl border-2 border-purple-400 animate-fadeIn">
                <div className="flex items-start gap-3">
                  <FaLightbulb className="text-yellow-300 text-2xl shrink-0 mt-1" />
                  <div>
                    <p className="text-white font-bold mb-2">Expert's Advice:</p>
                    <p className="text-white">{currentQuestion.hint}</p>
                  </div>
                </div>
              </div>
            )}

            {/* Audience Poll */}
            {showAudiencePoll && audiencePollData && (
              <div className="bg-green-600 bg-opacity-90 p-6 rounded-xl border-2 border-green-400 animate-fadeIn">
                <p className="text-white font-bold mb-4 flex items-center gap-2">
                  <FaUsers /> Audience Poll Results:
                </p>
                <div className="space-y-2">
                  {Object.entries(audiencePollData).map(([option, percentage]) => (
                    <div key={option} className="flex items-center gap-3">
                      <span className="text-white font-semibold w-32 truncate">{option}:</span>
                      <div className="flex-1 bg-white bg-opacity-20 rounded-full h-6">
                        <div
                          className="bg-yellow-400 h-6 rounded-full flex items-center justify-end pr-2"
                          style={{ width: `${percentage}%` }}
                        >
                          <span className="text-xs font-bold text-kbc-blue">{percentage}%</span>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Options */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {currentQuestion.options.map((option, index) => (
                <button
                  key={index}
                  ref={(el) => (optionsRef.current[index] = el)}
                  onClick={() => !isOptionRemoved(option) && handleAnswerClick(option)}
                  disabled={isAnswerLocked || isOptionRemoved(option)}
                  className={getOptionClass(option)}
                >
                  <span className="font-bold mr-2">{String.fromCharCode(65 + index)}.</span>
                  {option}
                </button>
              ))}
            </div>
          </div>

          {/* Prize Ladder */}
          <div className="lg:col-span-1">
            <div className="bg-kbc-blue bg-opacity-90 p-4 rounded-2xl border-2 border-kbc-gold sticky top-4">
              <h3 className="text-xl font-bold text-kbc-gold mb-4 text-center flex items-center justify-center gap-2">
                <FaTrophy /> Prize Ladder
              </h3>
              <div className="space-y-2">
                {[...prizeList].reverse().map((prize, index) => {
                  const actualLevel = 15 - index;
                  const isCurrentLevel = actualLevel === currentQuestionIndex + 1;
                  const isCompleted = actualLevel <= currentQuestionIndex;
                  
                  return (
                    <div
                      key={prize.level}
                      className={`p-3 rounded-lg text-center font-semibold transition-all ${
                        isCurrentLevel
                          ? 'bg-kbc-gold text-kbc-blue scale-110 animate-pulse border-2 border-yellow-300'
                          : isCompleted
                          ? 'bg-green-600 text-white border border-green-400'
                          : 'bg-purple-800 bg-opacity-50 text-white border border-purple-600'
                      }`}
                    >
                      <div className="text-xs opacity-80">Level {prize.level}</div>
                      <div className="text-lg font-bold">{prize.amount}</div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Game;
