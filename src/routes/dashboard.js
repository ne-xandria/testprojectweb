const express = require('express')
const router = express.Router()
const supabase = require('../config/supabase')
const { requireAuth } = require('../middleware/auth')

router.get('/', requireAuth, (req, res) => {
  res.redirect('/dashboard')
})

router.get('/dashboard', requireAuth, async (req, res) => {
  // Ambil statistik dari Supabase
  const { count: totalUsers } = await supabase
    .from('profiles')
    .select('*', { count: 'exact', head: true })

  const { data: recentUsers } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })
    .limit(5)

  res.render('dashboard', {
    user: req.session.user,
    stats: {
      totalUsers: totalUsers || 0,
    },
    recentUsers: recentUsers || []
  })
})

module.exports = router
