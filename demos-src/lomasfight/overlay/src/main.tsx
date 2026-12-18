import './services/api'
import { createRoot } from 'react-dom/client'
import { MemoryRouter, Navigate, Route, Routes, useNavigate } from 'react-router-dom'
import './index.css'
import './demo.css'
import { AdminRoutes } from './features/admin/routes/AdminRoutes'
import { entrarComo } from './services/api'

// Reemplaza al login real: la demo nunca pide credenciales.
function DemoLogin() {
  const navigate = useNavigate()
  const entrar = (rol: 'admin' | 'profesor') => {
    entrarComo(rol)
    navigate(rol === 'admin' ? '/admin' : '/admin/estados-alumnos')
  }
  return (
    <main className="demo-login">
      <h1>¿Con qué rol querés entrar?</h1>
      <p>Cada persona ve solo lo que necesita para su trabajo.</p>
      <div>
        <button onClick={() => entrar('admin')}>Administrador</button>
        <button onClick={() => entrar('profesor')}>Profesor</button>
      </div>
    </main>
  )
}

const embebida = window.self !== window.top
if (!embebida) document.documentElement.classList.add('demo-suelta')

createRoot(document.getElementById('root')!).render(
  <>
    <MemoryRouter initialEntries={['/admin']}>
      <Routes>
        <Route path="/admin/*" element={<AdminRoutes />} />
        <Route path="/login" element={<DemoLogin />} />
        <Route path="*" element={<Navigate to="/admin" replace />} />
      </Routes>
    </MemoryRouter>
    {!embebida && (
      <div className="demo-barra">
        <span>Demo con datos ficticios</span>
        <a href="../../index.html#casos">Volver a Tucoding</a>
      </div>
    )}
  </>,
)
