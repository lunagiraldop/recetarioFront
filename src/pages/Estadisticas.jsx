import { useEffect, useState } from 'react'
import { getTopRecetas, getRecetas, getValoraciones } from '../services/api'
import { Stars, EmptyState } from '../components/ui/UI'
import { Link } from 'react-router-dom'
import './Estadisticas.css'

export default function Estadisticas() {
  const [topRecetas, setTopRecetas] = useState([])
  const [recetas, setRecetas] = useState([])
  const [valoraciones, setValoraciones] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      getTopRecetas().catch(() => ({ data: { recetas: [] } })),
      getRecetas().catch(() => ({ data: { recetasList: [] } })),
      getValoraciones().catch(() => ({ data: { valoracionesList: [] } })),
    ]).then(([top, recs, vals]) => {
      setTopRecetas(top.data.recetas || [])
      setRecetas(recs.data.recetasList || [])
      setValoraciones(vals.data.valoracionesList || [])
      setLoading(false)
    })
  }, [])

  const totalVal = valoraciones.length
  const promedioGlobal = totalVal > 0
    ? (valoraciones.reduce((sum, v) => sum + v.calificacion, 0) / totalVal).toFixed(2)
    : 0

  const difStats = ['Fácil', 'Media', 'Difícil'].map(d => ({
    label: d,
    count: recetas.filter(r => r.dificultad === d).length
  }))

  const maxDif = Math.max(...difStats.map(d => d.count), 1)

  if (loading) return <div className="spinner" />

  return (
    <div className="stats-page page-enter">
      <div className="stats-inner">
        <h1 className="page-title">Estadísticas</h1>
        <p className="page-sub">Reportes y métricas del recetario</p>

        {/* KPI cards */}
        <div className="kpi-grid">
          <div className="kpi-card">
            <span className="kpi-icon">📋</span>
            <strong className="kpi-value">{recetas.length}</strong>
            <span className="kpi-label">Recetas totales</span>
          </div>
          <div className="kpi-card">
            <span className="kpi-icon">⭐</span>
            <strong className="kpi-value">{totalVal}</strong>
            <span className="kpi-label">Valoraciones</span>
          </div>
          <div className="kpi-card accent">
            <span className="kpi-icon">📊</span>
            <strong className="kpi-value">{promedioGlobal}</strong>
            <span className="kpi-label">Promedio global</span>
          </div>
        </div>

        <div className="stats-grid">
          {/* Top 5 recetas */}
          <section className="stats-section">
            <h2 className="stats-section-title">🏆 Top 5 recetas más valoradas</h2>
            {topRecetas.length === 0 ? (
              <EmptyState icon="📈" title="Sin datos aún" subtitle="Agrega valoraciones para ver las estadísticas" />
            ) : (
              <div className="podium">
                {topRecetas.map((item, i) => {
                  const receta = recetas.find(r => r._id === item._id)
                  return (
                    <div key={item._id} className={`podium-item rank-${i + 1}`}>
                      <div className="podium-rank">
                        {i === 0 ? '🥇' : i === 1 ? '🥈' : i === 2 ? '🥉' : `#${i + 1}`}
                      </div>
                      <div className="podium-info">
                        <Link to={`/recetas/${item._id}`} className="podium-name">
                          {receta?.nombre || item._id}
                        </Link>
                        <div className="podium-rating">
                          <Stars value={item.promedio} />
                          <span className="podium-score">{item.promedio.toFixed(2)}</span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            )}
          </section>

          {/* Dificultad breakdown */}
          <section className="stats-section">
            <h2 className="stats-section-title">📊 Recetas por dificultad</h2>
            <div className="dif-chart">
              {difStats.map(d => (
                <div key={d.label} className="dif-row">
                  <span className="dif-label">{d.label}</span>
                  <div className="dif-bar-wrap">
                    <div
                      className={`dif-bar dif-bar-${d.label === 'Fácil' ? 'easy' : d.label === 'Media' ? 'medium' : 'hard'}`}
                      style={{ width: `${(d.count / maxDif) * 100}%` }}
                    />
                  </div>
                  <span className="dif-count">{d.count}</span>
                </div>
              ))}
            </div>
          </section>
        </div>
      </div>
    </div>
  )
}
