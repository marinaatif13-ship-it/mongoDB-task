const express = require('express')
const User = require('../models/user')
const auth = require('../middleware/auth')
const router = express.Router()

router.post('/users', async (req, res) => {
  try {
    const user = new User(req.body)
    await user.save()
    const token = await user.generateToken()
    res.status(201).send({ user, token })
  } catch (e) {
    res.status(400).send({ error: e.message })
  }
})

router.post('/login', async (req, res) => {
  try {
    const user = await User.findByCredentials(req.body.email, req.body.password)
    const token = await user.generateToken()
    res.send({ user, token })
  } catch (e) {
    res.status(400).send({ error: e.message })
  }
})

router.get('/profile', auth, (req, res) => {
  res.send(req.user)
})

router.patch('/profile', auth, async (req, res) => {
  const updates = Object.keys(req.body)
  const allowed = ['username', 'age', 'monthlyBudget', 'password']
  const isValid = updates.every((u) => allowed.includes(u))
  if (!isValid) return res.status(400).send({ error: 'Invalid updates' })

  try {
    updates.forEach((u) => (req.user[u] = req.body[u]))
    await req.user.save()
    res.send(req.user)
  } catch (e) {
    res.status(400).send({ error: e.message })
  }
})

router.delete('/profile', auth, async (req, res) => {
  try {
    await req.user.deleteOne()
    res.send(req.user)
  } catch (e) {
    res.status(500).send({ error: e.message })
  }
})

router.delete('/logout', auth, async (req, res) => {
  try {
    req.user.tokens = req.user.tokens.filter((t) => t !== req.token)
    await req.user.save()
    res.send({ message: 'Logged out' })
  } catch (e) {
    res.status(500).send({ error: e.message })
  }
})

router.delete('/logoutAll', auth, async (req, res) => {
  try {
    req.user.tokens = []
    await req.user.save()
    res.send({ message: 'Logged out from all sessions' })
  } catch (e) {
    res.status(500).send({ error: e.message })
  }
})

module.exports = router