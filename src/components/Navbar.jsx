import { Link, useLocation } from 'react-router-dom'
import { BookOpen, Database } from 'lucide-react'
import { db } from '../db'

export default function Navbar() {
  const location = useLocation()
  const isTeacher = location.pathname.startsWith('/teacher')
  const isStudent = location.pathname.startsWith('/student')

  return (
    <header className="bg-white border-b border-slate-200 px-6 py-4 shadow-sm flex items-center justify-between sticky top-0 z-50 transition-all duration-300">
      <div className="flex items-center gap-3">
        <Link to="/" className="flex items-center gap-2 group">
          <div className="bg-blue-600 text-white p-2 rounded-xl group-hover:scale-105 transition-transform duration-200">
            <BookOpen className="w-6 h-6" />
          </div>
          <span className="text-xl font-bold tracking-tight bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
            SmartLabel Science
          </span>
        </Link>
        
        {/* Role Badge */}
        {isTeacher && (
          <span className="bg-indigo-50 text-indigo-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-indigo-200 uppercase tracking-wide">
            Teacher Panel
          </span>
        )}
        {isStudent && (
          <span className="bg-green-50 text-green-700 text-xs font-semibold px-2.5 py-1 rounded-full border border-green-200 uppercase tracking-wide">
            Student Board
          </span>
        )}
      </div>

      <div className="flex items-center gap-4">
        {/* Supabase / LocalStorage Connection Status */}
        {db.isDemoMode ? (
          <div 
            title="Supabase is offline or unconfigured. Saving all changes to local storage."
            className="flex items-center gap-2 bg-amber-50 border border-amber-200 px-3 py-1.5 rounded-xl text-amber-800 text-xs font-medium cursor-help"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-amber-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-amber-500"></span>
            </span>
            <Database className="w-3.5 h-3.5 opacity-80" />
            <span>Demo Mode (Offline)</span>
          </div>
        ) : (
          <div 
            title="Connected to Supabase Database."
            className="flex items-center gap-2 bg-emerald-50 border border-emerald-200 px-3 py-1.5 rounded-xl text-emerald-800 text-xs font-medium cursor-help"
          >
            <span className="relative flex h-2 w-2">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
            </span>
            <Database className="w-3.5 h-3.5 opacity-80" />
            <span>Cloud Connected</span>
          </div>
        )}

        {isTeacher && location.pathname !== '/teacher/dashboard' && (
          <Link 
            to="/teacher/dashboard" 
            className="text-slate-600 hover:text-blue-600 text-sm font-medium px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
          >
            Dashboard
          </Link>
        )}

        <Link 
          to="/" 
          className="text-slate-500 hover:text-slate-900 text-sm font-medium px-3 py-2 rounded-lg hover:bg-slate-50 transition-colors"
        >
          Change Role
        </Link>
      </div>
    </header>
  )
}
