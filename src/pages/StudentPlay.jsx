import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { DndContext, PointerSensor, useSensor, useSensors, DragOverlay } from '@dnd-kit/core'
import { Loader2, ArrowLeft, RefreshCw, ZoomIn, ZoomOut, Maximize2, Sparkles, GripHorizontal } from 'lucide-react'
import { db } from '../db'
import Navbar from '../components/Navbar'
import DotMarker from '../components/DotMarker'
import LabelBox from '../components/LabelBox'
import LineConnector from '../components/LineConnector'
import NameCard from '../components/NameCard'
import ScoreScreen from '../components/ScoreScreen'
import confetti from 'canvas-confetti'

export default function StudentPlay() {
  const { activityCode } = useParams()
  const [activity, setActivity] = useState(null)
  const [labels, setLabels] = useState([])
  const [shuffledNames, setShuffledNames] = useState([])
  // Game state
  const [correctMatches, setCorrectMatches] = useState({}) // { [label_number]: name }
  const [mistakes, setMistakes] = useState(0)
  const [wrongLabelNumber, setWrongLabelNumber] = useState(null)
  const [showScore, setShowScore] = useState(false)
  const [activeId, setActiveId] = useState(null)
  // Canvas configuration
  const [scale, setScale] = useState(1)
  const [imageLoaded, setImageLoaded] = useState(false)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')

  // Configure dnd-kit sensors for mouse and touch smartboard interaction
  const sensors = useSensors(
    useSensor(PointerSensor, {
      activationConstraint: {
        distance: 4, // prevent accidental drags when clicking
      },
    })
  )

  useEffect(() => {
    const loadActivity = async () => {
      try {
        setLoading(true)
        setError('')
        const data = await db.fetchActivityByCode(activityCode)
        if (!data) {
          setError('Activity not found. Please verify the code.')
          return
        }

        setActivity(data)
        const activityLabels = data.labels || []
        setLabels(activityLabels)

        // Shuffle name cards
        const names = activityLabels.map(l => l.correct_name)
        const shuffled = [...names].sort(() => Math.random() - 0.5)
        setShuffledNames(shuffled)
        
        // Reset game states
        setCorrectMatches({})
        setMistakes(0)
        setWrongLabelNumber(null)
        setShowScore(false)
        setScale(1)
      } catch (err) {
        setError('Failed to load the activity.')
        console.error(err)
      } finally {
        setLoading(false)
      }
    }

    loadActivity()
  }, [activityCode])

  // Handle Drag and Drop
  const handleDragEnd = (event) => {
    const { active, over } = event
    setActiveId(null) // Clear active drag overlay

    // Dropped outside any valid drop zone
    if (!over) return

    // active.id is "card-Nucleus"
    // over.id is "drop-zone-1"
    const cardName = active.id.replace('card-', '')
    const labelNum = parseInt(over.id.replace('drop-zone-', ''), 10)

    // Find the corresponding label data
    const label = labels.find(lbl => lbl.label_number === labelNum)
    if (!label) return

    // Verify match
    if (label.correct_name.toUpperCase() === cardName.toUpperCase()) {
      // Correct Match
      const updatedMatches = { ...correctMatches, [labelNum]: cardName }
      setCorrectMatches(updatedMatches)

      // Trigger local green confetti pop at the dropped target box!
      setTimeout(() => {
        const dropZoneEl = document.getElementById(`drop-zone-${labelNum}`)
        if (dropZoneEl) {
          const rect = dropZoneEl.getBoundingClientRect()
          const centerX = (rect.left + rect.width / 2) / window.innerWidth
          const centerY = (rect.top + rect.height / 2) / window.innerHeight
          confetti({
            particleCount: 25,
            spread: 40,
            origin: { x: centerX, y: centerY },
            colors: ['#10b981', '#34d399', '#059669']
          })
        }
      }, 50)

      // Check completion
      if (Object.keys(updatedMatches).length === labels.length) {
        // All parts solved! Delay showing score for confetti and visual celebration
        setTimeout(() => {
          setShowScore(true)
        }, 800)
      }
    } else {
      // Incorrect Match
      setMistakes(prev => prev + 1)
      setWrongLabelNumber(labelNum)
      
      // Clear wrong/shaking state after animation finishes
      setTimeout(() => {
        setWrongLabelNumber(null)
      }, 500)
    }
  }

  const handleResetGame = () => {
    // Reshuffle names and clear correct matches
    const names = labels.map(l => l.correct_name)
    setShuffledNames([...names].sort(() => Math.random() - 0.5))
    setCorrectMatches({})
    setMistakes(0)
    setWrongLabelNumber(null)
    setShowScore(false)
  }

  // Zoom helpers
  const zoomIn = () => setScale(prev => Math.min(2.5, prev + 0.15))
  const zoomOut = () => setScale(prev => Math.max(0.6, prev - 0.15))
  const resetZoom = () => setScale(1)

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center gap-3">
          <Loader2 className="w-10 h-10 text-emerald-500 animate-spin" />
          <span className="text-sm font-semibold text-slate-500">Loading activity...</span>
        </div>
      </div>
    )
  }

  if (error) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50">
        <Navbar />
        <div className="flex-grow flex flex-col items-center justify-center p-6 text-center max-w-md mx-auto">
          <div className="bg-rose-50 text-rose-600 p-4 rounded-full mb-4">
            <Maximize2 className="w-8 h-8 rotate-45" />
          </div>
          <h2 className="text-2xl font-extrabold text-slate-800 mb-2">Activity Not Found</h2>
          <p className="text-slate-500 font-medium text-sm mb-6 leading-relaxed">
            We couldn't retrieve the activity matching code <code className="bg-slate-200 text-slate-700 px-1.5 py-0.5 rounded font-bold uppercase">{activityCode}</code>.
          </p>
          <Link
            to="/student/join"
            className="bg-emerald-500 hover:bg-emerald-600 active:scale-95 text-white font-extrabold px-6 py-3.5 rounded-2xl transition-all shadow-lg shadow-emerald-500/20 text-base"
          >
            Try Another Code
          </Link>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50">
      <Navbar />

      <main className="flex-grow p-4 md:p-6 max-w-7xl mx-auto w-full flex flex-col gap-6">
        {/* Navigation & Header */}
        <div className="flex flex-col md:flex-row md:items-center justify-between border-b border-slate-200 pb-4 gap-4">
          <div className="flex items-center gap-3">
            <Link
              to="/student/join"
              className="p-2 bg-white hover:bg-slate-100 border border-slate-200 text-slate-600 rounded-xl transition-all"
              title="Leave Activity"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <div className="flex items-center gap-2 mb-0.5">
                <span className="bg-blue-50 text-blue-700 text-[10px] font-extrabold px-2 py-0.5 rounded-md uppercase tracking-wider">
                  {activity.subject}
                </span>
                <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-2 py-0.5 rounded-md uppercase tracking-wider">
                  {activity.grade}
                </span>
              </div>
              <h1 className="text-2xl font-black text-slate-800 tracking-tight leading-tight">
                {activity.title}
              </h1>
            </div>
          </div>

          {/* Activity Progress Controls */}
          <div className="flex items-center justify-end gap-3 flex-wrap">
            {/* Score Tracker */}
            <div className="bg-white border border-slate-200 px-4 py-2.5 rounded-2xl flex items-center gap-4 text-sm font-semibold shadow-sm">
              <span className="text-slate-400">Solved:</span>
              <span className="text-slate-800 font-extrabold">
                {Object.keys(correctMatches).length} / {labels.length}
              </span>
              <div className="w-px bg-slate-200 h-4"></div>
              <span className="text-slate-400">Mistakes:</span>
              <span className={`font-extrabold ${mistakes > 0 ? 'text-amber-500' : 'text-slate-800'}`}>
                {mistakes}
              </span>
            </div>

            {/* Restart Button */}
            <button
              onClick={handleResetGame}
              className="p-2.5 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded-2xl transition-all active:scale-95 shadow-sm cursor-pointer"
              title="Reset Board"
            >
              <RefreshCw className="w-5 h-5" />
            </button>

            {/* Zoom Controls */}
            <div className="flex items-center gap-1 bg-white border border-slate-200 p-1.5 rounded-2xl shadow-sm">
              <button
                type="button"
                onClick={zoomOut}
                className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-xl transition-all cursor-pointer"
                title="Zoom Out"
              >
                <ZoomOut className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={zoomIn}
                className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-xl transition-all cursor-pointer"
                title="Zoom In"
              >
                <ZoomIn className="w-4 h-4" />
              </button>
              <button
                type="button"
                onClick={resetZoom}
                className="p-1.5 hover:bg-slate-100 text-slate-600 rounded-xl transition-all cursor-pointer"
                title="Reset Zoom"
              >
                <Maximize2 className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Play Space with DndContext */}
        <DndContext 
          sensors={sensors} 
          onDragStart={(e) => setActiveId(e.active.id)}
          onDragEnd={handleDragEnd}
        >
          <div className="flex flex-col lg:flex-row gap-6 items-stretch">
            
             {/* Left Column: Interactive Diagram Canvas (70% on large screens) */}
             <div className="flex-grow w-full lg:w-[70%] bg-slate-50 rounded-3xl flex items-center justify-center p-12 relative select-none overflow-visible" style={{ minHeight: '500px' }}>
               
               {/* Zoomable Canvas Container */}
               <div
                 className="relative transition-transform duration-100 overflow-visible flex-shrink-0"
                 style={{
                   transform: `scale(${scale})`,
                   transformOrigin: 'center center',
                   maxWidth: '100%',
                 }}
               >
                 <img
                   src={activity.image_url}
                   alt={activity.title}
                   onLoad={() => setImageLoaded(true)}
                   className="w-full h-auto max-h-[500px] object-contain select-none pointer-events-none"
                   draggable="false"
                 />
 
                 {imageLoaded && (
                   <>
                     {/* SVG Connector Lines */}
                     <svg 
                       className="absolute inset-0 w-full h-full pointer-events-none z-10" 
                       style={{ overflow: 'visible' }}
                       viewBox="0 0 100 100" 
                       preserveAspectRatio="none"
                     >
                       {labels.map((lbl) => {
                         const isCorrect = !!correctMatches[lbl.label_number]
                         const isWrong = wrongLabelNumber === lbl.label_number
                         return (
                           <LineConnector
                             key={`line-${lbl.label_number}`}
                             dotX={lbl.dot_x}
                             dotY={lbl.dot_y}
                             boxX={lbl.box_x}
                             boxY={lbl.box_y}
                             isCorrect={isCorrect}
                             isWrong={isWrong}
                           />
                         )
                       })}
                     </svg>

                    {/* Dot Markers */}
                    {labels.map((lbl) => {
                      const isCorrect = !!correctMatches[lbl.label_number]
                      const isWrong = wrongLabelNumber === lbl.label_number
                      return (
                        <DotMarker
                          key={`dot-${lbl.label_number}`}
                          labelNumber={lbl.label_number}
                          x={lbl.dot_x}
                          y={lbl.dot_y}
                          isCorrect={isCorrect}
                          isWrong={isWrong}
                        />
                      )
                    })}

                    {/* Drop Zone Label Boxes */}
                    {labels.map((lbl) => {
                      const isCorrect = !!correctMatches[lbl.label_number]
                      const isWrong = wrongLabelNumber === lbl.label_number
                      return (
                        <LabelBox
                          key={`box-${lbl.label_number}`}
                          labelNumber={lbl.label_number}
                          boxX={lbl.box_x}
                          boxY={lbl.box_y}
                          dotX={lbl.dot_x}
                          isCorrect={isCorrect}
                          isWrong={isWrong}
                          matchedName={correctMatches[lbl.label_number]}
                        />
                      )
                    })}
                  </>
                )}
              </div>
            </div>

            {/* Right Column: Name Cards Panel (30% on large screens, bottom on mobile) */}
            <div className="w-full lg:w-80 bg-white border border-slate-200 rounded-3xl p-6 shadow-sm flex flex-col flex-shrink-0 gap-4">
              <div className="flex items-center gap-2 border-b border-slate-100 pb-3">
                <Sparkles className="w-4 h-4 text-emerald-500" />
                <h2 className="font-extrabold text-slate-800 text-sm uppercase tracking-wide">
                  Name Cards
                </h2>
              </div>
              <p className="text-slate-400 text-xs font-medium leading-relaxed">
                Drag each name card and drop it into the matching empty box on the diagram.
              </p>

              {/* Shuffled list of Draggable Name Cards */}
              <div className="flex flex-row lg:flex-col flex-wrap gap-3 overflow-y-auto max-h-[350px] lg:max-h-none p-1 justify-center">
                {shuffledNames.map((name) => {
                  // Determine if this specific card's label has already been correctly solved
                  const isMatched = Object.values(correctMatches).includes(name)
                  return (
                    <div key={`card-wrapper-${name}`} className="w-auto lg:w-full flex justify-center">
                      <NameCard 
                        name={name} 
                        isCorrect={isMatched} 
                      />
                    </div>
                  )
                })}
              </div>
            </div>

          </div>

          <DragOverlay>
            {activeId ? (
              <div className="bg-blue-50 border border-blue-500 text-blue-800 shadow-xl opacity-90 scale-105 select-none w-56 h-12 px-4 rounded-2xl flex items-center justify-between gap-3 text-base font-bold uppercase tracking-wider cursor-grabbing">
                <span className="flex-grow text-center truncate">{activeId.replace('card-', '')}</span>
                <GripHorizontal className="w-4 h-4 text-slate-400 flex-shrink-0" />
              </div>
            ) : null}
          </DragOverlay>
        </DndContext>
      </main>

      {/* Show overlay score screen */}
      {showScore && (
        <ScoreScreen
          totalLabels={labels.length}
          mistakes={mistakes}
          onReset={handleResetGame}
        />
      )}
    </div>
  )
}
