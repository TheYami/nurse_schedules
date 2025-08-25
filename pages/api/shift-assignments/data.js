import { pool } from '@/lib/db'
import { requireRole } from '@/lib/authMiddleware'

const handler = async (req, res) => {
  if (req.method !== 'POST') return res.status(405).end()

  const { shift_id, user_id } = req.body

  try {

    const { rows } = await pool.query(
      'SELECT * FROM shift_assignments WHERE shift_id = $1 AND user_id = $2',
      [shift_id, user_id]
    )

    if (rows.length > 0) {
      return res.status(400).json({ message: 'ผู้ใช้คนนี้ถูกจัดเวรนี้แล้ว' })
    }

    await pool.query(
      'INSERT INTO shift_assignments (shift_id, user_id) VALUES ($1, $2)',
      [shift_id, user_id]
    )
    return res.status(201).json({ message: 'Shift assigned' })
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Failed to assign shift' })
  }
}

export default requireRole(handler, ['head_nurse'])
