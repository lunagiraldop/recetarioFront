import { Link, useNavigate, useLocation } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import './Navbar.css'

export default function Navbar() {
  const { isAuth, usuario, logout } = useAuth()
  const navigate = useNavigate()
  const location = useLocation()

  const handleLogout = () => {
    logout()
    navigate('/login')
  }

  const isActive = (path) => location.pathname === path || location.pathname.startsWith(path + '/')

  return (
    <header className="navbar">
      <div className="navbar-inner">
        <Link to="/" className="navbar-brand">
          <span className="brand-icon">✦</span>
          <span className="brand-name">Recetario</span>
        </Link>

        <nav className="navbar-links">
          <Link to="/recetas" className={isActive('/recetas') ? 'nav-link active' : 'nav-link'}>
            Recetas
          </Link>
          <Link to="/categorias" className={isActive('/categorias') ? 'nav-link active' : 'nav-link'}>
            Categorías
          </Link>
          <Link to="/estadisticas" className={isActive('/estadisticas') ? 'nav-link active' : 'nav-link'}>
            Estadísticas
          </Link>
          {isAuth && (
            <Link to="/mis-valoraciones" className={isActive('/mis-valoraciones') ? 'nav-link active' : 'nav-link'}>
              Mis valoraciones
            </Link>
          )}
        </nav>

        <div className="navbar-actions">
          {isAuth ? (
            <>
              <span className="navbar-user">Hola, {usuario?.nombre?.split(' ')[0]}</span>
              <button className="btn-outline-sm" onClick={handleLogout}>Salir</button>
            </>
          ) : (
            <>
              <Link to="/login" className="btn-outline-sm">Ingresar</Link>
              <Link to="/registro" className="btn-primary-sm">Registrarse</Link>
            </>
          )}
        </div>
      </div>
    </header>
  )
}
