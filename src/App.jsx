import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header'
import { MobileDock } from './components/MobileDock'
import { Footer } from './components/Footer'
import { CartDrawer } from './components/CartDrawer'
import { Toast } from './components/Toast'
import { Home } from './pages/Home'
import { Jogo } from './pages/Jogo'
import { Colaboradoras } from './pages/Colaboradoras'
import { Conta } from './pages/Conta'
import { Perfil } from './pages/Perfil'
import { DevAvatar } from './pages/DevAvatar'

const DevJoystick = import.meta.env.DEV ? lazy(() => import('./pages/DevJoystick')) : null

function ScrollToHash() {
  const { pathname, hash } = useLocation()

  useEffect(() => {
    if (!hash) {
      window.scrollTo(0, 0)
      return
    }
    const target = document.getElementById(hash.slice(1))
    if (target) target.scrollIntoView()
  }, [pathname, hash])

  return null
}

export function App() {
  const { pathname } = useLocation()

  useEffect(() => {
    const titles = {
      '/jogar': 'JUNA | Jogar',
      '/colaboradoras': 'JUNA | Colaboradoras',
      '/conta': 'JUNA | Conta',
      '/perfil': 'JUNA | Perfil',
      '/dev/avatar': 'JUNA | Dev avatar',
      '/dev/joystick': 'JUNA | Joystick analógico'
    }
    document.title = titles[pathname] ?? 'JUNA | Lentes de anime'
  }, [pathname])

  return (
    <>
      <ScrollToHash />
      <Header />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/jogar" element={<Jogo />} />
        <Route path="/colaboradoras" element={<Colaboradoras />} />
        <Route path="/conta" element={<Conta />} />
        <Route path="/perfil" element={<Perfil />} />
        {import.meta.env.DEV ? <Route path="/dev/avatar" element={<DevAvatar />} /> : null}
        {DevJoystick && (
          <Route path="/dev/joystick" element={
            <Suspense fallback={<p role="status">Carregando demonstração…</p>}>
              <DevJoystick />
            </Suspense>
          } />
        )}
        <Route path="/pages/perfil/colaboradoras" element={<Navigate to="/colaboradoras" replace />} />
        <Route path="/pages/perfil/colaboradoras.html" element={<Navigate to="/colaboradoras" replace />} />
        <Route path="/game.html" element={<Navigate to={{ pathname: '/', hash: '#game' }} replace />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <MobileDock />
      <Footer />
      <CartDrawer />
      <Toast />
    </>
  )
}
