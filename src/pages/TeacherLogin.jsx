import { useState, useEffect } from 'react'
import { useNavigate } from 'react-router-dom'
import { Lock, Eye, EyeOff, AlertCircle } from 'lucide-react'
import Navbar from '../components/Navbar'

export default function TeacherLogin() {
  const [password, setPassword] = useState('')
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const navigate = useNavigate()

  const correctPassword = import.meta.env.VITE_TEACHER_PASSWORD || 'ruralclass123'

  useEffect(() => {
    // Redirect if already logged in
    if (localStorage.getItem('teacher_logged_in') === 'true') {
      navigate('/teacher/dashboard')
    }
  }, [navigate])

  const handleSubmit = (e) => {
    e.preventDefault()
    setError('')

    if (password === correctPassword) {
      localStorage.setItem('teacher_logged_in', 'true')
      navigate('/teacher/dashboard')
    } else {
      setError('Incorrect password. Please try again.')
    }
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow flex items-center justify-center p-6">
        <div className="bg-white border border-slate-200 p-8 rounded-3xl max-w-md w-full shadow-lg">
          <div className="text-center mb-8">
            <div className="bg-indigo-50 text-indigo-600 p-3.5 rounded-2xl inline-block mb-3">
              <Lock className="w-6 h-6" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-800">Teacher Login</h2>
            <p className="text-slate-500 text-sm mt-1">
              Enter password to access dashboard & editor
            </p>
          </div>

          {error && (
            <div className="bg-rose-50 border border-rose-200 text-rose-700 p-3.5 rounded-2xl mb-6 flex items-start gap-2.5 text-sm font-semibold">
              <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
              <span>{error}</span>
            </div>
          )}

          <form onSubmit={handleSubmit} className="flex flex-col gap-6">
            <div className="flex flex-col gap-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider pl-1">
                Dashboard Password
              </label>
              <div className="relative">
                <input
                  type={showPassword ? 'text' : 'password'}
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  placeholder="Enter teacher password..."
                  required
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-4 focus:ring-indigo-500/10 rounded-2xl px-4 py-3.5 text-base font-semibold focus:outline-none pr-12 transition-all"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3.5 top-3.5 text-slate-400 hover:text-slate-600 cursor-pointer"
                >
                  {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                </button>
              </div>
            </div>

            <button
              type="submit"
              className="w-full bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-extrabold py-4 px-6 rounded-2xl transition-all shadow-lg shadow-indigo-500/20 text-base cursor-pointer"
            >
              Log In &rarr;
            </button>
          </form>

          {/* Hint for developers */}
          <div className="mt-8 text-center text-[10px] text-slate-400 font-semibold bg-slate-50 p-2.5 rounded-xl border border-dashed border-slate-200">
            💡 Default local password is: <code className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded text-[10px]">ruralclass123</code>
          </div>
        </div>
      </main>
    </div>
  )
}
