// one "box" in the table: weight x reps, plus RPE (1-10).
export default function SetCell({ set, onChange, exerciseName, setNumber }) {
  const rec = set.recommended
  // used to give every input a name a screen reader can announce
  const prefix = `${exerciseName}, set ${setNumber}`

  return (
    <td>
      {rec && (
        <div className="recommended" aria-label={`${prefix} recommendation`}>
          Recommended {rec.weight} x {rec.reps}
        </div>
      )}
      <div className="set-inputs">
        <input
          name={`weight-${exerciseName}-${setNumber}`}
          aria-label={`${prefix} weight in pounds`}
          type="number"
          placeholder={rec ? rec.weight : 'lbs'}
          value={set.weight}
          onChange={(e) => onChange('weight', e.target.value)}
        />
        <span aria-hidden="true">x</span>
        <input
          name={`reps-${exerciseName}-${setNumber}`}
          aria-label={`${prefix} reps`}
          type="number"
          placeholder={rec ? rec.reps : 'reps'}
          value={set.reps}
          onChange={(e) => onChange('reps', e.target.value)}
        />
        <input
          name={`rpe-${exerciseName}-${setNumber}`}
          aria-label={`${prefix} RPE, 1 to 10`}
          type="number"
          min="1"
          max="10"
          className="rpe"
          placeholder="RPE"
          value={set.rpe}
          onChange={(e) => onChange('rpe', e.target.value)}
        />
      </div>
    </td>
  )
}
