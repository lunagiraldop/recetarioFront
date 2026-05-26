import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import {
  getReceta, getCategorias, getValoracionesPorReceta,
  guardarValoracion, getPromedio
} from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Button, Stars, Alert, EmptyState } from '../components/ui/UI'
import './RecetaDetalle.css'

const DIF_CLASS = { 'Fácil': 'easy', 'Media': 'medium', 'Difícil': 'hard' }

export default function RecetaDetalle() {
  const { id } = useParams()
  const { isAuth, usuario } = useAuth()
  const navigate = useNavigate()
  const [receta, setReceta] = useState(null)
  const [categoria, setCategoria] = useState(null)
  const [valoraciones, setValoraciones] = useState([])
  const [promedio, setPromedio] = useState(null)
  const [loading, setLoading] = useState(true)
  const [form, setForm] = useState({ calificacion: 5, comentario: '' })
  const [sending, setSending] = useState(false)
  const [valMsg, setValMsg] = useState('')

  useEffect(() => {
    setLoading(true)
    Promise.all([
      getReceta(id),
      getCategorias(),
      getValoracionesPorReceta(id).catch(() => ({ data: { valoraciones: [] } })),
      getPromedio(id).catch(() => ({ data: null })),
    ]).then(([rRes, cRes, vRes, pRes]) => {
      const r = rRes.data.receta
      setReceta(r)
      const cats = cRes.data.categorias || []
      setCategoria(cats.find(c => c._id === r.categoria_id) || null)
      setValoraciones(vRes.data.valoraciones || [])
      if (pRes.data?.valoracion_promedio != null) setPromedio(pRes.data)
      setLoading(false)
    }).catch(() => { navigate('/recetas') })
  }, [id])

  const handleValoracion = async (e) => {
    e.preventDefault()
    setSending(true)
    try {
      await guardarValoracion({ ...form, receta_id: id, usuario_id: usuario._id })
      setValMsg('¡Valoración enviada! Gracias.')
      const vRes = await getValoracionesPorReceta(id).catch(() => ({ data: { valoraciones: [] } }))
      setValoraciones(vRes.data.valoraciones || [])
      const pRes = await getPromedio(id).catch(() => ({ data: null }))
      if (pRes.data?.valoracion_promedio != null) setPromedio(pRes.data)
      setForm({ calificacion: 5, comentario: '' })
    } catch {
      setValMsg('Error al enviar la valoración')
    } finally {
      setSending(false)
    }
  }

  if (loading) return <div className="spinner" />

  const ing = receta.ingredientes?.split(',').map(i => i.trim()).filter(Boolean) || []

  return (
    <div className="detalle-page page-enter">
      <div className="detalle-inner">
        {/* Breadcrumb */}
        <nav className="breadcrumb">
          <Link to="/recetas">Recetas</Link>
          <span>›</span>
          <span>{receta.nombre}</span>
        </nav>

        <div className="detalle-grid">
          {/* Main */}
          <article className="detalle-main">
            <div className="detalle-badges">
              <span className={`dif-badge dif-${DIF_CLASS[receta.dificultad]}`}>{receta.dificultad}</span>
              {categoria && <span className="cat-badge">{categoria.nombre}</span>}
            </div>

            <h1 className="detalle-title">{receta.nombre}</h1>

            {promedio && (
              <div className="detalle-rating">
                <Stars value={promedio.valoracion_promedio} />
                <span className="rating-num">{promedio.valoracion_promedio.toFixed(1)}</span>
                <span className="rating-count">({promedio.total_valoraciones} valoraciones)</span>
              </div>
            )}

            <div className="detalle-meta-row">
              <div className="meta-item">
                <span className="meta-icon">⏱</span>
                <div>
                  <span className="meta-label">Tiempo</span>
                  <strong className="meta-val">{receta.tiempoPreparacion} min</strong>
                </div>
              </div>
              <div className="meta-item">
                <span className="meta-icon">📊</span>
                <div>
                  <span className="meta-label">Dificultad</span>
                  <strong className="meta-val">{receta.dificultad}</strong>
                </div>
              </div>
              <div className="meta-item">
                <span className="meta-icon">🏷</span>
                <div>
                  <span className="meta-label">Categoría</span>
                  <strong className="meta-val">{categoria?.nombre || '—'}</strong>
                </div>
              </div>
            </div>

            <section className="detalle-section">
              <h2 className="section-h">Ingredientes</h2>
              {ing.length > 1 ? (
                <ul className="ing-list">
                  {ing.map((i, idx) => <li key={idx}>{i}</li>)}
                </ul>
              ) : (
                <p className="ing-text">{receta.ingredientes}</p>
              )}
            </section>

            {/* {isAuth && (
              <div className="detalle-edit-actions">
                <Link to={`/recetas/${id}/editar`} className="btn btn-secondary btn-sm">✏️ Editar receta</Link>
              </div>
            )} */}
          </article>

          {/* Sidebar: valoraciones */}
          <aside className="detalle-sidebar">
            <div className="val-box">
              <h3 className="val-title">Valoraciones</h3>

              {isAuth && (
                <form className="val-form" onSubmit={handleValoracion}>
                  <div className="val-stars-select">
                    {[1,2,3,4,5].map(n => (
                      <button
                        key={n} type="button"
                        className={`star-btn ${form.calificacion >= n ? 'active' : ''}`}
                        onClick={() => setForm(f => ({ ...f, calificacion: n }))}
                      >★</button>
                    ))}
                  </div>
                  <textarea
                    className="val-comment"
                    placeholder="Escribe tu comentario (opcional)"
                    value={form.comentario}
                    onChange={e => setForm(f => ({ ...f, comentario: e.target.value }))}
                    rows={3}
                  />
                  {valMsg && <Alert type={valMsg.includes('Error') ? 'error' : 'success'}>{valMsg}</Alert>}
                  <Button type="submit" loading={sending} size="sm" style={{ alignSelf: 'flex-end' }}>
                    Publicar valoración
                  </Button>
                </form>
              )}

              <div className="val-list">
                {valoraciones.length === 0 ? (
                  <EmptyState icon="💬" title="Sin valoraciones aún" subtitle="Sé el primero en valorar esta receta" />
                ) : (
                  valoraciones.map(v => (
                    <div key={v._id} className="val-item">
                      <div className="val-item-header">
                        <Stars value={v.calificacion} />
                        <span className="val-score">{v.calificacion}/5</span>
                      </div>
                      {v.comentario && <p className="val-comment-text">{v.comentario}</p>}
                    </div>
                  ))
                )}
              </div>
            </div>
          </aside>
        </div>
      </div>
    </div>
  )
}
