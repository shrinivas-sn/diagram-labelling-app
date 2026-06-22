import { useState } from 'react'
import { Link } from 'react-router-dom'
import { Play, Edit, Trash2, Copy, Check } from 'lucide-react'

export default function ActivityCard({ activity, onDelete }) {
  const [copied, setCopied] = useState(false)
  const [showConfirmDelete, setShowConfirmDelete] = useState(false)

  // Direct Student Link
  const studentLink = `${window.location.origin}/student/${activity.activity_code}`

  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(studentLink)
      setCopied(true)
      setTimeout(() => setCopied(false), 2000)
    } catch (err) {
      console.error('Failed to copy link:', err)
    }
  }

  return (
    <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300 flex flex-col h-full group">
      {/* Activity Image Thumbnail */}
      <div className="relative aspect-video bg-slate-100 overflow-hidden border-b border-slate-100">
        <img 
          src={activity.image_url} 
          alt={activity.title} 
          className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500"
          loading="lazy"
        />
        {/* Activity Code Floating Badge */}
        <div className="absolute top-3 right-3 bg-slate-900/80 backdrop-blur-sm text-white px-3 py-1 rounded-xl text-xs font-bold uppercase tracking-wider">
          {activity.activity_code}
        </div>
      </div>

      {/* Activity Details */}
      <div className="p-5 flex-grow flex flex-col justify-between">
        <div>
          <div className="flex items-center gap-2 mb-2">
            <span className="bg-blue-50 text-blue-700 text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider">
              {activity.subject || 'Science'}
            </span>
            <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
              {activity.grade || 'General'}
            </span>
          </div>

          <h3 className="text-lg font-bold text-slate-800 line-clamp-1 mb-1" title={activity.title}>
            {activity.title}
          </h3>
          
          <p className="text-slate-500 text-sm line-clamp-2 mb-4 h-10">
            {activity.description || 'No description provided.'}
          </p>
        </div>

        {/* Copy Shareable Info */}
        <div className="bg-slate-50 rounded-2xl p-2.5 flex items-center justify-between border border-slate-100 mb-4">
          <div className="truncate pr-2">
            <span className="block text-[9px] font-semibold text-slate-400 uppercase tracking-wider">Activity Link</span>
            <span className="text-xs font-medium text-slate-600 truncate block">
              {studentLink}
            </span>
          </div>
          <button
            type="button"
            onClick={copyLink}
            className={`p-2 rounded-xl border flex-shrink-0 transition-all active:scale-90 flex items-center justify-center cursor-pointer ${
              copied 
                ? 'bg-emerald-50 border-emerald-200 text-emerald-600' 
                : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-100'
            }`}
            title="Copy shareable link"
          >
            {copied ? <Check className="w-4 h-4" /> : <Copy className="w-4 h-4" />}
          </button>
        </div>

        {/* Action Controls */}
        <div className="flex items-center justify-between gap-2 mt-auto border-t border-slate-100 pt-4">
          {showConfirmDelete ? (
            <div className="flex items-center gap-1.5 w-full">
              <button
                onClick={() => onDelete(activity.id)}
                className="flex-grow bg-rose-600 hover:bg-rose-700 text-white text-xs font-extrabold py-2 px-3 rounded-xl transition-all cursor-pointer"
              >
                Delete?
              </button>
              <button
                onClick={() => setShowConfirmDelete(false)}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold py-2 px-3 rounded-xl transition-all cursor-pointer"
              >
                Cancel
              </button>
            </div>
          ) : (
            <>
              {/* Play student version */}
              <Link
                to={`/student/${activity.activity_code}`}
                className="flex-grow bg-blue-600 hover:bg-blue-700 active:scale-95 text-white font-bold py-2.5 px-3 rounded-xl transition-all flex items-center justify-center gap-1.5 text-xs shadow-md shadow-blue-500/10"
              >
                <Play className="w-3.5 h-3.5 fill-current" />
                Play App
              </Link>
              
              {/* Edit Activity */}
              <Link
                to={`/teacher/edit/${activity.id}`}
                className="bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold p-2.5 rounded-xl transition-all flex items-center justify-center"
                title="Edit Activity"
              >
                <Edit className="w-4 h-4" />
              </Link>

              {/* Trash Trigger */}
              <button
                onClick={() => setShowConfirmDelete(true)}
                className="bg-slate-50 hover:bg-rose-50 text-slate-400 hover:text-rose-600 p-2.5 rounded-xl transition-all border border-transparent hover:border-rose-100"
                title="Delete Activity"
              >
                <Trash2 className="w-4 h-4" />
              </button>
            </>
          )}
        </div>
      </div>
    </div>
  )
}
