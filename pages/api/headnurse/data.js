import { requireRole } from '@/lib/authMiddleware'
import { pool } from '@/lib/db'

const handler = async(req, res) => {
  try {
    const userId = req.user.userId
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [userId])

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' })
    }

    const user = result.rows[0]

    return res.status(200).json({user})

  }catch(error){
    console.error('Error fetching user data:', error)
    return res.status(500).json({ message: 'Internal server error' })
  }
}
export default requireRole(handler, ['head_nurse'])
