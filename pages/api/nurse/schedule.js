import { verify } from 'jsonwebtoken'
import { pool } from '@/lib/db'

export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).end()

  const authHeader = req.headers.authorization
  if (!authHeader) return res.status(401).json({ error: 'Missing token' })

  const token = authHeader.split(' ')[1]

  try {
    const decoded = verify(token, process.env.JWT_SECRET)
    
    // ✅ ใส่ log ตรงนี้
    console.log('✅ API accessed at', new Date())
    console.log('✅ Decoded token:', decoded)

    const nurseId = decoded.id

const result = await pool.query(
  `SELECT
     sa.id AS assignment_id,
     sa.user_id,
     s.id AS shift_id,
     s.date::date AS date,
     s.start_time,
     s.end_time,
     lr.status AS leave_status
   FROM shift_assignments sa
   JOIN shifts s ON sa.shift_id = s.id
   LEFT JOIN leave_requests lr ON lr.shift_assignment_id = sa.id
   ORDER BY s.date ASC`
);

    const schedule = result.rows.map(row => ({
      assignment_id: row.assignment_id,
      shift: {
        id: row.shift_id,
        date: row.date,
        start_time: row.start_time,
        end_time: row.end_time,
      },
      leave_request: row.leave_status ? { status: row.leave_status } : null,
    }))

    res.status(200).json(schedule)
  } catch (err) {
    console.error('Error:', err)
    res.status(401).json({ error: 'Invalid token' })
  }
}
