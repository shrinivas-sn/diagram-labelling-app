import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import confetti from 'canvas-confetti'
import { Award, RefreshCw, Home, Star } from 'lucide-react'

export default function ScoreScreen({ totalLabels, mistakes, onReset }) {
  const isPerfect = mistakes === 0

  useEffect(() => {
    // Run confetti animation
    const duration = 2 * 1000
    const end = Date.now() + duration

    const frame = () => {
      confetti({
        particleCount: isPerfect ? 5 : 2,
        angle: 60,
        spread: 55,
        origin: { x: 0 },
        colors: ['#3b82f6', '#10b981', '#f59e0b', '#ec4899']
      })
      confetti({
        particleCount: isPerfect ? 5 : 2,
        angle: 120,
        spread: 55,
        origin: { x: 1 },
        colors: ['#3b82f6', '#10b981', '#f59e0b', '#ec4899']
      })

      if (Date.now() < end) {
        requestAnimationFrame(frame)
      }
    }

    frame()
  }, [isPerfect])

  // Star rating calculation
  let stars = 1
  if (mistakes === 0) stars = 3
  else if (mistakes <= 3) stars = 2

  return (
    <div className="fixed inset-0 bg-slate-900/60 backdrop-blur-sm flex items-center justify-center z-50 p-4 animate-fade-in">
      <div className="bg-white rounded-3xl p-8 max-w-md w-full shadow-2xl text-center border-4 border-emerald-400 relative overflow-hidden">
        {/* Decorative background gradients */}
        <div className="absolute -top-24 -left-24 w-48 h-48 bg-emerald-100 rounded-full blur-3xl opacity-50"></div>
        <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-blue-100 rounded-full blur-3xl opacity-50"></div>

        <div className="relative z-10">
          <div className="inline-flex bg-emerald-100 text-emerald-600 p-4 rounded-full mb-4 animate-bounce">
            <Award className="w-12 h-12" />
          </div>

          <h2 className="text-3xl font-extrabold text-slate-800 mb-2">
            {isPerfect ? 'Perfect Score!' : 'Great Job!'}
          </h2>
          <p className="text-slate-500 mb-6 font-medium">
            You completed the science labeling activity successfully!
          </p>

          {/* Star Rating display */}
          <div className="flex justify-center gap-2 mb-6">
            {[1, 2, 3].map((starNum) => (
              <Star
                key={starNum}
                className={`w-8 h-8 ${
                  starNum <= stars 
                    ? 'fill-amber-400 text-amber-400 drop-shadow animate-pulse' 
                    : 'text-slate-200'
                }`}
              />
            ))}
          </div>

          {/* Score Stats */}
          <div className="bg-slate-50 rounded-2xl p-4 flex justify-around mb-8 border border-slate-100">
            <div>
              <span className="block text-xs font-semibold text-slate-400 uppercase">Correct Parts</span>
              <span className="text-2xl font-black text-slate-800">{totalLabels}</span>
            </div>
            <div className="w-px bg-slate-200 h-10 align-middle my-auto"></div>
            <div>
              <span className="block text-xs font-semibold text-slate-400 uppercase">Mistakes</span>
              <span className={`text-2xl font-black ${isPerfect ? 'text-emerald-600' : 'text-amber-500'}`}>
                {mistakes}
              </span>
            </div>
          </div>

          {/* Action buttons */}
          <div className="flex flex-col gap-3">
            <button
              onClick={onReset}
              className="w-full bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-extrabold py-4 px-6 rounded-2xl transition-all shadow-lg shadow-blue-500/20 flex items-center justify-center gap-2 text-lg cursor-pointer"
            >
              <RefreshCw className="w-5 h-5 animate-spin-hover" />
              Try Again
            </button>
            
            <Link
              to="/"
              className="w-full bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-700 font-extrabold py-3 px-6 rounded-2xl transition-all flex items-center justify-center gap-2 text-base"
            >
              <Home className="w-4 h-4" />
              Back to Home
            </Link>
          </div>
        </div>
      </div>
    </div>
  )
}
