import { pool } from '@/lib/db'
import { requireRole } from '@/lib/authMiddleware'

export default requireRole(async function handler(req, res) {
  const { id } = req.query

  if (req.method !== 'PATCH') {
    return res.status(405).json({ message: 'Method not allowed' })
  }

  const { approve, approve_by } = req.body

  const shiftId = parseInt(id, 10)
  const approverId = parseInt(approve_by, 10)
  const isApproved = approve === true || approve === 'true'

  if (isNaN(shiftId) || isNaN(approverId)) {
    return res.status(400).json({ message: 'Invalid IDs provided' })
  }

  const newStatus = isApproved ? 'approved' : 'rejected'

  try {
    const result = await pool.query(
      `UPDATE leave_requests
       SET status = $1, approved_by = $2
       WHERE id = $3
       RETURNING *`,
      [newStatus, approverId, shiftId]
    )

    if (result.rowCount === 0) {
      return res.status(404).json({ message: 'Leave request not found' })
    }

    return res.status(200).json(result.rows[0])
  } catch (err) {
    console.error('Error updating leave request:', err)
    return res.status(500).json({ message: 'Server error' })
  }
}, ['head_nurse'])
