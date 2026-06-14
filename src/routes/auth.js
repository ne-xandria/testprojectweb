const express = require('express')
const router = express.Router()
const supabase = require('../config/supabase')

router.get('/login', (req, res) => {
  if (req.session.user) return res.redirect('/dashboard')
  res.render('login', { error: req.query.error || null })
})

router.get('/auth/google', async (req, res) => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'google',
    options: {
      redirectTo: `${req.protocol}://${req.get('host')}/auth/callback`
    }
  })
  if (error) return res.redirect('/login?error=' + encodeURIComponent(error.message))
  res.redirect(data.url)
})

router.get('/auth/github', async (req, res) => {
  const { data, error } = await supabase.auth.signInWithOAuth({
    provider: 'github',
    options: {
      redirectTo: `${req.protocol}://${req.get('host')}/auth/callback`
    }
  })
  if (error) return res.redirect('/login?error=' + encodeURIComponent(error.message))
  res.redirect(data.url)
})

// Supabase mengirim access_token via URL hash (#), sehingga kita perlu halaman
// perantara di sisi client untuk mengambil token dan mengirimnya ke server.
router.get('/auth/callback', (req, res) => {
  res.render('callback')
})

router.post('/auth/session', express.json(), async (req, res) => {
  const { access_token, refresh_token } = req.body
  if (!access_token) return res.status(400).json({ error: 'No token' })

  const { data, error } = await supabase.auth.setSession({ access_token, refresh_token })
  if (error || !data.user) return res.status(401).json({ error: 'Invalid session' })

  req.session.user = {
    id: data.user.id,
    email: data.user.email,
    name: data.user.user_metadata?.full_name || data.user.user_metadata?.user_name || data.user.email,
    avatar: data.user.user_metadata?.avatar_url || null,
    provider: data.user.app_metadata?.provider || 'oauth'
  }
  req.session.access_token = access_token

  res.json({ ok: true })
})

router.get('/logout', async (req, res) => {
  req.session.destroy(() => {
    res.redirect('/login')
  })
})

module.exports = router
