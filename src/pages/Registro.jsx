import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { registrarUsuario } from '../services/api'
import { Input, Button, Alert } from '../components/ui/UI'
import './Auth.css'

export default function Registro() {
  const [form, setForm] = useState({ nombre: '', correo: '', edad: '', contraseña: '' })
  const [error, setError] = useState('')
  const [success, setSuccess] = useState(false)
  const [loading, setLoading] = useState(false)
  const navigate = useNavigate()

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await registrarUsuario(form)
      setSuccess(true)
      setTimeout(() => navigate('/login'), 1500)
    } catch (err) {
      setError(err.response?.data?.message || 'Error al registrar el usuario')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page page-enter">
      <div className="auth-card">
        <div className="auth-header">
          <span className="auth-icon">🍴</span>
          <h1 className="auth-title">Crear cuenta</h1>
          <p className="auth-sub">Únete a nuestra comunidad de cocineros</p>
        </div>

        {error && <Alert type="error">{error}</Alert>}
        {success && <Alert type="success">¡Cuenta creada! Redirigiendo…</Alert>}

        <form className="auth-form" onSubmit={handleSubmit}>
          <Input label="Nombre completo" name="nombre" value={form.nombre} onChange={handleChange} placeholder="Juan Pérez" required />
          <Input label="Correo electrónico" type="email" name="correo" value={form.correo} onChange={handleChange} placeholder="tu@correo.com" required />
          <Input label="Edad" type="number" name="edad" value={form.edad} onChange={handleChange} placeholder="25" min="1" max="120" required />
          <Input label="Contraseña" type="password" name="contraseña" value={form.contraseña} onChange={handleChange} placeholder="Mín. 6 caracteres" required minLength={6} />
          <Button type="submit" loading={loading} size="lg" style={{ width: '100%', marginTop: 8 }}>
            Crear cuenta
          </Button>
        </form>

        <p className="auth-footer">
          ¿Ya tienes cuenta?{' '}
          <Link to="/login" className="auth-link">Inicia sesión</Link>
        </p>
      </div>
    </div>
  )
}
