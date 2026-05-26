import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getValoracionesPorUsuario, getRecetas, eliminarValoracion } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Stars, Button, Modal, EmptyState } from '../components/ui/UI'
import './MisValoraciones.css'

export default function MisValoraciones() {
  const { usuario } = useAuth()
  const [valoraciones, setValoraciones] = useState([])
  const [recetas, setRecetas] = useState([])
  const [loading, setLoading] = useState(true)
  const [deleteModal, setDeleteModal] = useState(null)

  useEffect(() => {
    if (!usuario?._id) { setLoading(false); return }
    Promise.all([
      getValoracionesPorUsuario(usuario._id).catch(() => ({ data: { valoraciones: [] } })),
      getRecetas().catch(() => ({ data: { recetasList: [] } })),
    ]).then(([vRes, rRes]) => {
      setValoraciones(vRes.data.valoraciones || [])
      setRecetas(rRes.data.recetasList || [])
      setLoading(false)
    })
  }, [usuario])

  const handleDelete = async (id) => {
    try {
      await eliminarValoracion(id)
      setValoraciones(prev => prev.filter(v => v._id !== id))
      setDeleteModal(null)
    } catch {
      alert('Error al eliminar la valoración')
    }
  }

  const getRecetaNombre = (receta_id) => {
    if (receta_id?._id) return receta_id.nombre || receta_id._id
    const rec = recetas.find(r => r._id === receta_id)
    return rec?.nombre || receta_id
  }

  const getRecetaId = (receta_id) => receta_id?._id || receta_id

  if (loading) return <div className="spinner" />

  return (
    <div className="misval-page page-enter">
      <div className="misval-inner">
        <h1 className="page-title">Mis valoraciones</h1>
        <p className="page-sub">{valoraciones.length} valoraciones publicadas</p>

        {valoraciones.length === 0 ? (
          <div style={{ marginTop: 40 }}>
            <EmptyState
              icon="⭐"
              title="Aún no has valorado ninguna receta"
              subtitle="Explora las recetas y deja tu opinión"
            />
            <div style={{ textAlign: 'center', marginTop: 20 }}>
              <Link to="/recetas" className="btn btn-primary btn-md">Explorar recetas</Link>
            </div>
          </div>
        ) : (
          <div className="val-grid">
            {valoraciones.map(v => (
              <div key={v._id} className="val-card">
                <div className="val-card-top">
                  <Stars value={v.calificacion} />
                  <span className="val-card-score">{v.calificacion}/5</span>
                </div>
                <Link to={`/recetas/${getRecetaId(v.receta_id)}`} className="val-card-receta">
                  {getRecetaNombre(v.receta_id)}
                </Link>
                {v.comentario && <p className="val-card-comentario">"{v.comentario}"</p>}
                <div className="val-card-actions">
                  <Button variant="ghost" size="sm" onClick={() => setDeleteModal(v)}>
                    🗑 Eliminar
                  </Button>
                </div>
              </div>
            ))}
          </div>
        )}

        <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Eliminar valoración">
          <p style={{ marginBottom: 20, color: 'var(--ink-light)' }}>
            ¿Eliminar esta valoración? No se podrá recuperar.
          </p>
          <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
            <Button variant="secondary" onClick={() => setDeleteModal(null)}>Cancelar</Button>
            <Button variant="danger" onClick={() => handleDelete(deleteModal._id)}>Eliminar</Button>
          </div>
        </Modal>
      </div>
    </div>
  )
}
