import { useDroppable } from '@dnd-kit/core'
import { GripVertical, Trash2, CheckCircle2, XCircle } from 'lucide-react'

export default function LabelBox({
  labelNumber,
  correctName,
  boxX,
  boxY,
  dotX, // added to match editor alignment
  isTeacher = false,
  onDragStart, // for teacher dragging
  onDelete, // for teacher deletion
  onChangeName, // for teacher input editing
  
  // Student props
  matchedName = '',
  isCorrect = false,
  isOver = false, // from dnd-kit
  isWrong = false // temporary error state
}) {
  // Use dnd-kit droppable hook for student side
  const { setNodeRef } = useDroppable({
    id: `drop-zone-${labelNumber}`,
    disabled: isTeacher || isCorrect, // disable if teacher or already correct
  })

  // Position style using translation so coordinate corresponds to center or side of box depending on dot position
  const isLeft = dotX !== undefined ? boxX < dotX : false
  const transformVal = dotX !== undefined 
    ? (isLeft ? 'translate(-100%, -50%)' : 'translate(0%, -50%)') 
    : 'translate(-50%, -50%)'
  const marginStyle = dotX !== undefined 
    ? (isLeft ? '-10px' : '10px')
    : '0px'

  // Dynamic scale factor based on whether card is currently dragging over
  let scaleVal = '1'
  if (isOver) scaleVal = '1.05'

  const positionStyle = {
    left: `${boxX}%`,
    top: `${boxY}%`,
    transform: `${transformVal} scale(${scaleVal})`,
    marginLeft: marginStyle,
    '--box-transform': transformVal,
    transition: 'transform 0.15s cubic-bezier(0.34, 1.56, 0.64, 1), background-color 0.15s, border-color 0.15s',
  }

  // Teacher Mode Rendering
  if (isTeacher) {
    return (
      <div
        style={positionStyle}
        className="absolute z-20 bg-white border-2 border-slate-300 rounded-xl shadow-md p-1.5 flex items-center gap-1.5 min-w-[150px] transition-shadow hover:shadow-lg focus-within:border-blue-500 focus-within:ring-4 focus-within:ring-blue-500/10"
      >
        {/* Drag handle */}
        <div
          onPointerDown={onDragStart}
          className="cursor-grab active:cursor-grabbing p-1 text-slate-400 hover:text-slate-600 rounded-md hover:bg-slate-50 flex-shrink-0"
          title="Drag to position box"
        >
          <GripVertical className="w-4 h-4" />
        </div>

        {/* Label number badge */}
        <span className="flex-shrink-0 w-6 h-6 bg-blue-100 text-blue-700 text-xs font-extrabold flex items-center justify-center rounded-full">
          {labelNumber}
        </span>

        {/* Edit label input */}
        <input
          type="text"
          value={correctName}
          onChange={(e) => onChangeName(e.target.value)}
          placeholder="Name..."
          className="flex-grow w-24 text-sm font-semibold bg-transparent focus:outline-none border-b border-transparent focus:border-slate-300 px-1 py-0.5"
        />

        {/* Delete button */}
        <button
          onClick={onDelete}
          className="p-1 text-rose-500 hover:text-rose-700 rounded-md hover:bg-rose-50 flex-shrink-0"
          title="Delete Label"
        >
          <Trash2 className="w-4 h-4" />
        </button>
      </div>
    )
  }

  // Student Mode Styling
  let borderStyle = 'border-2 border-dashed border-slate-300 bg-slate-50/90 text-slate-400'
  let ringStyle = ''
  
  if (isOver) {
    borderStyle = 'border-2 border-dashed border-blue-500 bg-blue-50/90 text-blue-500 shadow-lg shadow-blue-500/10'
  }
  
  if (isCorrect) {
    borderStyle = 'border-2 border-emerald-500 bg-emerald-50 text-emerald-800 font-bold shadow-md shadow-emerald-100 animate-fit-success'
  } else if (isWrong) {
    borderStyle = 'border-2 border-rose-500 bg-rose-50 text-rose-800 font-bold animate-fit-reject'
    ringStyle = 'ring-4 ring-rose-500/20'
  }

  return (
    <div
      id={`drop-zone-${labelNumber}`}
      ref={setNodeRef}
      style={positionStyle}
      className={`absolute z-20 transition-all-300 rounded-2xl w-56 h-12 px-4 flex items-center justify-between gap-3 select-none text-base shadow-sm ${borderStyle} ${ringStyle}`}
    >
      {/* Label indicator number on student side */}
      <span className={`w-5.5 h-5.5 flex-shrink-0 text-[10px] font-black rounded-full flex items-center justify-center ${
        isCorrect ? 'bg-emerald-200 text-emerald-800' : 'bg-slate-200 text-slate-600'
      }`}>
        {labelNumber}
      </span>

      {isCorrect ? (
        <>
          <span className="flex-grow text-center text-base font-bold uppercase tracking-wider truncate">{matchedName}</span>
          <CheckCircle2 className="w-4.5 h-4.5 text-emerald-500 flex-shrink-0" />
        </>
      ) : isWrong ? (
        <>
          <span className="flex-grow text-center text-xs font-black uppercase tracking-wider text-rose-600 animate-pulse">Try Again!</span>
          <XCircle className="w-4.5 h-4.5 text-rose-500 flex-shrink-0" />
        </>
      ) : (
        <>
          <span className="flex-grow text-center text-xs font-medium tracking-wide uppercase italic text-slate-400">
            {isOver ? 'Drop here!' : 'Empty'}
          </span>
          <div className="w-4.5 h-4.5 flex-shrink-0" /> {/* Balanced spacer matching CheckCircle position */}
        </>
      )}
    </div>
  )
}
