# Recetario — Frontend (React + Vite)

Frontend completo conectado al backend Express/MongoDB del recetario.

## Estructura del proyecto

```
frontend/
├── index.html
├── vite.config.js          ← proxy /api → http://localhost:3700
├── package.json
└── src/
    ├── main.jsx
    ├── App.jsx              ← rutas con react-router-dom
    ├── index.css            ← variables globales y estilos base
    ├── context/
    │   └── AuthContext.jsx  ← estado global de autenticación (token + usuario)
    ├── services/
    │   └── api.js           ← todas las llamadas al backend (axios)
    ├── components/
    │   ├── layout/
    │   │   ├── Navbar.jsx
    │   │   └── Navbar.css
    │   └── ui/
    │       ├── UI.jsx       ← Card, Button, Input, Select, Modal, Stars, etc.
    │       └── UI.css
    └── pages/
        ├── Home.jsx / Home.css
        ├── Login.jsx / Auth.css
        ├── Registro.jsx
        ├── Recetas.jsx / Recetas.css        ← lista + filtro por categoría + búsqueda por ingrediente
        ├── RecetaDetalle.jsx / RecetaDetalle.css  ← valoraciones en línea
        ├── RecetaForm.jsx / RecetaForm.css  ← crear y editar receta
        ├── Categorias.jsx / Categorias.css  ← CRUD completo
        ├── Estadisticas.jsx / Estadisticas.css   ← KPIs + top 5 + gráfica dificultad
        └── MisValoraciones.jsx / MisValoraciones.css
```

## Rutas disponibles

| Ruta | Descripción | Auth |
|------|-------------|------|
| `/` | Página principal | — |
| `/login` | Iniciar sesión | — |
| `/registro` | Crear cuenta | — |
| `/recetas` | Listado con filtros | — |
| `/recetas/:id` | Detalle + valoraciones | — |
| `/recetas/nueva` | Crear receta | ✓ |
| `/recetas/:id/editar` | Editar receta | ✓ |
| `/categorias` | Ver / gestionar categorías | — / ✓ |
| `/estadisticas` | KPIs y top recetas | — |
| `/mis-valoraciones` | Valoraciones del usuario | ✓ |

## Instalación y uso

### 1. Preparar el backend

Asegúrate de que el backend tenga CORS habilitado. Agrega esto en `backend/app.js` **antes** de las rutas:

```js
// CORS
app.use((req, res, next) => {
  res.header('Access-Control-Allow-Origin', 'http://localhost:5173');
  res.header('Access-Control-Allow-Headers', 'Content-Type, Authorization');
  res.header('Access-Control-Allow-Methods', 'GET, POST, PUT, DELETE, OPTIONS');
  if (req.method === 'OPTIONS') return res.sendStatus(200);
  next();
});
```

O instala el paquete cors:
```bash
npm install cors
```
```js
const cors = require('cors');
app.use(cors({ origin: 'http://localhost:5173' }));
```

Luego inicia el backend:
```bash
cd backend
npm start
# Servidor en http://localhost:3700
```

### 2. Instalar y ejecutar el frontend

```bash
cd frontend
npm install
npm run dev
# Disponible en http://localhost:5173
```

El proxy de Vite redirige automáticamente `/api/*` → `http://localhost:3700/api/*`.

## Tecnologías

- React 18 + Vite
- React Router DOM v6
- Axios (cliente HTTP)
- CSS puro con variables (sin frameworks de CSS)
