import { pool } from '@/lib/db'
import { requireRole } from '@/lib/authMiddleware'

const handler = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).end()

  try {
    const result = await pool.query(
      'SELECT id, name FROM users WHERE role = $1',
      ['nurse']
    )
    return res.status(200).json(result.rows)
  } catch (err) {
    console.error(err)
    return res.status(500).json({ message: 'Failed to fetch nurses' })
  }
}

export default requireRole(handler, ['head_nurse'])
