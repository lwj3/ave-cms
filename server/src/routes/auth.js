const express = require('express')
const bcrypt = require('bcryptjs')
const jwt = require('jsonwebtoken')
const pool = require('../db')

const router = express.Router()

router.post('/login', async (req, res) => {
  try {
    const { username, password } = req.body || {}
    if (!username || !password)
      return res.json({ status: 0, msg: '账号密码必填' })

    const [rows] = await pool.query(
      'SELECT id, username, password FROM admin_user WHERE username = ? LIMIT 1',
      [username],
    )
    const user = rows[0]
    if (!user)
      return res.json({ status: 0, msg: '账号或密码错误' })

    const ok = await bcrypt.compare(password, user.password)
    if (!ok)
      return res.json({ status: 0, msg: '账号或密码错误' })

    const token = jwt.sign(
      { id: user.id, username: user.username },
      process.env.JWT_SECRET || 'dev_secret',
      { expiresIn: process.env.JWT_EXPIRES_IN || '7d' },
    )
    res.json({ status: 1, data: { token, username: user.username } })
  }
  catch (e) {
    res.status(500).json({ status: 0, msg: e.message })
  }
})

module.exports = router
