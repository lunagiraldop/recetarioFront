import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { getTopRecetas, getRecetas, getCategorias } from '../services/api'
import { useAuth } from '../context/AuthContext'
import { Stars } from '../components/ui/UI'
import './Home.css'

export default function Home() {
  const { isAuth } = useAuth()
  const [topRecetas, setTopRecetas] = useState([])
  const [recetas, setRecetas] = useState([])
  const [categorias, setCategorias] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getTopRecetas().catch(() => ({ data: { recetas: [] } })),
      getRecetas().catch(() => ({ data: { recetasList: [] } })),
      getCategorias().catch(() => ({ data: { categorias: [] } })),
    ]).then(([top, recs, cats]) => {
      setTopRecetas(top.data.recetas || [])
      setRecetas(recs.data.recetasList || [])
      setCategorias(cats.data.categorias || [])
      setLoading(false)
    })
  }, [])

  const dificuladClass = { 'Fácil': 'easy', 'Media': 'medium', 'Difícil': 'hard' }
  const recientesList = recetas.slice(-6).reverse()

  return (
    <div className="home page-enter">
      {/* Hero */}
      <section className="hero">
        <div className="hero-content">
          <p className="hero-eyebrow">Plataforma de recetas</p>
          <h1 className="hero-title">
            Cocina, comparte<br />
            <em>y descubre sabores</em>
          </h1>
          <p className="hero-sub">
            Explora recetas creadas por nuestra comunidad. Guarda tus favoritas, valora las preparaciones y comparte tus propias creaciones.
          </p>
          <div className="hero-cta">
            <Link to="/recetas" className="cta-primary">Ver todas las recetas</Link>
            {!isAuth && (
              <Link to="/registro" className="cta-secondary">Unirme ahora</Link>
            )}
          </div>
        </div>
        <div className="hero-visual">
          <div className="hero-decor">
            <span>🥗</span><span>🍝</span><span>🍲</span>
            <span>🥘</span><span>🍜</span><span>🧁</span>
          </div>
        </div>
      </section>

      {/* Stats strip */}
      <section className="stats-strip">
        <div className="stat-item">
          <strong>{recetas.length}</strong>
          <span>Recetas</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <strong>{categorias.length}</strong>
          <span>Categorías</span>
        </div>
        <div className="stat-divider" />
        <div className="stat-item">
          <strong>{topRecetas.length}</strong>
          <span>Top valoradas</span>
        </div>
      </section>

      <div className="home-sections">
        {/* Categorías */}
        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Explorar por categoría</h2>
            <Link to="/categorias" className="section-link">Ver todas →</Link>
          </div>
          <div className="cats-grid">
            {loading
              ? [1,2,3,4].map(n => <div key={n} className="cat-skeleton" />)
              : categorias.slice(0, 8).map(cat => (
                <Link
                  key={cat._id}
                  to={`/recetas?categoria=${cat._id}`}
                  className="cat-chip"
                >
                  {cat.nombre}
                </Link>
              ))
            }
          </div>
        </section>

        {/* Top recetas */}
        {topRecetas.length > 0 && (
          <section className="section">
            <div className="section-header">
              <h2 className="section-title">⭐ Más valoradas</h2>
              <Link to="/estadisticas" className="section-link">Ver estadísticas →</Link>
            </div>
            <div className="top-list">
              {topRecetas.slice(0, 5).map((item, i) => (
                <div key={item._id} className="top-item">
                  <span className="top-rank">#{i + 1}</span>
                  <div className="top-info">
                    <Link to={`/recetas/${item._id}`} className="top-name">{item._id}</Link>
                    <Stars value={item.promedio} />
                  </div>
                  <span className="top-score">{(item.promedio || 0).toFixed(1)}</span>
                </div>
              ))}
            </div>
          </section>
        )}

        {/* Recetas recientes */}
        <section className="section">
          <div className="section-header">
            <h2 className="section-title">Recetas recientes</h2>
            <Link to="/recetas" className="section-link">Ver todas →</Link>
          </div>
          <div className="recetas-grid">
            {loading
              ? [1,2,3].map(n => <div key={n} className="receta-skeleton" />)
              : recientesList.map(r => (
                <Link key={r._id} to={`/recetas/${r._id}`} className="receta-card">
                  <div className="receta-card-body">
                    <div className="receta-card-meta">
                      <span className={`dif-badge dif-${dificuladClass[r.dificultad]}`}>{r.dificultad}</span>
                      <span className="receta-time">⏱ {r.tiempoPreparacion} min</span>
                    </div>
                    <h3 className="receta-card-name">{r.nombre}</h3>
                    <p className="receta-card-ing">{r.ingredientes?.slice(0, 80)}…</p>
                  </div>
                </Link>
              ))
            }
          </div>
        </section>
      </div>
    </div>
  )
}
