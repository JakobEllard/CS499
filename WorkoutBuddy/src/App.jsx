import { useEffect, useRef, useState } from 'react'
import BlockForm from './components/BlockForm'
import DayNav from './components/DayNav'
import ExerciseTable from './components/ExerciseTable'
import { buildNextDay, findPreviousDayOfType } from './utils/recommend'

export default function App() {
  const [block, setBlock] = useState(null) // null = no block created yet
  const [dayIndex, setDayIndex] = useState(0)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const saveTimer = useRef(null)

  // load the saved block when the page opens
  useEffect(() => {
    fetch('/api/blocks/latest')
      .then((res) => {
        if (!res.ok) throw new Error('Could not load your block')
        return res.json()
      })
      .then((saved) => setBlock(saved))
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false))
  }, [])


  // update state right away, then save to the database shortly after the last change
  function changeBlock(newBlock) {
    setBlock(newBlock)
    clearTimeout(saveTimer.current)
    saveTimer.current = setTimeout(async () => {
      try {
        const res = await fetch(`/api/blocks/${newBlock.id}`, {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ days: newBlock.days }),
        })
        if (!res.ok) throw new Error()
        setError('')
      } catch {
        setError('Could not save your changes')
      }
    }, 500)
  }




  // create the block in the database, then use the saved copy (it has an id)
  async function createBlock(newBlock) {
    try {
      const res = await fetch('/api/blocks', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newBlock),
      })
      if (!res.ok) throw new Error()
      setBlock(await res.json())
      setDayIndex(0)
      setError('')
    } catch {
      setError('Could not create the block')
    }
  }

  // delete saved block so a new one can be started
  async function startOver() {
    if (!window.confirm('Delete this block and start a new one?')) return
    clearTimeout(saveTimer.current)
    try {
      const res = await fetch(`/api/blocks/${block.id}`, { method: 'DELETE' })
      if (!res.ok && res.status !== 404) throw new Error()
      setBlock(null)
      setDayIndex(0)
      setError('')
    } catch {
      setError('Could not delete the block')
    }
  }

  if (loading) return <div className="panel" role="status">Loading...</div>

  // if there is no block yet then show the form
  if (!block) {
    return (
      <>
        {error && <p className="panel" role="alert">{error}</p>}
        <BlockForm onCreate={createBlock} />
      </>
    )
  }

  const day = block.days[dayIndex]

  // replace current day with updated copy
  function updateDay(newDay) {
    const days = block.days.map((d, i) => (i === dayIndex ? newDay : d))
    changeBlock({ ...block, days })
  }

  // changing the day type loads the exercises and recommendations from the most recent earlier day of that type 
  function changeDayType(type) {
    if (type === day.type) return

    const hasData = day.exercises.some((exercise) =>
      exercise.sets.some((set) => set.weight || set.reps || set.rpe)
    )
    if (hasData && !window.confirm(`Switch to ${type}? This replaces the sets you entered for this day.`)) {
      return
    }

    const source = findPreviousDayOfType(block.days, dayIndex, type)
    if (source) {
      updateDay(buildNextDay(source, block, dayIndex + 1, type))
    } else {
      // first time training this type: start with a blank day
      updateDay({ ...day, type, exercises: [] })
    }
  }

  // add a day at the end, carrying over exercises and recommendations from the last day
  function addDay() {
    const lastDay = block.days[block.days.length - 1]
    const newDay = buildNextDay(lastDay, block, block.days.length + 1)
    changeBlock({ ...block, days: [...block.days, newDay] })
    setDayIndex(block.days.length)
  }

  return (
    <div className="panel">
      <h1>{block.name}</h1>
      <p className="subtitle">
        {block.goal === 'surplus' ? 'Calorie surplus' : 'Calorie deficit'} · Day {dayIndex + 1} of {block.plannedDays} planned
      </p>
      {error && <p role="alert">{error}</p>}

      <DayNav
        dayIndex={dayIndex}
        totalDays={block.days.length}
        dayType={day.type}
        onPrev={() => setDayIndex(dayIndex - 1)}
        onNext={() => setDayIndex(dayIndex + 1)}
        onAddDay={addDay}
        onTypeChange={changeDayType}
      />

      <ExerciseTable day={day} onChange={updateDay} />

      <button className="link" onClick={startOver}>Start a new block</button>
    </div>
  )
}