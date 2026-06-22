
export default function DotMarker({ 
  labelNumber, 
  x, 
  y, 
  isTeacher = false, 
  onDragStart,
  isCorrect = false,
  isWrong = false 
}) {
  // Styling depending on status
  let statusClasses = 'bg-blue-600 border-white text-white shadow-md'
  if (isCorrect) {
    statusClasses = 'bg-emerald-500 border-emerald-100 text-white shadow-md shadow-emerald-200/50'
  } else if (isWrong) {
    statusClasses = 'bg-rose-500 border-rose-100 text-white shadow-md shadow-rose-200/50'
  }

  const teacherClasses = isTeacher 
    ? 'hover:scale-110 active:scale-90 cursor-move border-dashed border-blue-400 shadow-lg ring-4 ring-blue-500/20'
    : ''

  return (
    <div
      style={{
        left: `${x}%`,
        top: `${y}%`,
        transform: 'translate(-50%, -50%)',
      }}
      className={`absolute z-30 flex items-center justify-center w-8 h-8 rounded-full border-2 text-sm font-bold select-none transition-transform duration-200 ${statusClasses} ${teacherClasses}`}
      onPointerDown={isTeacher ? onDragStart : undefined}
    >
      {labelNumber}
      {isTeacher && (
        <span className="absolute -top-1.5 -right-1.5 flex h-3 w-3">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-blue-400 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-3 w-3 bg-blue-500 border border-white"></span>
        </span>
      )}
    </div>
  )
}
