// move between days and add a new day

//tbh I only ever do upper lower but it cant hurt
const DAY_TYPES = ['Upper', 'Lower', 'Push', 'Pull', 'Legs', 'Full body']

export default function DayNav({ dayIndex, totalDays, dayType, onPrev, onNext, onAddDay, onTypeChange }) {
  return (
    <nav className="day-nav" aria-label="Workout days">

      <button type="button" onClick={onPrev} disabled={dayIndex === 0} aria-label="Previous day">←</button>

      <div className="day-label" aria-live="polite">
        Day {dayIndex + 1}
        <select name="dayType" aria-label="Day type" value={dayType} onChange={(e) => onTypeChange(e.target.value)}>
          {DAY_TYPES.map((type) => (
            <option key={type}>{type}</option>
          ))}
        </select>
      </div>

      <button type="button" onClick={onNext} disabled={dayIndex === totalDays - 1} aria-label="Next day">→</button>
      <button type="button" onClick={onAddDay}>Add day +</button>
    </nav>
  )
}
