

export default function LineConnector({ dotX, dotY, boxX, boxY, isCorrect, isWrong }) {
  // Determine line color based on status
  let strokeColor = '#3b82f6' // Blue default
  if (isCorrect) strokeColor = '#10b981' // Green correct
  if (isWrong) strokeColor = '#ef4444' // Red wrong

  return (
    <svg 
      className="absolute inset-0 w-full h-full pointer-events-none z-10" 
      viewBox="0 0 100 100" 
      preserveAspectRatio="none"
    >
      {/* Outer thick white border line for contrast on dark/colored images */}
      <line 
        x1={dotX} 
        y1={dotY} 
        x2={boxX} 
        y2={boxY} 
        stroke="#ffffff" 
        strokeWidth="0.8" 
        strokeLinecap="round"
      />
      {/* Inner colorful connecting line */}
      <line 
        x1={dotX} 
        y1={dotY} 
        x2={boxX} 
        y2={boxY} 
        stroke={strokeColor} 
        strokeWidth="0.4" 
        strokeLinecap="round"
        strokeDasharray="1 0.8" // Clean dotted appearance
      />
      {/* Draw a small dot-connector at the end of the line (optional but nice) */}
      <circle
        cx={boxX}
        cy={boxY}
        r="0.5"
        fill={strokeColor}
      />
    </svg>
  )
}
