import { Routes, Route, Navigate } from 'react-router-dom'
import { AuthProvider, useAuth } from './context/AuthContext'
import Navbar from './components/layout/Navbar'
import Home from './pages/Home'
import Login from './pages/Login'
import Registro from './pages/Registro'
import Recetas from './pages/Recetas'
import RecetaDetalle from './pages/RecetaDetalle'
import RecetaForm from './pages/RecetaForm'
import Categorias from './pages/Categorias'
import Estadisticas from './pages/Estadisticas'
import MisValoraciones from './pages/MisValoraciones'

function PrivateRoute({ children }) {
  const { isAuth } = useAuth()
  return isAuth ? children : <Navigate to="/login" replace />
}

function AppRoutes() {
  return (
    <>
      <Navbar />
      <main>
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/login" element={<Login />} />
          <Route path="/registro" element={<Registro />} />
          <Route path="/recetas" element={<Recetas />} />
          <Route path="/recetas/:id" element={<RecetaDetalle />} />
          <Route path="/recetas/nueva" element={<PrivateRoute><RecetaForm /></PrivateRoute>} />
          <Route path="/recetas/:id/editar" element={<PrivateRoute><RecetaForm /></PrivateRoute>} />
          <Route path="/categorias" element={<Categorias />} />
          <Route path="/estadisticas" element={<Estadisticas />} />
          <Route path="/mis-valoraciones" element={<PrivateRoute><MisValoraciones /></PrivateRoute>} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </main>
    </>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppRoutes />
    </AuthProvider>
  )
}
