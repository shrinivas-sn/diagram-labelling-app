import { useState, useRef, useEffect } from 'react'
import { ZoomIn, ZoomOut, Maximize2 } from 'lucide-react'

export default function ImageAnnotationEditor({ 
  imageUrl, 
  labels = [], 
  onChangeLabels, 
  onLabelsChange 
}) {
  const [scale, setScale] = useState(1)
  const [editingId, setEditingId] = useState(null) // label_number currently editing
  const [selectedId, setSelectedId] = useState(null) // label_number currently selected
  
  // Drag drawing state
  const [isDrawing, setIsDrawing] = useState(false)
  const [drawStart, setDrawStart] = useState(null) // { x, y } in percentage
  const [drawEnd, setDrawEnd] = useState(null) // { x, y } in percentage

  // Dot adjustment dragging state
  const [draggingId, setDraggingId] = useState(null) // label_number currently dragging
  const [dragStartOffset, setDragStartOffset] = useState(null) // original coords and pointer pct

  const containerRef = useRef(null)
  const imageRef = useRef(null)
  const [imageLoaded, setImageLoaded] = useState(false)

  // Zoom actions
  const zoomIn = () => setScale(prev => Math.min(2.5, prev + 0.15))
  const zoomOut = () => setScale(prev => Math.max(0.6, prev - 0.15))
  const resetZoom = () => setScale(1)

  // Helper to trigger updates on both props
  const updateLabels = (newLabels) => {
    if (onChangeLabels) onChangeLabels(newLabels)
    if (onLabelsChange) onLabelsChange(newLabels)
  }

  // Pointer Down on image background starts arrow drawing
  const handleCanvasPointerDown = (e) => {
    if (draggingId !== null) return
    
    // Clear current selection on background click
    setSelectedId(null)
    
    // Prevent starting a draw if clicking on text inputs, pills, buttons or dots
    if (e.target.closest('input') || e.target.closest('.group') || e.target.closest('button') || e.target.closest('.cursor-pointer')) return

    const container = containerRef.current
    if (!container) return

    const rect = container.getBoundingClientRect()
    const x = ((e.clientX - rect.left) / rect.width) * 100
    const y = ((e.clientY - rect.top) / rect.height) * 100

    const dotX = parseFloat(Math.max(1, Math.min(99, x)).toFixed(2))
    const dotY = parseFloat(Math.max(1, Math.min(99, y)).toFixed(2))

    setIsDrawing(true)
    setDrawStart({ x: dotX, y: dotY })
    setDrawEnd({ x: dotX, y: dotY })

    // Capture pointer moves globally on this element
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  // Pointer Move handles both drawing and dot dragging
  const handlePointerMove = (e) => {
    const container = containerRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()

    const currentPctX = ((e.clientX - rect.left) / rect.width) * 100
    const currentPctY = ((e.clientY - rect.top) / rect.height) * 100

    if (isDrawing && drawStart) {
      // Update preview line endpoint
      setDrawEnd({
        x: parseFloat(Math.max(1, Math.min(99, currentPctX)).toFixed(2)),
        y: parseFloat(Math.max(1, Math.min(99, currentPctY)).toFixed(2))
      })
    } else if (draggingId !== null && dragStartOffset) {
      // Move annotation rigidly as a single entity based on drag delta
      const dx = currentPctX - dragStartOffset.startPctX
      const dy = currentPctY - dragStartOffset.startPctY

      let newDotX = dragStartOffset.dotX + dx
      let newDotY = dragStartOffset.dotY + dy

      // Clamp dot within boundaries and shift the rest by the same amount
      const clampedDotX = Math.max(1, Math.min(99, newDotX))
      const clampedDotY = Math.max(1, Math.min(99, newDotY))
      const adjustedDx = clampedDotX - dragStartOffset.dotX
      const adjustedDy = clampedDotY - dragStartOffset.dotY

      updateLabels(
        labels.map(lbl => 
          lbl.label_number === draggingId
            ? {
                ...lbl,
                dot_x: parseFloat(clampedDotX.toFixed(2)),
                dot_y: parseFloat(clampedDotY.toFixed(2)),
                box_x: parseFloat((dragStartOffset.boxX + adjustedDx).toFixed(2)),
                box_y: parseFloat((dragStartOffset.boxY + adjustedDy).toFixed(2))
              }
            : lbl
        )
      )
    }
  }

  // Pointer Up finishes drawing or dragging
  const handlePointerUp = (e) => {
    if (isDrawing && drawStart && drawEnd) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch (err) {
        void err
      }

      // Calculate drag distance
      const distance = Math.hypot(drawEnd.x - drawStart.x, drawEnd.y - drawStart.y)

      if (distance > 2.5) {
        // Valid drag creation
        if (labels.length >= 20) {
          alert('Maximum of 20 labels reached!')
        } else {
          const nextNum = labels.length > 0 ? Math.max(...labels.map(l => l.label_number)) + 1 : 1
          const newLabel = {
            label_number: nextNum,
            correct_name: '',
            dot_x: drawStart.x,
            dot_y: drawStart.y,
            box_x: drawEnd.x,
            box_y: drawEnd.y
          }
          updateLabels([...labels, newLabel])
          setEditingId(nextNum) // Auto focus typing input
        }
      }
      setIsDrawing(false)
      setDrawStart(null)
      setDrawEnd(null)
    } else if (draggingId !== null) {
      try {
        e.currentTarget.releasePointerCapture(e.pointerId)
      } catch (err) {
        void err
      }
      setDraggingId(null)
      setDragStartOffset(null)
    }
  }

  // Drag start for dot marker adjustment
  const handleDotDragStart = (lbl, e) => {
    e.stopPropagation()
    e.preventDefault()

    const container = containerRef.current
    if (!container) return
    const rect = container.getBoundingClientRect()

    const startPctX = ((e.clientX - rect.left) / rect.width) * 100
    const startPctY = ((e.clientY - rect.top) / rect.height) * 100

    e.currentTarget.setPointerCapture(e.pointerId)
    setDraggingId(lbl.label_number)
    setSelectedId(lbl.label_number) // Auto-select when dragging begins
    setDragStartOffset({
      startPctX,
      startPctY,
      dotX: lbl.dot_x,
      dotY: lbl.dot_y,
      boxX: lbl.box_x,
      boxY: lbl.box_y
    })
  }

  // Keyboard Delete / Backspace key listener for selection removal
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (selectedId === null) return

      // Don't delete if actively typing inside an input field
      if (
        document.activeElement.tagName === 'INPUT' ||
        document.activeElement.tagName === 'TEXTAREA' ||
        editingId !== null
      ) {
        return
      }

      if (e.key === 'Delete' || e.key === 'Backspace') {
        e.preventDefault()
        const label = labels.find(l => l.label_number === selectedId)
        const labelName = label?.correct_name.trim() 
          ? `label "${label.correct_name}"` 
          : `empty label #${selectedId}`

        if (window.confirm(`Are you sure you want to delete the ${labelName}?`)) {
          handleDelete(selectedId)
          setSelectedId(null)
        }
      }
    }

    window.addEventListener('keydown', handleKeyDown)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [selectedId, labels, editingId])

  // Input editing changes
  const handleConfirmEdit = () => {
    setEditingId(null)
  }

  const handleChangeName = (labelNumber, value) => {
    updateLabels(
      labels.map(lbl => 
        lbl.label_number === labelNumber 
          ? { ...lbl, correct_name: value } 
          : lbl
      )
    )
  }

  // Deletion logic with consecutive re-numbering
  const handleDelete = (labelNumber) => {
    const filtered = labels.filter(lbl => lbl.label_number !== labelNumber)
    const renumbered = filtered.map((lbl, idx) => ({
      ...lbl,
      label_number: idx + 1
    }))
    updateLabels(renumbered)
    if (editingId === labelNumber) {
      setEditingId(null)
    }
  }

  // Helper to calculate pill positioning and alignment
  const getPillStyle = (lbl) => {
    const isLeft = lbl.box_x < lbl.dot_x
    return {
      left: `${lbl.box_x}%`,
      top: `${lbl.box_y}%`,
      transform: isLeft ? 'translate(-100%, -50%)' : 'translate(0%, -50%)',
      marginLeft: isLeft ? '-10px' : '10px',
    }
  }

  return (
    <div className="flex flex-col gap-4 w-full">
      {/* Editor top bar */}
      <div className="flex items-center justify-between bg-white border border-slate-200 p-3 rounded-2xl shadow-sm">
        <div className="text-slate-500 text-xs font-semibold uppercase tracking-wider pl-1">
          {labels.length === 0 ? (
            <span className="text-indigo-600 font-bold">💡 Drag an arrow from any location on the diagram to place label #1</span>
          ) : (
            <span>Labels: {labels.length} / 20 (Need min 3 to save)</span>
          )}
        </div>
        
        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={zoomOut}
            className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl transition-all active:scale-95 flex items-center justify-center border border-slate-200 cursor-pointer"
            title="Zoom Out"
          >
            <ZoomOut className="w-5 h-5" />
          </button>
          <span className="text-sm font-bold text-slate-600 px-2 min-w-[50px] text-center">
            {Math.round(scale * 100)}%
          </span>
          <button
            type="button"
            onClick={zoomIn}
            className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl transition-all active:scale-95 flex items-center justify-center border border-slate-200 cursor-pointer"
            title="Zoom In"
          >
            <ZoomIn className="w-5 h-5" />
          </button>
          <button
            type="button"
            onClick={resetZoom}
            className="p-2 bg-slate-50 hover:bg-slate-100 text-slate-700 rounded-xl transition-all active:scale-95 flex items-center justify-center border border-slate-200 cursor-pointer"
            title="Reset Zoom"
          >
            <Maximize2 className="w-5 h-5" />
          </button>
        </div>
      </div>

      {/* Canvas workspace */}
      <div className="w-full bg-slate-50 rounded-3xl flex items-center justify-center p-12 relative select-none overflow-visible animate-fade-in" style={{ minHeight: '500px' }}>
        <div
          ref={containerRef}
          onPointerDown={handleCanvasPointerDown}
          onPointerMove={handlePointerMove}
          onPointerUp={handlePointerUp}
          className="relative transition-transform duration-100 overflow-visible cursor-default flex-shrink-0"
          style={{
            transform: `scale(${scale})`,
            transformOrigin: 'center center',
            maxWidth: '100%',
          }}
        >
          <img
            ref={imageRef}
            src={imageUrl}
            alt="Science Diagram Canvas"
            onLoad={() => setImageLoaded(true)}
            className="w-full h-auto max-h-[500px] object-contain select-none pointer-events-none"
            draggable="false"
          />

          {imageLoaded && (
            <>
              {/* SVG Delineator Arrow Connector Lines */}
              <svg 
                className="absolute inset-0 w-full h-full pointer-events-none z-10" 
                style={{ overflow: 'visible' }}
                viewBox="0 0 100 100" 
                preserveAspectRatio="none"
              >
                <defs>
                  {/* Standard arrowhead pointing away from the dot */}
                  <marker
                    id="editor-arrowhead"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#334155" />
                  </marker>
                  
                  {/* Live preview arrowhead */}
                  <marker
                    id="editor-arrowhead-preview"
                    viewBox="0 0 10 10"
                    refX="7"
                    refY="5"
                    markerWidth="7"
                    markerHeight="7"
                    orient="auto-start-reverse"
                  >
                    <path d="M 0 1.5 L 9 5 L 0 8.5 z" fill="#4f46e5" />
                  </marker>
                </defs>

                {/* Render confirmed lines */}
                {labels.map((lbl) => (
                  <line
                    key={`line-${lbl.label_number}`}
                    x1={lbl.dot_x}
                    y1={lbl.dot_y}
                    x2={lbl.box_x}
                    y2={lbl.box_y}
                    stroke="#334155"
                    strokeWidth="0.4"
                    markerEnd="url(#editor-arrowhead)"
                  />
                ))}

                {/* Render live drag preview line */}
                {isDrawing && drawStart && drawEnd && (
                  <line
                    x1={drawStart.x}
                    y1={drawStart.y}
                    x2={drawEnd.x}
                    y2={drawEnd.y}
                    stroke="#4f46e5"
                    strokeWidth="0.5"
                    strokeDasharray="1.5 1"
                    markerEnd="url(#editor-arrowhead-preview)"
                  />
                )}
              </svg>

              {/* Render active draw starting point (temporary indicator) */}
              {isDrawing && drawStart && (
                <div
                  style={{
                    left: `${drawStart.x}%`,
                    top: `${drawStart.y}%`,
                    transform: 'translate(-50%, -50%)',
                  }}
                  className="absolute z-30 w-3 h-3 bg-indigo-600 border border-white rounded-full shadow-md animate-pulse pointer-events-none"
                />
              )}

              {/* Dot Markers (Clean Textbook Style: white circle, thin slate border) */}
              {labels.map((lbl) => {
                const isSelected = selectedId === lbl.label_number
                return (
                  <div
                    key={`dot-${lbl.label_number}`}
                    style={{
                      left: `${lbl.dot_x}%`,
                      top: `${lbl.dot_y}%`,
                      transform: 'translate(-50%, -50%)',
                    }}
                    onPointerDown={(e) => handleDotDragStart(lbl, e)}
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedId(lbl.label_number)
                    }}
                    className={`absolute z-30 flex items-center justify-center w-6 h-6 rounded-full border bg-white text-xs font-black shadow-sm select-none transition-all duration-150 cursor-pointer ${
                      isSelected
                        ? 'border-indigo-600 text-indigo-600 ring-4 ring-indigo-500/30 scale-110 shadow-md'
                        : 'border-slate-400 text-slate-700 hover:scale-110 active:scale-90 hover:border-indigo-500 hover:ring-4 hover:ring-indigo-500/10'
                    }`}
                    title="Click to select / Drag to adjust"
                  >
                    {lbl.label_number}
                  </div>
                )
              })}

              {/* Text Pill / Input boxes at the tip of the arrow */}
              {labels.map((lbl) => {
                const isEditing = editingId === lbl.label_number
                const isSelected = selectedId === lbl.label_number
                return (
                  <div
                    key={`pill-${lbl.label_number}`}
                    style={getPillStyle(lbl)}
                    onClick={(e) => {
                      e.stopPropagation()
                      setSelectedId(lbl.label_number)
                    }}
                    className={`group absolute rounded-full py-1.5 px-3.5 text-sm font-semibold text-slate-700 min-w-[120px] max-w-[180px] flex items-center justify-center transition-all bg-white border ${
                      isSelected
                        ? 'border-indigo-500 ring-4 ring-indigo-500/30 z-25 scale-102 shadow-md'
                        : 'border-slate-300 z-20 shadow-sm focus-within:border-indigo-500 focus-within:ring-2 focus-within:ring-indigo-500/10'
                    }`}
                  >
                    {isEditing ? (
                      <input
                        type="text"
                        autoFocus
                        value={lbl.correct_name}
                        onChange={(e) => handleChangeName(lbl.label_number, e.target.value)}
                        onKeyDown={(e) => {
                          if (e.key === 'Enter') handleConfirmEdit()
                        }}
                        onBlur={handleConfirmEdit}
                        placeholder="Type name..."
                        className="w-full text-center bg-transparent outline-none text-slate-800 text-xs font-semibold px-1 py-0.5 cursor-text"
                      />
                    ) : (
                      <div
                        onDoubleClick={() => setEditingId(lbl.label_number)}
                        className="truncate cursor-pointer w-full text-center text-xs tracking-wide uppercase select-none"
                        title="Double-click to edit"
                      >
                        {lbl.correct_name || (
                          <span className="text-slate-400 italic normal-case font-medium">Type name...</span>
                        )}
                      </div>
                    )}

                    {/* Delete button appears on hover */}
                    <button
                      onClick={() => handleDelete(lbl.label_number)}
                      className="absolute -top-2.5 -right-2.5 w-5 h-5 bg-rose-500 hover:bg-rose-600 text-white rounded-full flex items-center justify-center text-[9px] font-black shadow-md opacity-0 group-hover:opacity-100 transition-opacity duration-150 cursor-pointer"
                      title="Delete Label"
                    >
                      ✕
                    </button>
                  </div>
                )
              })}
            </>
          )}
        </div>
      </div>
    </div>
  )
}
