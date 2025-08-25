import jwt from 'jsonwebtoken'

export function requireRole(handler, roles = []) {
  return async (req, res) => {
    try {
      const authHeader = req.headers.authorization
      if (!authHeader) return res.status(401).json({ message: 'No authorization token' })

      const token = authHeader.split(' ')[1]
      if (!token) return res.status(401).json({ message: 'Invalid token format' })

      const decoded = jwt.verify(token, process.env.JWT_SECRET)
      if (!decoded || !roles.includes(decoded.role)) {
        return res.status(403).json({ message: 'Forbidden' })
      }

      req.user = decoded
      return handler(req, res)
    } catch (error) {
      return res.status(401).json({ message: 'Unauthorized' })
    }
  }
}
