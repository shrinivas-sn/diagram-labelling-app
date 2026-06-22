import { useState } from 'react'
import { useNavigate, Link } from 'react-router-dom'
import { Play, AlertCircle, ArrowLeft, Search } from 'lucide-react'
import { db } from '../db'
import Navbar from '../components/Navbar'

export default function StudentJoin() {
  const [code, setCode] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const handleJoin = async (e) => {
    e.preventDefault()
    setError('')

    const cleanCode = code.trim().toUpperCase()
    if (!cleanCode) {
      setError('Please enter a 6-character code.')
      return
    }

    try {
      setLoading(true)
      const activity = await db.fetchActivityByCode(cleanCode)
      if (activity) {
        navigate(`/student/${cleanCode}`)
      } else {
        setError('Activity code not found. Check if the code is correct.')
      }
    } catch (err) {
      setError('An error occurred. Please try again.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  // Predefined keyboard helper buttons for easy smartboard typing
  const keyboardHelpers = ['BIO', 'CHE', 'PHY', 'GEOG', 'SCI']

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 p-8 rounded-3xl max-w-md w-full shadow-lg relative overflow-hidden">
          {/* Header banner */}
          <div className="text-center mb-8">
            <div className="bg-emerald-50 text-emerald-600 p-4 rounded-full inline-block mb-3 animate-bounce">
              <Play className="w-6 h-6 fill-current" />
            </div>
            <h2 className="text-3xl font-black text-slate-800 tracking-tight">Join Lesson</h2>
            <p className="text-slate-500 font-semibold text-sm mt-1">
              Enter the 6-character activity code from your teacher
            </p>
          </div>

          {/* Error Banner */}
          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-2xl mb-6 flex items-start gap-2.5 text-sm font-semibold animate-shake">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleJoin} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <input
                type="text"
                maxLength="8"
                value={code}
                onChange={(e) => setCode(e.target.value.toUpperCase())}
                placeholder="e.g. BIO001"
                required
                className="w-full bg-slate-50 border-2 border-slate-200 focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 rounded-2xl px-4 py-4 text-center text-3xl font-black tracking-widest text-slate-800 uppercase focus:outline-none transition-all placeholder:text-slate-300"
              />
            </div>

            {/* Smartboard Fast Typing helper badges */}
            <div>
              <span className="block text-slate-400 text-xs font-bold uppercase tracking-wider mb-2 text-center">
                Quick Prefixes (Smartboard Touch)
              </span>
              <div className="flex flex-wrap justify-center gap-2">
                {keyboardHelpers.map((prefix) => (
                  <button
                    key={prefix}
                    type="button"
                    onClick={() => {
                      // Append if code is empty, or replace first characters
                      if (code.length === 0 || !isNaN(code[0])) {
                        setCode(prefix)
                      } else {
                        setCode(prefix)
                      }
                    }}
                    className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-extrabold px-3 py-1.5 rounded-xl text-xs uppercase transition-colors cursor-pointer"
                  >
                    {prefix}
                  </button>
                ))}
              </div>
            </div>

            <button
              type="submit"
              disabled={loading}
              className="w-full bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-extrabold py-4 px-6 rounded-2xl transition-all shadow-lg shadow-emerald-500/20 text-lg flex items-center justify-center gap-2 cursor-pointer"
            >
              {loading ? (
                <span>Joining...</span>
              ) : (
                <>
                  <Search className="w-5 h-5 stroke-[2.5]" />
                  Join Lesson &rarr;
                </>
              )}
            </button>
          </form>

          <Link
            to="/"
            className="mt-6 flex items-center justify-center gap-1 text-slate-400 hover:text-slate-600 text-sm font-semibold transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            Back to Home
          </Link>
        </div>
      </main>
    </div>
  )
}
