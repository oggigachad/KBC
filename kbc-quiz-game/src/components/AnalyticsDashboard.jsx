import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { FaChartBar, FaUsers, FaBrain, FaLightbulb, FaHome, FaDownload, FaTrash } from 'react-icons/fa';
import { getAnalytics, exportMLTrainingData, analyzeQuestionDifficulty, clearAnalytics } from '../utils/analytics';
import { getAllPlayerRatings } from '../utils/playerRating';

const AnalyticsDashboard = () => {
  const navigate = useNavigate();
  const [analytics, setAnalytics] = useState(null);
  const [topPlayers, setTopPlayers] = useState([]);
  const [questionAnalysis, setQuestionAnalysis] = useState([]);
  const [showMLData, setShowMLData] = useState(false);
  const [mlData, setMlData] = useState([]);

  useEffect(() => {
    loadAnalytics();
  }, []);

  const loadAnalytics = () => {
    setAnalytics(getAnalytics());
    setTopPlayers(getAllPlayerRatings().slice(0, 10));
    setQuestionAnalysis(analyzeQuestionDifficulty().slice(0, 20));
  };

  const handleExportML = () => {
    const data = exportMLTrainingData();
    setMlData(data);
    setShowMLData(true);
    
    // Also download as JSON
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `kbc_ml_training_data_${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const handleClearData = () => {
    if (clearAnalytics()) {
      loadAnalytics();
    }
  };

  if (!analytics) {
    return (
      <div className="min-h-screen animated-bg flex items-center justify-center">
        <div className="text-white text-2xl">Loading Analytics...</div>
      </div>
    );
  }

  return (
    <div className="min-h-screen animated-bg p-4 md:p-8">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-4xl font-bold text-kbc-gold flex items-center gap-3">
              <FaChartBar />
              Analytics Dashboard
            </h1>
            <p className="text-gray-300">ML Training Data & Game Insights</p>
          </div>
          <button
            onClick={() => navigate('/')}
            className="bg-kbc-gold text-kbc-blue px-6 py-2 rounded-full font-bold flex items-center gap-2"
          >
            <FaHome /> Home
          </button>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-gradient-to-br from-blue-600/50 to-blue-800/50 rounded-xl p-6 border border-blue-400">
            <p className="text-blue-300 text-sm">Total Games</p>
            <p className="text-4xl font-bold text-white">{analytics.totalGames}</p>
          </div>
          <div className="bg-gradient-to-br from-green-600/50 to-green-800/50 rounded-xl p-6 border border-green-400">
            <p className="text-green-300 text-sm">Total Players</p>
            <p className="text-4xl font-bold text-white">{analytics.totalPlayers}</p>
          </div>
          <div className="bg-gradient-to-br from-yellow-600/50 to-yellow-800/50 rounded-xl p-6 border border-yellow-400">
            <p className="text-yellow-300 text-sm">Avg Accuracy</p>
            <p className="text-4xl font-bold text-white">{analytics.avgAccuracy}%</p>
          </div>
          <div className="bg-gradient-to-br from-purple-600/50 to-purple-800/50 rounded-xl p-6 border border-purple-400">
            <p className="text-purple-300 text-sm">Win Rate</p>
            <p className="text-4xl font-bold text-white">{analytics.winRate}%</p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Difficulty Breakdown */}
          <div className="bg-kbc-blue bg-opacity-50 rounded-xl p-6 border-2 border-kbc-gold">
            <h2 className="text-2xl font-bold text-kbc-gold mb-4 flex items-center gap-2">
              <FaBrain /> Difficulty Analysis
            </h2>
            <div className="space-y-4">
              {['Easy', 'Medium', 'Hard'].map((name, idx) => {
                const stats = analytics.difficultyBreakdown[idx + 1] || { accuracy: 0, total: 0 };
                const colors = ['bg-green-500', 'bg-yellow-500', 'bg-red-500'];
                return (
                  <div key={name}>
                    <div className="flex justify-between text-white mb-1">
                      <span>{name}</span>
                      <span>{stats.accuracy}% ({stats.total} questions)</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-4">
                      <div
                        className={`${colors[idx]} rounded-full h-4 transition-all`}
                        style={{ width: `${stats.accuracy}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Lifeline Usage */}
          <div className="bg-kbc-blue bg-opacity-50 rounded-xl p-6 border-2 border-kbc-gold">
            <h2 className="text-2xl font-bold text-kbc-gold mb-4 flex items-center gap-2">
              <FaLightbulb /> Lifeline Usage
            </h2>
            <div className="space-y-4">
              {[
                { key: 'fiftyFifty', name: '50:50', color: 'bg-blue-500' },
                { key: 'audiencePoll', name: 'Audience Poll', color: 'bg-green-500' },
                { key: 'phoneAFriend', name: 'Phone a Friend', color: 'bg-purple-500' }
              ].map(lifeline => {
                const usage = analytics.lifelineUsage[lifeline.key] || 0;
                const percentage = analytics.totalGames > 0 
                  ? Math.round((usage / analytics.totalGames) * 100) 
                  : 0;
                return (
                  <div key={lifeline.key}>
                    <div className="flex justify-between text-white mb-1">
                      <span>{lifeline.name}</span>
                      <span>{usage} times ({percentage}% of games)</span>
                    </div>
                    <div className="w-full bg-gray-700 rounded-full h-4">
                      <div
                        className={`${lifeline.color} rounded-full h-4 transition-all`}
                        style={{ width: `${Math.min(percentage, 100)}%` }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>

          {/* Top Players by Rating */}
          <div className="bg-kbc-blue bg-opacity-50 rounded-xl p-6 border-2 border-kbc-gold">
            <h2 className="text-2xl font-bold text-kbc-gold mb-4 flex items-center gap-2">
              <FaUsers /> Top Players (by ELO)
            </h2>
            {topPlayers.length > 0 ? (
              <div className="space-y-2">
                {topPlayers.map((player, idx) => (
                  <div key={player.name} className="flex justify-between items-center p-2 rounded bg-kbc-purple bg-opacity-30">
                    <div className="flex items-center gap-3">
                      <span className={`w-6 h-6 rounded-full flex items-center justify-center text-sm font-bold ${
                        idx === 0 ? 'bg-yellow-500 text-black' :
                        idx === 1 ? 'bg-gray-300 text-black' :
                        idx === 2 ? 'bg-orange-400 text-black' :
                        'bg-gray-600 text-white'
                      }`}>
                        {idx + 1}
                      </span>
                      <span className="text-white">{player.name}</span>
                    </div>
                    <span className="text-kbc-gold font-bold">{player.rating}</span>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-gray-400">No player data yet</p>
            )}
          </div>

          {/* Category Performance */}
          <div className="bg-kbc-blue bg-opacity-50 rounded-xl p-6 border-2 border-kbc-gold">
            <h2 className="text-2xl font-bold text-kbc-gold mb-4">Category Performance</h2>
            {Object.keys(analytics.categoryPerformance).length > 0 ? (
              <div className="space-y-2 max-h-64 overflow-y-auto">
                {Object.entries(analytics.categoryPerformance)
                  .sort((a, b) => b[1].total - a[1].total)
                  .slice(0, 10)
                  .map(([category, stats]) => (
                    <div key={category} className="flex justify-between items-center p-2 rounded bg-kbc-purple bg-opacity-30">
                      <span className="text-white text-sm">{category}</span>
                      <div className="flex items-center gap-4">
                        <span className={`font-bold ${stats.accuracy >= 70 ? 'text-green-400' : stats.accuracy >= 50 ? 'text-yellow-400' : 'text-red-400'}`}>
                          {stats.accuracy}%
                        </span>
                        <span className="text-gray-400 text-sm">({stats.total})</span>
                      </div>
                    </div>
                  ))}
              </div>
            ) : (
              <p className="text-gray-400">No category data yet</p>
            )}
          </div>
        </div>

        {/* ML Export Section */}
        <div className="mt-8 bg-gradient-to-r from-purple-900/50 to-blue-900/50 rounded-xl p-6 border-2 border-purple-400">
          <h2 className="text-2xl font-bold text-white mb-4">🤖 ML Training Data Export</h2>
          <p className="text-gray-300 mb-4">
            Export game session data for training ML models (difficulty prediction, player skill prediction, etc.)
          </p>
          <div className="flex gap-4 flex-wrap">
            <button
              onClick={handleExportML}
              className="bg-purple-600 hover:bg-purple-700 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2"
            >
              <FaDownload /> Export Training Data (JSON)
            </button>
            <button
              onClick={handleClearData}
              className="bg-red-600 hover:bg-red-700 text-white px-6 py-3 rounded-lg font-bold flex items-center gap-2"
            >
              <FaTrash /> Clear Analytics Data
            </button>
          </div>
          
          {showMLData && (
            <div className="mt-4 bg-black bg-opacity-50 rounded-lg p-4 max-h-64 overflow-y-auto">
              <p className="text-green-400 mb-2">✅ Exported {mlData.length} training samples</p>
              <p className="text-gray-400 text-sm">
                Features: question_index, difficulty, category, player_rating, time_taken, used_lifeline, previous_correct, running_accuracy
              </p>
              <p className="text-gray-400 text-sm">Target: correct (0/1)</p>
            </div>
          )}
        </div>

        {/* Question Difficulty Analysis */}
        {questionAnalysis.length > 0 && (
          <div className="mt-8 bg-kbc-blue bg-opacity-50 rounded-xl p-6 border-2 border-kbc-gold">
            <h2 className="text-2xl font-bold text-kbc-gold mb-4">Question Difficulty Analysis</h2>
            <p className="text-gray-300 mb-4">Questions that may need difficulty adjustment based on actual performance</p>
            <div className="overflow-x-auto">
              <table className="w-full text-white">
                <thead>
                  <tr className="border-b border-gray-600">
                    <th className="p-2 text-left">Question ID</th>
                    <th className="p-2 text-left">Category</th>
                    <th className="p-2 text-left">Current Diff</th>
                    <th className="p-2 text-left">Success Rate</th>
                    <th className="p-2 text-left">Suggested Diff</th>
                    <th className="p-2 text-left">Avg Time</th>
                  </tr>
                </thead>
                <tbody>
                  {questionAnalysis.filter(q => q.needsAdjustment).slice(0, 10).map(q => (
                    <tr key={q.id} className="border-b border-gray-700 hover:bg-white/5">
                      <td className="p-2">#{q.id}</td>
                      <td className="p-2">{q.category}</td>
                      <td className="p-2">{['Easy', 'Medium', 'Hard'][q.difficulty - 1]}</td>
                      <td className={`p-2 ${q.actualSuccessRate > 70 ? 'text-green-400' : q.actualSuccessRate < 40 ? 'text-red-400' : 'text-yellow-400'}`}>
                        {q.actualSuccessRate}%
                      </td>
                      <td className="p-2 text-orange-400">{['Easy', 'Medium', 'Hard'][q.suggestedDifficulty - 1]}</td>
                      <td className="p-2">{Math.round(q.avgTime)}s</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default AnalyticsDashboard;
