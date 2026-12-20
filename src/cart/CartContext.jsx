import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from 'react'
import { api, getToken, setToken } from '../api'
import { coinPrice, lineTotal, productById } from '../data/catalog'

const STORAGE_KEY = 'juna-cart'
const CartContext = createContext(null)

function loadCart() {
  try {
    const raw = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]')
    if (!Array.isArray(raw)) return []
    return raw
      .filter((item) => item && productById(item.id) && Number(item.qty) > 0)
      .map((item) => ({ id: item.id, qty: Number(item.qty) }))
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)
  const [saldo, setSaldo] = useState(0)
  const [user, setUser] = useState(null)
  const [authReady, setAuthReady] = useState(() => !getToken())
  const [purchases, setPurchases] = useState(null)
  const [open, setOpen] = useState(false)
  const [summary, setSummary] = useState(false)
  const [toast, setToast] = useState('')
  const coinWarn = useRef(0)

  useEffect(() => {
    localStorage.removeItem('juna-saldo')
  }, [])

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 2300)
    return () => window.clearTimeout(timer)
  }, [toast])

  useEffect(() => {
    if (!getToken()) return undefined
    let active = true
    api('/me')
      .then((me) => {
        if (!active) return
        setUser(me)
        setSaldo(me.coins)
        return api('/purchases')
          .then((rows) => { if (active) setPurchases(rows) })
          .catch(() => { if (active) setToast('Não deu para carregar a coleção.') })
      })
      .catch(() => {
        if (!active) return
        setToken('')
      })
      .finally(() => { if (active) setAuthReady(true) })
    return () => {
      active = false
    }
  }, [])

  const count = items.reduce((sum, item) => sum + item.qty, 0)
  const detailed = items.map((item) => {
    const product = productById(item.id)
    return { ...item, product, total: lineTotal(product.price, item.qty) }
  })
  const total = detailed.reduce((sum, item) => sum + item.total, 0)
  const coinsDue = detailed.reduce((sum, item) => sum + coinPrice(item.product.price) * item.qty, 0)

  const loadPurchases = useCallback(async () => {
    const rows = await api('/purchases')
    setPurchases(rows)
    return rows
  }, [])

  const refreshUser = useCallback(async (patch) => {
    const data = patch
      ? await api('/profile', { method: 'PATCH', body: patch })
      : await api('/me')
    setUser(data)
    setSaldo(data.coins)
    return data
  }, [])

  const value = useMemo(() => ({
    items: detailed,
    count,
    total,
    saldo,
    coinsDue,
    user,
    authReady,
    purchases,
    open,
    summary,
    toast,
    openCart() {
      setSummary(false)
      setOpen(true)
    },
    closeCart() {
      setOpen(false)
      setSummary(false)
    },
    showSummary() {
      setSummary(true)
    },
    hideSummary() {
      setSummary(false)
    },
    add(id) {
      const product = productById(id)
      if (!product) return
      setItems((current) => {
        const found = current.find((item) => item.id === id)
        if (found) {
          return current.map((item) => (item.id === id ? { ...item, qty: item.qty + 1 } : item))
        }
        return [...current, { id, qty: 1 }]
      })
      setToast(`${product.name} adicionada à sua sacola!`)
    },
    changeQty(id, qty) {
      setItems((current) => {
        if (qty < 1) return current.filter((item) => item.id !== id)
        return current.map((item) => (item.id === id ? { ...item, qty } : item))
      })
    },
    remove(id) {
      setItems((current) => current.filter((item) => item.id !== id))
    },
    async register(form) {
      const data = await api('/auth/register', { method: 'POST', body: form, token: '' })
      setToken(data.token)
      setUser(data.user)
      setSaldo(data.user.coins)
      setPurchases([])
      setToast(`Conta criada. Oi, ${data.user.name}.`)
    },
    async login(form) {
      const data = await api('/auth/login', { method: 'POST', body: form, token: '' })
      setToken(data.token)
      setUser(data.user)
      setSaldo(data.user.coins)
      setPurchases(null)
      setToast(`Oi, ${data.user.name}.`)
      const rows = await api('/purchases')
      setPurchases(rows)
    },
    async loginWithGoogle(credential) {
      const data = await api('/auth/google', { method: 'POST', body: { credential }, token: '' })
      setToken(data.token)
      setUser(data.user)
      setSaldo(data.user.coins)
      setPurchases(data.created ? [] : null)
      setToast(data.created ? `Conta criada. Oi, ${data.user.name}.` : `Oi, ${data.user.name}.`)
      if (!data.created) {
        const rows = await api('/purchases')
        setPurchases(rows)
      }
    },
    logout() {
      setToken('')
      setUser(null)
      setSaldo(0)
      setPurchases(null)
      setToast('Você saiu da conta.')
    },
    loadPurchases,
    refreshUser,
    earn(amount = 1) {
      const gain = Math.floor(amount)
      if (gain < 1) return false
      if (!user) {
        const now = Date.now()
        if (now - coinWarn.current > 2500) {
          coinWarn.current = now
          setToast('Entre para guardar as moedas no saldo.')
        }
        return false
      }
      api('/coins', { method: 'POST', body: { amount: gain } })
        .then((data) => setSaldo(data.coins))
        .catch(() => setToast('Não deu para guardar a moeda.'))
      return true
    },
    async spend(amount = 10) {
      const cost = Math.floor(amount)
      if (cost < 1) return false
      if (!user) {
        setToast('Entre para pagar as vidas com o saldo.')
        return false
      }
      if (saldo < cost) {
        setToast(`Faltam ${cost - saldo} moedas no saldo.`)
        return false
      }
      try {
        const data = await api('/coins/spend', { method: 'POST', body: { amount: cost } })
        setSaldo(data.coins)
        return true
      } catch (error) {
        setToast(error.message)
        return false
      }
    },
    async pay() {
      if (coinsDue < 1) return
      if (!user) {
        setToast('Entre para pagar com o saldo.')
        return
      }
      if (saldo < coinsDue) {
        setToast(`Faltam ${coinsDue - saldo} moedas no saldo.`)
        return
      }
      try {
        const data = await api('/purchases', {
          method: 'POST',
          body: { items: items.map((item) => ({ id: item.id, qty: item.qty })) }
        })
        setSaldo(data.coins)
        setItems([])
        setPurchases((current) => [data, ...(current || [])])
        setSummary(false)
        setOpen(false)
        setToast('A compra entrou na sua coleção.')
      } catch (error) {
        setToast(error.message)
      }
    }
  }), [detailed, count, total, saldo, coinsDue, user, authReady, purchases, open, summary, toast, items, loadPurchases, refreshUser])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('useCart precisa estar dentro de CartProvider')
  return cart
}
