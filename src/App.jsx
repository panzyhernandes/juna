import { lazy, Suspense, useEffect } from 'react'
import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { Header } from './components/Header'
import { MobileDock } from './components/MobileDock'
import { Footer } from './components/Footer'
import { CartDrawer } from './components/CartDrawer'
import { Toast } from './components/Toast'
import { Home } from './pages/Home'
import { Store, StoreTryOn } from './pages/Store'
import { Game } from './pages/Game'
import { games } from './game/library'
import { JUNA_CITY_PATH } from './games/juna-city/config/route'
import { JUNA_LEARN_PATH } from './games/juna-learn/config/route'
import { Info } from './pages/Info'
import { Colaboradoras } from './pages/Colaboradoras'
import { Conta } from './pages/Conta'
import { Perfil } from './pages/Perfil'
import { DevAvatar } from './pages/DevAvatar'
import { collections } from './data/catalog'
import { legacyHomeDestination } from './routes/legacy'

const JunaCity = lazy(() => import('./games/juna-city'))
const JunaLearn = lazy(() => import('./games/juna-learn'))
const DevJoystick = import.meta.env.DEV ? lazy(() => import('./pages/DevJoystick')) : null
const collectionIds = collections.map(({ id }) => id)

function LegacyRoute({ to }) {
  const { search, hash } = useLocation()
  return <Navigate to={{ pathname: to, search, hash }} replace />
}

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
  const { pathname, hash } = useLocation()
  const legacyHome = pathname === '/' && legacyHomeDestination(hash, collectionIds)

  useEffect(() => {
    const titles = {
      '/jogar': 'JUNA | Jogar',
      '/store': 'JUNA | Store',
      '/store/provador': 'JUNA | Provador',
      '/game': 'JUNA | Games',
      [JUNA_CITY_PATH]: 'JUNA | Juna City',
      [JUNA_LEARN_PATH]: 'JUNA | Juna Learn',
      '/profile': 'JUNA | Perfil',
      '/colaboradoras': 'JUNA | Colaboradoras',
      '/conta': 'JUNA | Conta',
      '/perfil': 'JUNA | Perfil',
      '/termos': 'JUNA | Termos de uso',
      '/privacidade': 'JUNA | Privacidade',
      '/dev/avatar': 'JUNA | Dev avatar',
      '/dev/joystick': 'JUNA | Joystick analógico'
    }
    const game = games.find((entry) => entry.path === pathname)
    document.title = game ? `JUNA | ${game.name}` : titles[pathname] ?? 'JUNA | Jogue e personalize'
  }, [pathname])

  return (
    <>
      <ScrollToHash />
      <Header />
      <Routes>
        <Route path="/" element={legacyHome ? <Navigate to={legacyHome} replace /> : <Home />} />
        <Route path="/store" element={<Store />} />
        <Route path="/store/provador" element={<StoreTryOn />} />
        <Route path="/game" element={<Game />} />
        <Route path={JUNA_CITY_PATH} element={
          <Suspense fallback={<p role="status">Carregando Juna City…</p>}>
            <JunaCity />
          </Suspense>
        } />
        <Route path={JUNA_LEARN_PATH} element={
          <Suspense fallback={<p role="status">Carregando Juna Learn…</p>}>
            <JunaLearn />
          </Suspense>
        } />
        {games.map(({ path, Player }) => <Route key={path} path={path} element={<Player />} />)}
        <Route path="/jogar" element={<LegacyRoute to="/game/juna-run" />} />
        <Route path="/colaboradoras" element={<Colaboradoras />} />
        <Route path="/conta" element={<Conta />} />
        <Route path="/profile" element={<Perfil />} />
        <Route path="/perfil" element={<LegacyRoute to="/profile" />} />
        <Route path="/termos" element={<Info kind="terms" />} />
        <Route path="/privacidade" element={<Info kind="privacy" />} />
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
        <Route path="/game.html" element={<LegacyRoute to="/store/provador" />} />
        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
      <MobileDock />
      <Footer />
      <CartDrawer />
      <Toast />
    </>
  )
}
