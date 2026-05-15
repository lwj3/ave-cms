const jwt = require('jsonwebtoken')

function authRequired(req, res, next) {
  const header = req.headers.authorization || ''
  const token = header.startsWith('Bearer ') ? header.slice(7) : ''
  if (!token)
    return res.status(401).json({ status: 0, msg: 'Unauthorized' })

  try {
    const payload = jwt.verify(token, process.env.JWT_SECRET || 'dev_secret')
    req.admin = payload
    next()
  }
  catch (e) {
    return res.status(401).json({ status: 0, msg: 'Token invalid or expired' })
  }
}

module.exports = { authRequired }
