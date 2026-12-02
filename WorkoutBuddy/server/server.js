import express from 'express'
import { pool } from './db.js'

const app = express()
const PORT = 3001

app.use(express.json({ limit: '1mb' }))

//convert database row to format reactis using
const toBlock = (r) => ({
  id: r.id,
  name: r.name,
  goal: r.goal,
  plannedDays: r.planned_days,
  days: r.days,
})

const columns = 'id, name, goal, planned_days, days'



//READ: most recently created block (or null if none yet)
app.get('/api/blocks/latest', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT ${columns} FROM blocks ORDER BY created_at DESC LIMIT 1`
    )
    res.json(result.rows[0] ? toBlock(result.rows[0]) : null)
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not read block' })
  }
})




//CREATE: new block
app.post('/api/blocks', async (req, res) => {
  const { name, goal, plannedDays, days } = req.body ?? {}
  if (typeof name !== 'string' || !name.trim()) {//input verification
    return res.status(400).json({ error: 'name is required' })
  }
  if (goal !== 'surplus' && goal !== 'deficit') {
    return res.status(400).json({ error: 'goal must be surplus or deficit' })
  }
  if (!Number.isInteger(plannedDays) || plannedDays < 1) {
    return res.status(400).json({ error: 'plannedDays must be a positive integer' })
  }
  if (!Array.isArray(days)) {
    return res.status(400).json({ error: 'days must be an array' })
  }
  try {
    const result = await pool.query(
      `INSERT INTO blocks (name, goal, planned_days, days)
       VALUES ($1, $2, $3, $4::jsonb) RETURNING ${columns}`,
      [name.trim(), goal, plannedDays, JSON.stringify(days)]
    )
    res.status(201).json(toBlock(result.rows[0]))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not create block' })
  }
})


// UPDATE: save the days (exercises, sets, weights...)
app.put('/api/blocks/:id', async (req, res) => {
  if (!Array.isArray(req.body?.days)) {
    return res.status(400).json({ error: 'days must be an array' })
  }
  try {
    const result = await pool.query(
      `UPDATE blocks SET days = $1::jsonb WHERE id::text = $2 RETURNING ${columns}`,
      [JSON.stringify(req.body.days), req.params.id]
    )
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Block not found' })
    }
    res.json(toBlock(result.rows[0]))
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not update block' })
  }
})


// DELETE: remove a block (lets the user start over)
app.delete('/api/blocks/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM blocks WHERE id::text = $1', [req.params.id])
    if (result.rowCount === 0) {
      return res.status(404).json({ error: 'Block not found' })
    }
    res.status(204).send()
  } catch (error) {
    console.error(error)
    res.status(500).json({ error: 'Could not delete block' })
  }
})

try {
  await pool.query('SELECT 1')
  app.listen(PORT, () => console.log(`API running at http://localhost:${PORT}`))
} catch (error) {
  console.error('Database connection failed:', error.message)
  process.exitCode = 1
  await pool.end()
}