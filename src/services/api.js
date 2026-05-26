import axios from 'axios'

const api = axios.create({
  baseURL: '/api',
})

api.interceptors.request.use(cfg => {
  const token = localStorage.getItem('token')
  if (token) cfg.headers.Authorization = `Bearer ${token}`
  return cfg
})

// ── Usuarios ──────────────────────────────────────────────
export const registrarUsuario = (data) => api.post('/save-usuario', data)
export const loginUsuario = (data) => api.post('/login', data)
export const getUsuario = (id) => api.get(`/usuario/${id}`)
export const getUsuarios = () => api.get('/usuarios')
export const editarUsuario = (id, data) => api.put(`/edit-usuario/${id}`, data)
export const eliminarUsuario = (id) => api.delete(`/delete-usuario/${id}`)

// ── Categorías ────────────────────────────────────────────
export const getCategorias = () => api.get('/categorias')
export const getCategoria = (id) => api.get(`/categoria/${id}`)
export const guardarCategoria = (data) => api.post('/save-categoria', data)
export const editarCategoria = (id, data) => api.put(`/edit-categoria/${id}`, data)
export const eliminarCategoria = (id) => api.delete(`/delete-categoria/${id}`)

// ── Recetas ───────────────────────────────────────────────
export const getRecetas = () => api.get('/recetas')
export const getReceta = (id) => api.get(`/receta/${id}`)
export const getRecetasByIngredientes = (ingredientes) =>
  api.get('/receta-ingredientes', { params: { ingredientes } })
export const getRecetasByCategoria = (categoria_id) =>
  api.get('/receta-categoria', { params: { categoria_id } })
export const guardarReceta = (data) => api.post('/save-receta', data)
export const editarReceta = (id, data) => api.put(`/edit-receta/${id}`, data)
export const eliminarReceta = (id) => api.delete(`/delete-receta/${id}`)

// ── Valoraciones ──────────────────────────────────────────
export const getValoraciones = () => api.get('/valoraciones')
export const getValoracionesPorReceta = (id) => api.get(`/valoraciones-receta/${id}`)
export const getValoracionesPorUsuario = (id) => api.get(`/valoraciones-usuario/${id}`)
export const guardarValoracion = (data) => api.post('/save-valoracion', data)
export const editarValoracion = (id, data) => api.put(`/edit-valoracion/${id}`, data)
export const eliminarValoracion = (id) => api.delete(`/delete-valoracion/${id}`)

// ── Estadísticas ──────────────────────────────────────────
export const getPromedio = (id) => api.get(`/valoraciones-promedio/${id}`)
export const getTopRecetas = () => api.get('/topRecetas')

export default api
