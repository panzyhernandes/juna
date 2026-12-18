import { useEffect, useState } from 'react'
import { formatCoins } from '../data/catalog'
import { useCart } from '../cart/CartContext'

export function Conta() {
  const { user, saldo, purchases, login, register, logout, loadPurchases } = useCart()
  const [mode, setMode] = useState('login')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  useEffect(() => {
    if (!user) {
      setMode('login')
      return undefined
    }
    loadPurchases().catch(() => setError('Não deu para carregar as compras.'))
    return undefined
  }, [user, loadPurchases])

  async function submit(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      if (mode === 'login') await login({ email, password })
      else await register({ name, email, password })
      setPassword('')
    } catch (err) {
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
