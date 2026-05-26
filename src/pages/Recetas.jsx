import { useEffect, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  getRecetas, getRecetasByIngredientes, getRecetasByCategoria,
  getCategorias, eliminarReceta
} from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Button, Badge, EmptyState, Modal } from '../components/ui/UI'
import './Recetas.css'

const DIF_CLASS = { 'Fácil': 'easy', 'Media': 'medium', 'Difícil': 'hard' }

export default function Recetas() {
  const [recetas, setRecetas] = useState([])
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [catFilter, setCatFilter] = useState('')
  const [deleteModal, setDeleteModal] = useState(null)
  const { isAuth, usuario } = useAuth()
  const [searchParams, setSearchParams] = useSearchParams()

  useEffect(() => {
    const cat = searchParams.get('categoria') || ''
    setCatFilter(cat)
    load(cat)
    getCategorias().then(r => setCategorias(r.data.categorias || []))
  }, [])

  const load = async (cat = catFilter) => {
    setLoading(true)
    try {
      let res
      if (cat) res = await getRecetasByCategoria(cat)
      else res = await getRecetas()
      setRecetas(res.data.recetasList || res.data.recetas || [])
    } catch {
      setRecetas([])
    } finally {
      setLoading(false)
    }
  }

  const handleSearch = async (e) => {
    e.preventDefault()
    if (!search.trim()) return load()
    setLoading(true)
    try {
      const res = await getRecetasByIngredientes(search)
      setRecetas(res.data.recetas || [])
    } catch {
      setRecetas([])
    } finally {
      setLoading(false)
    }
  }

  const handleCatFilter = (id) => {
    const newCat = id === catFilter ? '' : id
    setCatFilter(newCat)
    if (newCat) setSearchParams({ categoria: newCat })
    else setSearchParams({})
    setSearch('')
    load(newCat)
  }

  const handleDelete = async (id) => {
    try {
      await eliminarReceta(id)
      setRecetas(prev => prev.filter(r => r._id !== id))
      setDeleteModal(null)
    } catch {
      alert('Error al eliminar la receta')
    }
  }

  return (
    <div className="recetas-page page-enter">
      <div className="recetas-header">
        <div>
          <h1 className="page-title">Recetas</h1>
          <p className="page-sub">{recetas.length} preparaciones encontradas</p>
        </div>
        {isAuth && (
          <Link to="/recetas/nueva" className="btn btn-primary btn-md">+ Nueva receta</Link>
        )}
      </div>

      {/* Filters */}
      <div className="filters-bar">
        <form className="search-form" onSubmit={handleSearch}>
          <input
            className="search-input"
            placeholder="Buscar por ingredientes (ej: pollo, tomate)"
            value={search}
            onChange={e => setSearch(e.target.value)}
          />
          <button type="submit" className="search-btn">Buscar</button>
          {(search || catFilter) && (
            <button type="button" className="clear-btn" onClick={() => { setSearch(''); setCatFilter(''); setSearchParams({}); load('') }}>
              Limpiar
            </button>
          )}
        </form>

        <div className="cat-filters">
          {categorias.map(c => (
            <button
              key={c._id}
              className={`cat-filter-btn ${catFilter === c._id ? 'active' : ''}`}
              onClick={() => handleCatFilter(c._id)}
            >
              {c.nombre}
            </button>
          ))}
        </div>
      </div>

      {/* Grid */}
      {loading ? (
        <div className="grid-skeleton">
          {[1,2,3,4,5,6].map(n => <div key={n} className="skeleton-card" />)}
        </div>
      ) : recetas.length === 0 ? (
        <EmptyState icon="🔍" title="No se encontraron recetas" subtitle="Intenta con otros ingredientes o categorías" />
      ) : (
        <div className="recetas-grid-full">
          {recetas.map(r => {
            const cat = categorias.find(c => c._id === r.categoria_id)
            return (
              <div key={r._id} className="recipe-card">
                <div className="recipe-card-top">
                  <span className={`dif-badge dif-${DIF_CLASS[r.dificultad]}`}>{r.dificultad}</span>
                  <span className="recipe-time">⏱ {r.tiempoPreparacion} min</span>
                </div>
                <h3 className="recipe-card-name">{r.nombre}</h3>
                {cat && <span className="recipe-cat-tag">{cat.nombre}</span>}
                <p className="recipe-card-ing">{r.ingredientes?.slice(0, 100)}{r.ingredientes?.length > 100 ? '…' : ''}</p>
                <div className="recipe-card-actions">
                  <Link to={`/recetas/${r._id}`} className="btn btn-secondary btn-sm">Ver receta</Link>
                  {isAuth && usuario?._id && r.autor_id === usuario._id && (
                    <>
                      <Link to={`/recetas/${r._id}/editar`} className="btn btn-ghost btn-sm">Editar</Link>
                      <button className="btn btn-danger btn-sm" onClick={() => setDeleteModal(r)}>Eliminar</button>
                    </>
                  )}
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* Delete confirmation */}
      <Modal open={!!deleteModal} onClose={() => setDeleteModal(null)} title="Eliminar receta">
        <p style={{ marginBottom: 20, color: 'var(--ink-light)' }}>
          ¿Estás seguro de que quieres eliminar <strong>{deleteModal?.nombre}</strong>? Esta acción no se puede deshacer.
        </p>
        <div style={{ display: 'flex', gap: 12, justifyContent: 'flex-end' }}>
          <Button variant="secondary" onClick={() => setDeleteModal(null)}>Cancelar</Button>
          <Button variant="danger" onClick={() => handleDelete(deleteModal._id)}>Sí, eliminar</Button>
        </div>
      </Modal>
    </div>
  )
}
