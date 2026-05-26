import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { loginUsuario, getUsuarios } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Input, Button, Alert } from '../components/ui/UI'
import './Auth.css'

export default function Login() {
  const [form, setForm] = useState({ correo: '', contraseña: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const { data } = await loginUsuario(form)
      // Fetch full user object to get _id (needed for ownership checks)
      let me = null
      try {
        const usersRes = await getUsuarios()
        me = usersRes.data.usuariosList?.find(u => u.correo === form.correo) || null
      } catch {
        // fallback: decode _id from JWT payload
        try {
          const payload = JSON.parse(atob(data.token.split('.')[1]))
          me = { _id: payload.id, correo: form.correo }
        } catch {
          me = { correo: form.correo }
        }
      }
      login(data.token, me)
      navigate('/')
    } catch (err) {
      setError(err.response?.data?.message || 'Correo o contraseña incorrectos')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page page-enter">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-icon">✦</span>
          <h1 className="auth-title">Bienvenido de nuevo</h1>
          <p className="auth-sub">Inicia sesión para acceder a tu cuenta</p>
        </div>

        {error && <Alert type="error">{error}</Alert>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <Input
            label="Correo electrónico"
            type="email"
            name="correo"
            value={form.correo}
            onChange={handleChange}
            placeholder="tu@correo.com"
            required
          />
          <Input
            label="Contraseña"
            type="password"
            name="contraseña"
            value={form.contraseña}
            onChange={handleChange}
            placeholder="••••••••"
            required
          />
          <Button type="submit" loading={loading} size="lg" style={{ width: '100%', marginTop: 8 }}>
            Iniciar sesión
          </Button>
        </form>

        <p className="auth-footer">
          ¿No tienes cuenta?{' '}
          <Link to="/registro" className="auth-link">Regístrate gratis</Link>
        </p>
      </div>
    </div>
  )
}
