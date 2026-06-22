import { useState, useEffect } from 'react'
import { useNavigate, useParams, Link } from 'react-router-dom'
import { ArrowLeft, Save, UploadCloud, Loader2, AlertCircle, Sparkles, CheckCircle, Trash2 } from 'lucide-react'
import { db } from '../db'
import Navbar from '../components/Navbar'
import ImageAnnotationEditor from '../components/ImageAnnotationEditor'

export default function TeacherEditorPage() {
  const { id } = useParams() // if editing, we have an ID
  const isEditMode = !!id
  const navigate = useNavigate()

  // Form State
  const [title, setTitle] = useState('')
  const [subject, setSubject] = useState('Biology')
  const [grade, setGrade] = useState('Class 6')
  const [description, setDescription] = useState('')
  const [imageUrl, setImageUrl] = useState('')
  const [labels, setLabels] = useState([])
  const [activityCode, setActivityCode] = useState('')

  // UI Status
  const [loading, setLoading] = useState(false)
  const [initialLoading, setInitialLoading] = useState(isEditMode)
  const [uploading, setUploading] = useState(false)
  const [error, setError] = useState('')
  const [showSettings, setShowSettings] = useState(true)

  // Auth & Load check
  useEffect(() => {
    if (localStorage.getItem('teacher_logged_in') !== 'true') {
      navigate('/teacher/login')
      return
    }

    const loadExistingActivity = async () => {
      try {
        setInitialLoading(true)
        // We need to fetch the activity by checking all activities
        const all = await db.fetchAllActivities()
        const found = all.find(act => act.id === id)

        if (!found) {
          setError('Activity not found.')
          return
        }

        setTitle(found.title)
        setSubject(found.subject || 'Biology')
        setGrade(found.grade || 'Class 6')
        setDescription(found.description || '')
        setImageUrl(found.image_url)
        setLabels(found.labels || [])
        setActivityCode(found.activity_code)
        // When editing an already created item, collapse settings panel to give space
        setShowSettings(false)
      } catch (err) {
        setError('Failed to load activity details.')
        console.error(err)
      } finally {
        setInitialLoading(false)
      }
    }

    if (isEditMode) {
      loadExistingActivity()
    }
  }, [id, navigate, isEditMode])

  // Handle image file change
  const handleImageFileChange = async (e) => {
    const file = e.target.files?.[0]
    if (!file) return

    // Verify type
    if (!file.type.startsWith('image/')) {
      setError('Please select an image file (PNG, JPG, JPEG, GIF).')
      return
    }

    try {
      setError('')
      setUploading(true)
      const url = await db.uploadImage(file)
      setImageUrl(url)
    } catch (err) {
      setError('Failed to upload image. Please try again.')
      console.error(err)
    } finally {
      setUploading(false)
    }
  }

  const handleSave = async (e) => {
    e.preventDefault()
    setError('')

    // Validations
    if (!title.trim()) {
      setError('Activity Title is required.')
      return
    }
    if (!imageUrl) {
      setError('Please upload a diagram image first.')
      return
    }
    if (labels.length < 3) {
      setError('Please add at least 3 labels to create this activity.')
      return
    }
    if (labels.length > 20) {
      setError('A maximum of 20 labels is permitted.')
      return
    }

    // Verify label names are not empty
    const emptyNames = labels.filter(lbl => !lbl.correct_name.trim())
    if (emptyNames.length > 0) {
      setError(`Label #${emptyNames[0].label_number} is blank. Please enter a name or delete it.`)
      return
    }

    try {
      setLoading(true)
      await db.saveActivity({
        title,
        subject,
        grade,
        description,
        image_url: imageUrl,
        activity_code: activityCode // will be preserved if edit, generated if new
      }, labels, isEditMode ? id : null)

      // Navigate back to dashboard
      navigate('/teacher/dashboard')
    } catch (err) {
      setError('Failed to save activity to the database.')
      console.error(err)
    } finally {
      setLoading(false)
    }
  }

  if (initialLoading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-10 h-10 text-indigo-600 animate-spin" />
          <span className="text-sm font-semibold text-slate-500">Loading details...</span>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow p-4 md:p-6 max-w-7xl mx-auto w-full flex flex-col gap-6">
        {/* Navigation / Header */}
        <div className="flex items-center justify-between border-b border-slate-200 pb-4">
          <div className="flex items-center gap-3">
            <Link
              to="/teacher/dashboard"
              className="p-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl transition-all"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">
                {isEditMode ? `Edit Activity (${activityCode})` : 'New Labelling Setup'}
              </span>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight">
                {isEditMode ? `Modify: ${title}` : 'Create Interactive Activity'}
              </h1>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => setShowSettings(!showSettings)}
              className={`px-4 py-2.5 rounded-xl font-bold text-xs transition-all border cursor-pointer ${
                showSettings 
                  ? 'bg-slate-800 border-slate-800 text-white shadow-sm' 
                  : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
              }`}
            >
              {showSettings ? 'Hide Details' : 'Show Details'}
            </button>
            <button
              type="button"
              onClick={handleSave}
              disabled={loading || labels.length < 3}
              className={`px-5 py-2.5 rounded-xl font-extrabold text-xs shadow-md flex items-center gap-2 cursor-pointer transition-all active:scale-95 ${
                labels.length < 3
                  ? 'bg-slate-300 text-slate-500 cursor-not-allowed shadow-none'
                  : 'bg-indigo-600 hover:bg-indigo-700 text-white shadow-indigo-500/10'
              }`}
            >
              {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
              Save Activity
            </button>
          </div>
        </div>

        {/* Global Error Banner */}
        {error && (
          <div className="bg-rose-50 border border-rose-200 text-rose-700 p-4 rounded-2xl flex items-start gap-3 text-sm font-semibold">
            <AlertCircle className="w-5 h-5 flex-shrink-0 mt-0.5" />
            <div className="flex-grow">
              <span>{error}</span>
            </div>
          </div>
        )}

        <div className="flex flex-col lg:flex-row gap-6 items-start">
          {/* Settings Section Panel */}
          {showSettings && (
            <div className="w-full lg:w-80 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex-shrink-0 flex flex-col gap-5 animate-slide-in">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Sparkles className="w-4 h-4 text-indigo-500" />
                <h2 className="font-extrabold text-slate-800 text-sm uppercase tracking-wide">Activity Settings</h2>
              </div>

              {/* Title */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Title (e.g. Plant Cell)
                </label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter title..."
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 rounded-xl px-3.5 py-2.5 text-sm font-semibold focus:outline-none"
                  required
                />
              </div>

              {/* Subject */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Subject Area
                </label>
                <select
                  value={subject}
                  onChange={(e) => setSubject(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 rounded-xl px-3 py-2.5 text-sm font-semibold focus:outline-none"
                >
                  <option value="Biology">Biology</option>
                  <option value="Chemistry">Chemistry</option>
                  <option value="Physics">Physics</option>
                  <option value="Geography">Geography</option>
                  <option value="Science">General Science</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              {/* Grade */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Grade / Class
                </label>
                <select
                  value={grade}
                  onChange={(e) => setGrade(e.target.value)}
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 rounded-xl px-3 py-2.5 text-sm font-semibold focus:outline-none"
                >
                  <option value="Class 5">Class 5</option>
                  <option value="Class 6">Class 6</option>
                  <option value="Class 7">Class 7</option>
                  <option value="Class 8">Class 8</option>
                  <option value="Class 9">Class 9</option>
                  <option value="Class 10">Class 10</option>
                  <option value="General">General / All Grades</option>
                </select>
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Description (Optional)
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Enter short instructions..."
                  rows="3"
                  className="w-full bg-slate-50 border border-slate-200 focus:border-indigo-500 focus:ring-2 focus:ring-indigo-500/10 rounded-xl px-3.5 py-2.5 text-sm font-medium focus:outline-none resize-none"
                />
              </div>

              {/* Status guidelines */}
              <div className="bg-slate-50 rounded-2xl p-4 border border-slate-100 flex flex-col gap-2">
                <span className="text-[10px] font-black text-slate-400 uppercase tracking-wider block">Requirements</span>
                <div className="flex items-center gap-2 text-xs">
                  <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-white ${imageUrl ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                    {imageUrl ? '✓' : ''}
                  </div>
                  <span className={imageUrl ? 'text-slate-600 font-semibold' : 'text-slate-400 font-medium'}>
                    Image uploaded
                  </span>
                </div>
                <div className="flex items-center gap-2 text-xs">
                  <div className={`w-3.5 h-3.5 rounded-full flex items-center justify-center text-white ${labels.length >= 3 ? 'bg-emerald-500' : 'bg-slate-200'}`}>
                    {labels.length >= 3 ? '✓' : ''}
                  </div>
                  <span className={labels.length >= 3 ? 'text-slate-600 font-semibold' : 'text-slate-400 font-medium'}>
                    Labels placed: {labels.length} / 3 (min)
                  </span>
                </div>
              </div>
            </div>
          )}

          {/* Core Image Upload or Annotation Editor Area */}
          <div className="flex-grow w-full bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col items-center justify-center">
            {!imageUrl ? (
              // Upload Section
              <div className="max-w-md w-full py-16 flex flex-col items-center text-center">
                <div className="bg-indigo-50 text-indigo-600 p-6 rounded-full inline-block mb-4">
                  {uploading ? (
                    <Loader2 className="w-10 h-10 animate-spin" />
                  ) : (
                    <UploadCloud className="w-10 h-10" />
                  )}
                </div>
                <h3 className="text-xl font-bold text-slate-800 mb-2">Upload Diagram</h3>
                <p className="text-slate-500 font-medium text-sm mb-8 leading-relaxed">
                  Select a science diagram image file (cell model, skeleton, cycle diagram, etc.) to start placing interactive labels.
                </p>

                <label className="bg-indigo-600 hover:bg-indigo-700 text-white font-extrabold px-6 py-4 rounded-2xl shadow-lg shadow-indigo-500/20 inline-flex items-center gap-2 cursor-pointer transition-all active:scale-95 text-sm">
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handleImageFileChange}
                    className="hidden"
                    disabled={uploading}
                  />
                  Choose Image File
                </label>
              </div>
            ) : (
              // Interactive Editor Section
              <div className="w-full flex flex-col gap-4">
                <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                  <div className="flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-emerald-500" />
                    <span className="text-sm font-extrabold text-slate-800">
                      Diagram Annotation Canvas
                    </span>
                  </div>
                  <button
                    onClick={() => {
                      if (confirm('Are you sure you want to remove the image? This will clear all placed labels.')) {
                        setImageUrl('')
                        setLabels([])
                      }
                    }}
                    className="text-xs font-bold text-rose-600 hover:text-rose-800 flex items-center gap-1 cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Reset Image
                  </button>
                </div>
                
                <ImageAnnotationEditor
                  key={imageUrl}
                  imageUrl={imageUrl}
                  labels={labels}
                  onChangeLabels={setLabels}
                />
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  )
}
