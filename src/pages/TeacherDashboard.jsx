import { useState, useEffect } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { Plus, LogOut, Loader2, FolderOpen } from 'lucide-react'
import { db } from '../db'
import Navbar from '../components/Navbar'
import ActivityCard from '../components/ActivityCard'

export default function TeacherDashboard() {
  const [activities, setActivities] = useState([])
  const [loading, setLoading] = useState(true)
  const navigate = useNavigate()

  useEffect(() => {
    // Auth Guard check
    if (localStorage.getItem('teacher_logged_in') !== 'true') {
      navigate('/teacher/login')
      return
    }

    const loadActivities = async () => {
      try {
        setLoading(true)
        const data = await db.fetchAllActivities()
        setActivities(data)
      } catch (err) {
        console.error('Failed to load activities:', err)
      } finally {
        setLoading(false)
      }
    }

    loadActivities()
  }, [navigate])

  const handleDelete = async (id) => {
    try {
      await db.deleteActivity(id)
      setActivities(prev => prev.filter(act => act.id !== id))
    } catch (err) {
      alert('Failed to delete activity.')
      console.error('Delete error:', err)
    }
  }

  const handleLogout = () => {
    localStorage.removeItem('teacher_logged_in')
    navigate('/')
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow p-6 md:p-8 max-w-7xl mx-auto w-full">
        {/* Dashboard Header Banner */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8 bg-white border border-slate-200 p-6 rounded-3xl shadow-sm">
          <div>
            <h1 className="text-3xl font-black text-slate-800 tracking-tight leading-none mb-1">
              Teacher Dashboard
            </h1>
            <p className="text-slate-500 font-semibold text-sm">
              Manage your classroom diagram activities ({activities.length} total)
            </p>
          </div>
          <div className="flex items-center gap-3 flex-wrap">
            <Link
              to="/teacher/create"
              className="bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-extrabold px-5 py-3 rounded-2xl transition-all shadow-md shadow-indigo-500/10 flex items-center gap-2 text-sm cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              New Activity
            </Link>
            <button
              onClick={handleLogout}
              className="bg-slate-100 hover:bg-slate-200 text-slate-600 font-extrabold px-5 py-3 rounded-2xl transition-all flex items-center gap-2 text-sm cursor-pointer"
            >
              <LogOut className="w-4 h-4" />
              Log Out
            </button>
          </div>
        </div>

        {/* Dashboard Content */}
        {loading ? (
          <div className="flex flex-col items-center justify-center py-20 gap-3">
            <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
            <span className="text-sm font-semibold text-slate-500">Loading activities...</span>
          </div>
        ) : activities.length === 0 ? (
          <div className="bg-white border-2 border-dashed border-slate-200 rounded-3xl p-16 text-center max-w-xl mx-auto my-12">
            <div className="bg-indigo-50 text-indigo-600 p-4 rounded-full inline-block mb-4">
              <FolderOpen className="w-8 h-8" />
            </div>
            <h2 className="text-2xl font-extrabold text-slate-800 mb-2">No activities yet</h2>
            <p className="text-slate-500 font-medium text-sm mb-8 leading-relaxed">
              Create interactive labeling diagrams for students by uploading biology, chemistry, physics, or geography diagrams.
            </p>
            <Link
              to="/teacher/create"
              className="bg-indigo-600 hover:bg-indigo-700 active:scale-95 text-white font-extrabold px-6 py-4.5 rounded-2xl transition-all shadow-lg shadow-indigo-500/25 inline-flex items-center gap-2 text-base cursor-pointer"
            >
              <Plus className="w-5 h-5" />
              Create First Activity
            </Link>
          </div>
        ) : (
          <div className="grid sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {activities.map((act) => (
              <ActivityCard 
                key={act.id} 
                activity={act} 
                onDelete={handleDelete} 
              />
            ))}
          </div>
        )}
      </main>
    </div>
  )
}
