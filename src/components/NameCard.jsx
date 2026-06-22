import { useDraggable } from '@dnd-kit/core'
import { GripHorizontal } from 'lucide-react'

export default function NameCard({ name, isCorrect }) {
  // Unique id for dnd-kit
  const cardId = `card-${name}`
  const { attributes, listeners, setNodeRef, transform, isDragging } = useDraggable({
    id: cardId,
    disabled: isCorrect // Disable dragging if already correct
  })

  // Style is not needed for active translation since DragOverlay is used
  const style = undefined

  // Active status styles
  let statusClasses = 'bg-white border-2 border-slate-200 text-slate-700 shadow-sm hover:shadow-md hover:border-blue-400 active:bg-slate-50 cursor-grab'
  
  if (isCorrect) {
    statusClasses = 'bg-emerald-50 border-2 border-emerald-300 text-emerald-600 opacity-50 cursor-default'
  } else if (isDragging) {
    statusClasses = 'bg-slate-100 border-2 border-dashed border-slate-300 text-transparent opacity-20 cursor-grabbing'
  }

  return (
    <div
      ref={setNodeRef}
      style={style}
      {...listeners}
      {...attributes}
      className={`draggable-card select-none w-56 h-12 px-4 rounded-2xl flex items-center justify-between gap-3 text-base font-bold uppercase tracking-wider transition-all duration-150 border ${statusClasses}`}
    >
      <span className="flex-grow text-center truncate">{name}</span>
      {!isCorrect && (
        <GripHorizontal className="w-4 h-4 text-slate-400 flex-shrink-0" />
      )}
    </div>
  )
}
