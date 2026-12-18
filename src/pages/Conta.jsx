import { useEffect, useRef, useState } from 'react'
import { api } from '../api'
import { cutById, formatCoins, hairById, lensById } from '../data/catalog'
import { useCart } from '../cart/CartContext'
import { HairSwatch } from '../components/HairSwatch'
import { LensGraphic } from '../components/LensGraphic'

function ownedItems(purchases) {
  const seen = new Set()
  const items = []
  ;(purchases || []).forEach((purchase) => {
    purchase.items.forEach((item) => {
      if (seen.has(item.product_id)) return
      seen.add(item.product_id)
      items.push(item)
    })
  })
  return items
}

export function Conta() {
  const { user, saldo, purchases, login, loginWithGoogle, register, logout, loadPurchases } = useCart()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const [siteKey, setSiteKey] = useState('')
  const [googleClientId, setGoogleClientId] = useState('')
  const [captchaToken, setCaptchaToken] = useState('')
  const [fax, setFax] = useState('')
  const [captchaTry, setCaptchaTry] = useState(0)
  const captchaBox = useRef(null)
  const widgetId = useRef(null)
  const googleBox = useRef(null)
  const googleEnter = useRef(null)

  useEffect(() => {
    if (!user) {
      setMode('login')
      return undefined
    }
    loadPurchases().catch(() => setError('Não deu para carregar as compras.'))
    return undefined
  }, [user, loadPurchases])

  useEffect(() => {
    api('/auth/captcha').then((data) => setSiteKey(data.siteKey || '')).catch(() => setSiteKey(''))
    api('/auth/google').then((data) => setGoogleClientId(data.clientId || '')).catch(() => setGoogleClientId(''))
  }, [])

  googleEnter.current = async (credential) => {
    setBusy(true)
    setError('')
    try {
      await loginWithGoogle(credential)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  useEffect(() => {
    if (!siteKey || user) return undefined
    let cancelled = false
    const scriptId = 'recaptcha-script'
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script')
      script.id = scriptId
      script.src = 'https://www.google.com/recaptcha/api.js?render=explicit'
      script.async = true
      document.head.appendChild(script)
    }
    const options = {
      sitekey: siteKey,
      callback: (token) => setCaptchaToken(token),
      'expired-callback': () => setCaptchaToken('')
    }
    const timer = window.setInterval(() => {
      if (cancelled || !window.grecaptcha?.render || !captchaBox.current) return
      if (captchaBox.current.querySelector('iframe')) {
        window.clearInterval(timer)
        return
      }
      window.grecaptcha.ready(() => {
        if (cancelled || !captchaBox.current || captchaBox.current.querySelector('iframe')) return
        const box = captchaBox.current
        try {
          widgetId.current = window.grecaptcha.render(box, options)
        } catch {
          box.innerHTML = ''
          const fresh = document.createElement('div')
          box.appendChild(fresh)
          widgetId.current = window.grecaptcha.render(fresh, options)
        }
        window.clearInterval(timer)
      })
    }, 200)
    return () => {
      cancelled = true
      window.clearInterval(timer)
      widgetId.current = null
      if (captchaBox.current) captchaBox.current.innerHTML = ''
    }
  }, [siteKey, user])

  useEffect(() => {
    setCaptchaToken('')
    if (widgetId.current === null || !window.grecaptcha?.reset) return
    try {
      window.grecaptcha.reset(widgetId.current)
    } catch {
      widgetId.current = null
    }
  }, [mode, captchaTry])

  useEffect(() => {
    if (!googleClientId || user) return undefined
    let cancelled = false
    const scriptId = 'google-gsi'
    if (!document.getElementById(scriptId)) {
      const script = document.createElement('script')
      script.id = scriptId
      script.src = 'https://accounts.google.com/gsi/client'
      script.async = true
      document.head.appendChild(script)
    }
    const timer = window.setInterval(() => {
      if (cancelled || !window.google?.accounts?.id || !googleBox.current) return
      window.google.accounts.id.initialize({
        client_id: googleClientId,
        callback: (response) => googleEnter.current?.(response.credential)
      })
      googleBox.current.innerHTML = ''
      window.google.accounts.id.renderButton(googleBox.current, {
        theme: 'outline',
        size: 'large',
        text: 'continue_with',
        shape: 'pill',
        locale: 'pt-BR',
        width: Math.min(Math.max(googleBox.current.clientWidth || 320, 240), 400)
      })
      window.clearInterval(timer)
    }, 200)
    return () => {
      cancelled = true
      window.clearInterval(timer)
      if (googleBox.current) googleBox.current.innerHTML = ''
    }
  }, [googleClientId, user])

  async function submit(event) {
    event.preventDefault()
    if (siteKey && !captchaToken) {
      setError('Confirme que você não é um robô.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const payload = { email, password, captcha: captchaToken, fax }
      if (mode === 'login') await login(payload)
      else await register({ ...payload, name })
      setPassword('')
      setCaptchaToken('')
    } catch (err) {
      setCaptchaToken('')
      setCaptchaTry((current) => current + 1)
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  if (user) {
    return (
      <main className="conta">
        <p className="eyebrow">CONTA</p>
        <h1>{user.name}</h1>
        <p className="conta-lead">{user.email}</p>
        <p className="conta-saldo">Saldo <strong>{formatCoins(saldo)}</strong></p>
        <button className="ghost-button" type="button" onClick={logout}>Sair</button>
        <h2>Minha coleção</h2>
        {purchases === null ? (
          <p className="conta-lead">Carregando a coleção.</p>
        ) : ownedItems(purchases).length === 0 ? (
          <p className="conta-lead">Nenhuma lente ainda. As compras da sacola entram aqui.</p>
        ) : (
          <div className="owned">
            {ownedItems(purchases).map((item) => {
              const lens = lensById(item.product_id)
              const hair = hairById(item.product_id)
              const cut = cutById(item.product_id)
              return (
                <article key={item.product_id}>
                  <div className="owned-visual">
                    {lens ? <LensGraphic lens={lens} /> : <HairSwatch hair={hair} cut={cut} />}
                  </div>
                  <strong>{item.name}</strong>
                </article>
              )
            })}
          </div>
        )}
        <h2>Compras</h2>
        {purchases === null ? (
          <p className="conta-lead">Carregando as compras.</p>
        ) : purchases.length === 0 ? (
          <p className="conta-lead">Nenhuma compra ainda. As moedas do jogo pagam a sacola.</p>
        ) : purchases.map((purchase) => (
          <article className="purchase" key={purchase.id}>
            <div>
              <strong>{formatCoins(purchase.total_coins)}</strong>
              <time dateTime={purchase.created_at}>
                {new Date(purchase.created_at).toLocaleString('pt-BR')}
              </time>
            </div>
            <ul>
              {purchase.items.map((item) => (
                <li key={`${purchase.id}-${item.product_id}`}>{item.qty} × {item.name}</li>
              ))}
            </ul>
          </article>
        ))}
        {error ? <p className="conta-error">{error}</p> : null}
      </main>
    )
  }

  return (
    <main className="conta">
      <p className="eyebrow">CONTA</p>
      <h1>{mode === 'login' ? 'Entrar' : 'Criar conta'}</h1>
      <p className="conta-lead">O saldo e as compras ficam nesta conta. Os preços continuam fictícios.</p>
      {googleClientId ? (
        <div className="conta-google">
          <div className="conta-google-button" ref={googleBox} />
          <p className="conta-or">ou</p>
        </div>
      ) : null}
      <form onSubmit={submit}>
        {mode === 'register' ? (
          <label>
            Nome
            <input value={name} onChange={(event) => setName(event.target.value)} autoComplete="name" required />
          </label>
        ) : null}
        <label>
          E-mail
          <input type="email" value={email} onChange={(event) => setEmail(event.target.value)} autoComplete="email" required />
        </label>
        <label>
          Senha
          <input type="password" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete={mode === 'login' ? 'current-password' : 'new-password'} minLength={6} required />
        </label>
        <label className="conta-fax" aria-hidden="true">
          Fax
          <input tabIndex={-1} autoComplete="off" value={fax} onChange={(event) => setFax(event.target.value)} />
        </label>
        {siteKey ? <div className="conta-captcha" ref={captchaBox} /> : null}
        {error ? <p className="conta-error">{error}</p> : null}
        <button className="primary-button" type="submit" disabled={busy}>
          {busy ? 'Um instante…' : mode === 'login' ? 'Entrar' : 'Cadastrar'}
        </button>
      </form>
      <button
        className="conta-switch"
        type="button"
        onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setError('') }}
      >
        {mode === 'login' ? 'Ainda não tem conta? Cadastre-se' : 'Já tem conta? Entrar'}
      </button>
    </main>
  )
}
