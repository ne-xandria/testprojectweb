const express = require('express')
const router = express.Router()
const supabase = require('../config/supabase')
const { requireAuth } = require('../middleware/auth')

router.get('/users', requireAuth, async (req, res) => {
  const { data: users, error } = await supabase
    .from('profiles')
    .select('*')
    .order('created_at', { ascending: false })

  res.render('users', {
    user: req.session.user,
    users: users || [],
    error: error ? error.message : null,
    success: req.query.success || null
  })
})

router.post('/users', requireAuth, async (req, res) => {
  const { name, email, role } = req.body
  const { error } = await supabase
    .from('profiles')
    .insert([{ name, email, role: role || 'user' }])

  if (error) return res.redirect('/users?success=false')
  res.redirect('/users?success=Pengguna+berhasil+ditambahkan')
})

router.post('/users/:id/delete', requireAuth, async (req, res) => {
  const { id } = req.params
  await supabase.from('profiles').delete().eq('id', id)
  res.redirect('/users?success=Pengguna+berhasil+dihapus')
})

router.post('/users/:id/edit', requireAuth, async (req, res) => {
  const { id } = req.params
  const { name, role } = req.body
  await supabase.from('profiles').update({ name, role }).eq('id', id)
  res.redirect('/users?success=Pengguna+berhasil+diperbarui')
})

module.exports = router
