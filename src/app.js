require('dotenv').config()
const express = require('express')
const session = require('express-session')
const path = require('path')

const authRoutes = require('./routes/auth')
const dashboardRoutes = require('./routes/dashboard')
const usersRoutes = require('./routes/users')

const app = express()
const PORT = process.env.PORT || 3000

app.set('view engine', 'ejs')
app.set('views', path.join(__dirname, 'views'))

app.use(express.static(path.join(__dirname, '../public')))
app.use(express.urlencoded({ extended: true }))
app.use(express.json())

app.use(session({
  secret: process.env.SESSION_SECRET || 'dev-secret-change-in-production',
  resave: false,
  saveUninitialized: false,
  cookie: { secure: false, maxAge: 24 * 60 * 60 * 1000 } // 1 hari
}))

app.use(authRoutes)
app.use(dashboardRoutes)
app.use(usersRoutes)

app.listen(PORT, () => {
  console.log(`Server berjalan di http://localhost:${PORT}`)
})
