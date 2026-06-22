import { Link } from 'react-router-dom'
import { Settings, Play, Compass } from 'lucide-react'
import Navbar from '../components/Navbar'

export default function Home() {
  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow flex flex-col items-center justify-center px-6 py-12 relative overflow-hidden">
        {/* Glow decoration */}
        <div className="absolute top-1/4 left-1/4 w-96 h-96 bg-blue-100 rounded-full blur-3xl opacity-60 -translate-x-1/2 -translate-y-1/2 pointer-events-none"></div>
        <div className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-emerald-100 rounded-full blur-3xl opacity-60 translate-x-1/2 translate-y-1/2 pointer-events-none"></div>

        <div className="max-w-4xl w-full text-center relative z-10">
          <div className="inline-flex items-center gap-2 bg-blue-50 border border-blue-200 px-4 py-2 rounded-full text-blue-700 text-sm font-bold mb-6 animate-pulse">
            <Compass className="w-4 h-4" />
            <span>Interactive Classroom Learning</span>
          </div>

          <h1 className="text-5xl md:text-6xl font-black text-slate-800 tracking-tight leading-none mb-4">
            Science Diagram{' '}
            <span className="bg-gradient-to-r from-blue-600 to-indigo-600 bg-clip-text text-transparent">
              Labeller
            </span>
          </h1>
          
          <p className="text-slate-500 text-lg md:text-xl font-medium max-w-2xl mx-auto mb-12">
            Create custom diagram labeling challenges or join an existing activity to test your scientific knowledge on the smartboard!
          </p>

          <div className="grid md:grid-cols-2 gap-8 max-w-3xl mx-auto">
            {/* Teacher Card */}
            <Link
              to="/teacher/login"
              className="group bg-white border-2 border-slate-200 hover:border-blue-500 rounded-3xl p-8 text-left shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden flex flex-col justify-between"
            >
              {/* Card gradient effect */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-blue-500/5 rounded-full blur-2xl group-hover:bg-blue-500/10 transition-colors"></div>

              <div>
                <div className="bg-blue-50 text-blue-600 p-4 rounded-2xl inline-block mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Settings className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Teacher Dashboard</h2>
                <p className="text-slate-500 font-medium text-sm leading-relaxed mb-6">
                  Log in to create new activities, upload science diagrams, annotate key parts, and manage active lessons.
                </p>
              </div>
              <span className="text-blue-600 font-extrabold text-sm inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                Enter Teacher Panel &rarr;
              </span>
            </Link>

            {/* Student Card */}
            <Link
              to="/student/join"
              className="group bg-white border-2 border-slate-200 hover:border-emerald-500 rounded-3xl p-8 text-left shadow-sm hover:shadow-xl hover:-translate-y-1 transition-all duration-300 relative overflow-hidden flex flex-col justify-between"
            >
              {/* Card gradient effect */}
              <div className="absolute top-0 right-0 w-24 h-24 bg-emerald-500/5 rounded-full blur-2xl group-hover:bg-emerald-500/10 transition-colors"></div>

              <div>
                <div className="bg-emerald-50 text-emerald-600 p-4 rounded-2xl inline-block mb-6 group-hover:scale-110 transition-transform duration-300">
                  <Play className="w-8 h-8" />
                </div>
                <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Student Arena</h2>
                <p className="text-slate-500 font-medium text-sm leading-relaxed mb-6">
                  Walk up to the smartboard, enter an activity code, and solve labeling quizzes by matching names to diagram parts.
                </p>
              </div>
              <span className="text-emerald-600 font-extrabold text-sm inline-flex items-center gap-1 group-hover:gap-2 transition-all">
                Start Playing &rarr;
              </span>
            </Link>
          </div>
        </div>
      </main>

      <footer className="py-6 text-center text-slate-400 text-xs border-t border-slate-100">
        &copy; {new Date().getFullYear()} SmartLabel Science. Designed for Rural Classrooms.
      </footer>
    </div>
  )
}
