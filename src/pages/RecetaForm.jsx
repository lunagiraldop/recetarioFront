import { useEffect, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { guardarReceta, editarReceta, getReceta, getCategorias } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Input, Select, Textarea, Button, Alert } from '../components/ui/UI'
import './RecetaForm.css'

export default function RecetaForm() {
  const { id } = useParams()
  const isEdit = !!id
  const navigate = useNavigate()
  const { usuario } = useAuth()

  const [form, setForm] = useState({
    nombre: '',
    ingredientes: '',
    tiempoPreparacion: '',
    dificultad: 'Fácil',
    categoria_id: '',
  })
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    getCategorias().then(r => setCategorias(r.data.categorias || []))
    if (isEdit) {
      getReceta(id).then(r => {
        const rec = r.data.receta
        setForm({
          nombre: rec.nombre || '',
          ingredientes: rec.ingredientes || '',
          tiempoPreparacion: rec.tiempoPreparacion || '',
          dificultad: rec.dificultad || 'Fácil',
          categoria_id: rec.categoria_id || '',
        })
      }).catch(() => navigate('/recetas'))
    }
  }, [id])

  const handleChange = e => setForm({ ...form, [e.target.name]: e.target.value })

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const payload = {
        ...form,
        tiempoPreparacion: Number(form.tiempoPreparacion),
        autor_id: usuario?._id,
      }
      if (isEdit) await editarReceta(id, payload)
      else await guardarReceta(payload)
      navigate('/recetas')
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar la receta')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="form-page page-enter">
      <div className="form-card">
        <h1 className="form-title">{isEdit ? 'Editar receta' : 'Nueva receta'}</h1>
        <p className="form-sub">{isEdit ? 'Modifica los datos de la receta' : 'Comparte tu preparación con la comunidad'}</p>

        {error && <Alert type="error">{error}</Alert>}

        <form className="receta-form" onSubmit={handleSubmit}>
          <Input
            label="Nombre de la receta"
            name="nombre"
            value={form.nombre}
            onChange={handleChange}
            placeholder="Ej: Pasta carbonara"
            required
          />

          <Textarea
            label="Ingredientes (separa con comas)"
            name="ingredientes"
            value={form.ingredientes}
            onChange={handleChange}
            placeholder="Ej: pasta, huevos, tocino, queso parmesano, pimienta negra"
            required
          />

          <div className="form-row">
            <Input
              label="Tiempo de preparación (minutos)"
              type="number"
              name="tiempoPreparacion"
              value={form.tiempoPreparacion}
              onChange={handleChange}
              placeholder="30"
              min="1"
              required
            />

            <Select
              label="Dificultad"
              name="dificultad"
              value={form.dificultad}
              onChange={handleChange}
              required
            >
              <option value="Fácil">Fácil</option>
              <option value="Media">Media</option>
              <option value="Difícil">Difícil</option>
            </Select>
          </div>

          <Select
            label="Categoría"
            name="categoria_id"
            value={form.categoria_id}
            onChange={handleChange}
            required
          >
            <option value="">Selecciona una categoría</option>
            {categorias.map(c => (
              <option key={c._id} value={c._id}>{c.nombre}</option>
            ))}
          </Select>

          <div className="form-actions">
            <Button type="button" variant="secondary" onClick={() => navigate('/recetas')}>
              Cancelar
            </Button>
            <Button type="submit" loading={loading}>
              {isEdit ? 'Guardar cambios' : 'Publicar receta'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}
