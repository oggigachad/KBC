"use client"

import { useState, useEffect } from "react"
import Link from "next/link"
import { 
  getAnalyticsOverview, 
  exportMLTrainingData, 
  exportMLTrainingDataAsCSV,
  getSessionStats,
  analyzeQuestionDifficulty,
  type AnalyticsOverview 
} from "@/lib/analytics"
import { 
  BarChart3, 
  Users, 
  Trophy, 
  Target, 
  Download, 
  Clock, 
  TrendingUp,
  Home,
  FileJson,
  FileSpreadsheet,
  AlertCircle
} from "lucide-react"

export default function AnalyticsPage() {
  const [analytics, setAnalytics] = useState<AnalyticsOverview | null>(null)
  const [sessionStats, setSessionStats] = useState<any>(null)
  const [difficultyAnalysis, setDifficultyAnalysis] = useState<any[]>([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setAnalytics(getAnalyticsOverview())
    setSessionStats(getSessionStats(7))
    setDifficultyAnalysis(analyzeQuestionDifficulty())
    setLoading(false)
  }, [])

  const handleExportJSON = () => {
    const data = exportMLTrainingData()
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kbc_ml_training_data_${new Date().toISOString().split('T')[0]}.json`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  const handleExportCSV = () => {
    const csv = exportMLTrainingDataAsCSV()
    const blob = new Blob([csv], { type: 'text/csv' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `kbc_ml_training_data_${new Date().toISOString().split('T')[0]}.csv`
    document.body.appendChild(a)
    a.click()
    document.body.removeChild(a)
    URL.revokeObjectURL(url)
  }

  if (loading || !analytics) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-blue-800 flex items-center justify-center">
        <div className="text-white text-xl">Loading analytics...</div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-900 via-purple-900 to-blue-800 p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-yellow-400 flex items-center gap-3">
              <BarChart3 className="w-8 h-8" />
              Analytics Dashboard
            </h1>
            <p className="text-blue-200 mt-1">ML Training Data & Player Insights</p>
          </div>
          <Link href="/">
            <button className="flex items-center gap-2 px-4 py-2 bg-white/10 text-white rounded-lg hover:bg-white/20 transition-all">
              <Home className="w-4 h-4" />
              Home
            </button>
          </Link>
        </div>

        {/* Overview Stats */}
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            <div className="flex items-center gap-2 text-blue-200 mb-2">
              <Users className="w-5 h-5" />
              <span className="text-sm">Total Players</span>
            </div>
            <div className="text-3xl font-bold text-white">{analytics.totalPlayers}</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            <div className="flex items-center gap-2 text-blue-200 mb-2">
              <Trophy className="w-5 h-5" />
              <span className="text-sm">Total Games</span>
            </div>
            <div className="text-3xl font-bold text-white">{analytics.totalGames}</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            <div className="flex items-center gap-2 text-blue-200 mb-2">
              <Target className="w-5 h-5" />
              <span className="text-sm">Questions Answered</span>
            </div>
            <div className="text-3xl font-bold text-white">{analytics.totalQuestions}</div>
          </div>
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4 border border-white/20">
            <div className="flex items-center gap-2 text-blue-200 mb-2">
              <TrendingUp className="w-5 h-5" />
              <span className="text-sm">Avg Accuracy</span>
            </div>
            <div className="text-3xl font-bold text-white">{Math.round(analytics.avgAccuracy * 100)}%</div>
          </div>
        </div>

        <div className="grid md:grid-cols-2 gap-6 mb-8">
          {/* Difficulty Breakdown */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-yellow-400 mb-4">Difficulty Breakdown</h2>
            <div className="space-y-4">
              {(['easy', 'medium', 'hard'] as const).map(diff => {
                const stats = analytics.difficultyBreakdown[diff]
                return (
                  <div key={diff}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className={`capitalize ${
                        diff === 'easy' ? 'text-green-400' : diff === 'medium' ? 'text-yellow-400' : 'text-red-400'
                      }`}>{diff}</span>
                      <span className="text-white">{stats.correct}/{stats.total} ({Math.round(stats.accuracy * 100)}%)</span>
                    </div>
                    <div className="bg-white/10 rounded-full h-3">
                      <div 
                        className={`h-3 rounded-full ${
                          diff === 'easy' ? 'bg-green-400' : diff === 'medium' ? 'bg-yellow-400' : 'bg-red-400'
                        }`}
                        style={{ width: `${stats.accuracy * 100}%` }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          </div>

          {/* Lifeline Usage */}
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20">
            <h2 className="text-xl font-semibold text-yellow-400 mb-4">Lifeline Usage</h2>
            <div className="space-y-4">
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-blue-200">50:50</span>
                <span className="text-white font-bold text-xl">{analytics.lifelineUsage.fiftyFifty}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-blue-200">Audience Poll</span>
                <span className="text-white font-bold text-xl">{analytics.lifelineUsage.audiencePoll}</span>
              </div>
              <div className="flex justify-between items-center p-3 bg-white/5 rounded-lg">
                <span className="text-blue-200">Ask Expert</span>
                <span className="text-white font-bold text-xl">{analytics.lifelineUsage.askExpert}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Top Players */}
        {analytics.topPlayers.length > 0 && (
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 mb-8">
            <h2 className="text-xl font-semibold text-yellow-400 mb-4">Top Players by ELO</h2>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="text-blue-200 text-sm border-b border-white/10">
                    <th className="text-left py-2 px-3">#</th>
                    <th className="text-left py-2 px-3">Player</th>
                    <th className="text-right py-2 px-3">Rating</th>
                    <th className="text-right py-2 px-3">Games</th>
                  </tr>
                </thead>
                <tbody>
                  {analytics.topPlayers.map((player, idx) => (
                    <tr key={player.name} className="border-b border-white/5 hover:bg-white/5">
                      <td className="py-2 px-3 text-yellow-400 font-bold">{idx + 1}</td>
                      <td className="py-2 px-3 text-white">{player.name}</td>
                      <td className="py-2 px-3 text-right text-cyan-400 font-semibold">{player.rating}</td>
                      <td className="py-2 px-3 text-right text-blue-200">{player.games}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Category Performance */}
        {Object.keys(analytics.categoryBreakdown).length > 0 && (
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 mb-8">
            <h2 className="text-xl font-semibold text-yellow-400 mb-4">Category Performance</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {Object.entries(analytics.categoryBreakdown)
                .sort((a, b) => b[1].accuracy - a[1].accuracy)
                .map(([category, stats]) => (
                  <div key={category} className="bg-white/5 rounded-lg p-3">
                    <div className="text-blue-200 text-xs mb-1 truncate">{category}</div>
                    <div className="text-xl font-bold text-white">{Math.round(stats.accuracy * 100)}%</div>
                    <div className="text-xs text-blue-300">{stats.correct}/{stats.total}</div>
                  </div>
                ))}
            </div>
          </div>
        )}

        {/* Question Difficulty Analysis */}
        {difficultyAnalysis.length > 0 && (
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 mb-8">
            <h2 className="text-xl font-semibold text-yellow-400 mb-2 flex items-center gap-2">
              <AlertCircle className="w-5 h-5" />
              Difficulty Calibration Issues
            </h2>
            <p className="text-blue-200 text-sm mb-4">
              Questions where actual difficulty differs from expected (based on player accuracy)
            </p>
            <div className="overflow-x-auto">
              <table className="w-full text-sm">
                <thead>
                  <tr className="text-blue-200 border-b border-white/10">
                    <th className="text-left py-2 px-3">Question ID</th>
                    <th className="text-center py-2 px-3">Expected</th>
                    <th className="text-center py-2 px-3">Actual</th>
                    <th className="text-right py-2 px-3">Accuracy</th>
                    <th className="text-right py-2 px-3">Attempts</th>
                  </tr>
                </thead>
                <tbody>
                  {difficultyAnalysis.slice(0, 10).map(q => (
                    <tr key={q.questionId} className="border-b border-white/5">
                      <td className="py-2 px-3 text-white">#{q.questionId}</td>
                      <td className="py-2 px-3 text-center">
                        <span className={`px-2 py-1 rounded text-xs ${
                          q.expectedDifficulty === 1 ? 'bg-green-400/20 text-green-400' :
                          q.expectedDifficulty === 2 ? 'bg-yellow-400/20 text-yellow-400' :
                          'bg-red-400/20 text-red-400'
                        }`}>
                          {q.expectedDifficulty === 1 ? 'Easy' : q.expectedDifficulty === 2 ? 'Medium' : 'Hard'}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-center">
                        <span className={`px-2 py-1 rounded text-xs ${
                          q.actualDifficulty === 1 ? 'bg-green-400/20 text-green-400' :
                          q.actualDifficulty === 2 ? 'bg-yellow-400/20 text-yellow-400' :
                          'bg-red-400/20 text-red-400'
                        }`}>
                          {q.actualDifficulty === 1 ? 'Easy' : q.actualDifficulty === 2 ? 'Medium' : 'Hard'}
                        </span>
                      </td>
                      <td className="py-2 px-3 text-right text-white">{Math.round(q.accuracy * 100)}%</td>
                      <td className="py-2 px-3 text-right text-blue-200">{q.attempts}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        )}

        {/* Session Stats */}
        {sessionStats && (
          <div className="bg-white/10 backdrop-blur-sm rounded-xl p-6 border border-white/20 mb-8">
            <h2 className="text-xl font-semibold text-yellow-400 mb-4 flex items-center gap-2">
              <Clock className="w-5 h-5" />
              Last 7 Days Activity
            </h2>
            <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
              <div className="bg-white/5 rounded-lg p-3">
                <div className="text-blue-200 text-xs mb-1">Sessions</div>
                <div className="text-2xl font-bold text-white">{sessionStats.totalSessions}</div>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <div className="text-blue-200 text-xs mb-1">Avg Duration</div>
                <div className="text-2xl font-bold text-white">{sessionStats.avgDuration}s</div>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <div className="text-blue-200 text-xs mb-1">Avg Score</div>
                <div className="text-2xl font-bold text-white">{sessionStats.avgScore}</div>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <div className="text-blue-200 text-xs mb-1">Avg Accuracy</div>
                <div className="text-2xl font-bold text-white">{sessionStats.avgAccuracy}%</div>
              </div>
              <div className="bg-white/5 rounded-lg p-3">
                <div className="text-blue-200 text-xs mb-1">Peak Hour</div>
                <div className="text-2xl font-bold text-white">{sessionStats.peakHour}:00</div>
              </div>
            </div>
          </div>
        )}

        {/* ML Data Export */}
        <div className="bg-gradient-to-r from-cyan-900/50 to-purple-900/50 backdrop-blur-sm rounded-xl p-6 border border-cyan-400/30">
          <h2 className="text-xl font-semibold text-cyan-400 mb-2 flex items-center gap-2">
            <Download className="w-5 h-5" />
            Export ML Training Data
          </h2>
          <p className="text-blue-200 text-sm mb-4">
            Download player interaction data for training ML models (difficulty prediction, player skill estimation, etc.)
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleExportJSON}
              className="flex items-center gap-2 px-4 py-2 bg-cyan-500 text-white font-semibold rounded-lg hover:bg-cyan-400 transition-all"
            >
              <FileJson className="w-4 h-4" />
              Export JSON
            </button>
            <button
              onClick={handleExportCSV}
              className="flex items-center gap-2 px-4 py-2 bg-green-500 text-white font-semibold rounded-lg hover:bg-green-400 transition-all"
            >
              <FileSpreadsheet className="w-4 h-4" />
              Export CSV
            </button>
          </div>
          <div className="mt-4 text-xs text-blue-300">
            <strong>Features included:</strong> question_index, difficulty, category, player_rating, skill_level, time_taken, used_lifeline, previous_correct, running_accuracy, streak → target: correct (0/1)
          </div>
        </div>
      </div>
    </div>
  )
}
