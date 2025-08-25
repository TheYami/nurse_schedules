import { requireAuth } from '@/lib/authMiddleware'

const handler = async (req, res) => {
  if (req.method !== 'GET') return res.status(405).end()

  try {
    const { role } = req.user // req.user ถูก set โดย middleware
    return res.status(200).json({ role })
  } catch (err) {
    console.error('Error fetching role:', err)
    return res.status(500).json({ message: 'Server error' })
  }
}

export default requireAuth(handler)
