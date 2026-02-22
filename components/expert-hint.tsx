"use client"

interface ExpertHintProps {
  hint: string
  onClose: () => void
}

export function ExpertHint({ hint, onClose }: ExpertHintProps) {
  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-gradient-to-br from-blue-800 to-purple-800 rounded-xl p-8 max-w-md w-full border-2 border-yellow-400 animate-in fade-in zoom-in duration-300">
        <h3 className="text-2xl font-bold text-yellow-300 mb-4">Expert's Hint</h3>

        <p className="text-white text-lg mb-6 leading-relaxed">{hint}</p>

        <button
          onClick={onClose}
          className="w-full bg-yellow-400 text-blue-900 font-bold py-2 rounded-lg hover:bg-yellow-300 transition-all"
        >
          Got It!
        </button>
      </div>
    </div>
  )
}
