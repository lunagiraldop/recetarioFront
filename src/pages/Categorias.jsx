import { useEffect, useState } from 'react'
import { getCategorias, guardarCategoria, editarCategoria, eliminarCategoria } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Button, Input, Modal, Alert, EmptyState } from '../components/ui/UI'
import './Categorias.css'

// Clave en localStorage: "mis_categorias_<userId>" → array de IDs creados por ese usuario
const getMisCats = (userId) => {
  try { return JSON.parse(localStorage.getItem(`mis_categorias_${userId}`) || '[]') }
  catch { return [] }
}
const addMisCat = (userId, id) => {
  const prev = getMisCats(userId)
  localStorage.setItem(`mis_categorias_${userId}`, JSON.stringify([...prev, id]))
}
const removeMisCat = (userId, id) => {
  const prev = getMisCats(userId)
  localStorage.setItem(`mis_categorias_${userId}`, JSON.stringify(prev.filter(x => x !== id)))
}

export default function Categorias() {
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading] = useState(true)
  const [modal, setModal] = useState(null) // null | 'create' | { ...cat }
  const [form, setForm] = useState({ nombre: '' })
  const [saving, setSaving] = useState(false)
  const [error, setError] = useState('')
  const [deleteModal, setDeleteModal] = useState(null)
  const { isAuth, usuario } = useAuth()

  const esMia = (catId) => isAuth && usuario?._id && getMisCats(usuario._id).includes(catId)

  const load = () => {
    setLoading(true)
    getCategorias()
      .then(r => setCategorias(r.data.categorias || []))
      .catch(() => setCategorias([]))
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const openCreate = () => { setForm({ nombre: '' }); setError(''); setModal('create') }
  const openEdit = (cat) => { setForm({ nombre: cat.nombre }); setError(''); setModal(cat) }

  const handleSave = async (e) => {
    e.preventDefault()
    if (!form.nombre.trim()) return setError('El nombre es requerido')
    setSaving(true)
    try {
      if (modal === 'create') {
        const res = await guardarCategoria(form)
        const newId = res.data.categoria?._id
        if (newId && usuario?._id) addMisCat(usuario._id, newId)
      } else {
        await editarCategoria(modal._id, form)
      }
      load()
      setModal(null)
    } catch (err) {
      setError(err.response?.data?.message || 'Error al guardar')
    } finally {
      setSaving(false)
    }
  }

  const handleDelete = async (id) => {
    try {
      await eliminarCategoria(id)
      if (usuario?._id) removeMisCat(usuario._id, id)
      setCategorias(prev => prev.filter(c => c._id !== id))
      setDeleteModal(null)
    } catch {
      alert('Error al eliminar la categoría')
    }
  }

  const ICONS = ['🍰', '🥤', '🥗', '🍜', '🍳', '🍔', '🍝', '🍲', '🧁', '🥘']

  return (
    <div className="categorias-page page-enter">
      <div className="categorias-header">
        <div>
          <h1 className="page-title">Categorías</h1>
          <p className="page-sub">Organiza las recetas por tipo de comida</p>
        </div>
        {isAuth && (
          <Button onClick={openCreate}>+ Nueva categoría</Button>
        )}
      </div>

      {loading ? (
        <div className="cats-skeleton-grid">
          {[1,2,3,4,5,6].map(n => <div key={n} className="cat-skeleton-block" />)}
        </div>
      ) : categorias.length === 0 ? (
        <EmptyState icon="🏷" title="Sin categorías" subtitle="Crea la primera categoría" />
      ) : (
        <div className="cats-full-grid">
          {categorias.map((cat, i) => (
            <div key={cat._id} className={`cat-block ${esMia(cat._id) ? 'cat-block-own' : ''}`}>
              <span className="cat-block-icon">{ICONS[i % ICONS.length]}</span>
              <h3 className="cat-block-name">{cat.nombre}</h3>
              {esMia(cat._id) && (
                <span className="cat-owner-badge">Creada por ti</span>
              )}
              {esMia(cat._id) && (
                <div className="cat-block-actions">
                  <button className="cat-action-btn" onClick={() => openEdit(cat)}>Editar</button>
                  <button className="cat-action-btn danger" onClick={() => setDeleteModal(cat)}>Eliminar</button>
                </div>
              )}
            </div>
          ))}
        </div>
      )}

      {/* Create/Edit Modal */}
      <Modal
        open={!!modal}
        onClose={() => setModal(null)}
        title={modal === 'create' ? 'Nueva categoría' : 'Editar categoría'}
      >
        <form onSubmit={handleSave} style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          <Input
            label="Nombre de la categoría"
            value={form.nombre}
            onChange={e => setForm({ nombre: e.target.value })}
            placeholder="Ej: Postres, Sopas, Bebidas"
            autoFocus
            required
          />
          {error && <Alert type="error">{error}</Alert>}
          <div style={{ display: 'flex', gap: 10, justifyContent: 'flex-end' }}>
            <Button type="button" variant="secondary" onClick={() => setModal(null)}>Cancelar</Button>
            <Button type="submit" loading={saving}>
              {modal === 'create' ? 'Crear' : 'Guardar'}
            </Button>
          </div>
        </form>
      </Modal>

      {/* Delete Modal */}
      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Eliminar categoría">
        <p style={{ marginBottom: 20, color: 'var(--ink-light)' }}>
          ¿Eliminar la categoría <strong>{deleteModal?.nombre}</strong>?
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={() => setDeleteModal(null)}>Cancelar</Button>
          <Button variant="danger" onClick={() => handleDelete(deleteModal._id)}>Eliminar</Button>
        </div>
      </Modal>
    </div>
  )
}
