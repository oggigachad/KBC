"use client"

import { useMemo } from "react"

interface AudiencePollProps {
  options: string[]
  onClose: () => void
}

export function AudiencePoll({ options, onClose }: AudiencePollProps) {
  const pollData = useMemo(() => {
    const data = options.map(() => Math.random() * 100)
    const total = data.reduce((a, b) => a + b, 0)
    return data.map((val) => Math.round((val / total) * 100))
  }, [options])

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-blue-800 to-purple-800 rounded-xl p-8 max-w-md w-full border-2 border-yellow-400">
        <h3 className="text-2xl font-bold text-yellow-300 mb-6">Audience Poll</h3>

        <div className="space-y-4 mb-6">
          {options.map((option, index) => (
            <div key={index}>
              <div className="flex justify-between mb-2">
                <span className="text-white font-semibold">
                  {String.fromCharCode(65 + index)}. {option}
                </span>
                <span className="text-yellow-300 font-bold">{pollData[index]}%</span>
              </div>
              <div className="w-full bg-blue-900 rounded-full h-3 overflow-hidden">
                <div
                  className="bg-gradient-to-r from-yellow-400 to-yellow-300 h-full transition-all duration-500"
                  style={{ width: `${pollData[index]}%` }}
                ></div>
              </div>
            </div>
          ))}
        </div>

        <button
          onClick={onClose}
          className="w-full bg-yellow-400 text-blue-900 font-bold py-2 rounded-lg hover:bg-yellow-300 transition-all"
        >
          Close
        </button>
      </div>
    </div>
  )
}
