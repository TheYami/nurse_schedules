import { pool } from '@/lib/db'
import { requireRole } from '@/lib/authMiddleware'

const handler = async (req, res) => {
  if (req.method === 'POST') {

    const { shift_assignment_id, reason } = req.body

    try {
      await pool.query(
        'INSERT INTO leave_requests (shift_assignment_id, reason, status) VALUES ($1, $2, $3)',
        [shift_assignment_id, reason, 'pending']
      )
      return res.status(201).json({ message: 'Leave requested' })
    } catch (err) {
      console.error(err)
      return res.status(500).json({ message: 'Error requesting leave' })
    }
  } else if (req.method === 'GET') {
    try {
      const result = await pool.query(`
        SELECT lr.id, lr.reason, lr.status, u.name AS nurse_name, s.date AS shift_date
        FROM leave_requests lr
        JOIN shift_assignments sa ON lr.shift_assignment_id = sa.id
        JOIN users u ON sa.user_id = u.id
        JOIN shifts s ON sa.shift_id = s.id
        ORDER BY s.date ASC
      `)
      return res.status(200).json(result.rows)
    } catch (err) {
      console.error(err)
      return res.status(500).json({ message: 'Error fetching leave requests' })
    }
  } else {
    return res.status(405).end()
  }
}

export default requireRole(handler, ['head_nurse', 'nurse'])
