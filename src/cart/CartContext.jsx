import { createContext, useContext, useEffect, useMemo, useState } from 'react'
import { coinPrice, lineTotal, productById } from '../data/catalog'

const STORAGE_KEY = 'juna-cart'
const SALDO_KEY = 'juna-saldo'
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

function loadSaldo() {
  const value = Number(localStorage.getItem(SALDO_KEY))
  if (!Number.isFinite(value) || value < 0) return 0
  return Math.floor(value)
}

export function CartProvider({ children }) {
  const [items, setItems] = useState(loadCart)
  const [saldo, setSaldo] = useState(loadSaldo)
  const [open, setOpen] = useState(false)
  const [summary, setSummary] = useState(false)
  const [toast, setToast] = useState('')

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(items))
  }, [items])

  useEffect(() => {
    localStorage.setItem(SALDO_KEY, String(saldo))
  }, [saldo])

  useEffect(() => {
    if (!toast) return undefined
    const timer = window.setTimeout(() => setToast(''), 2300)
    return () => window.clearTimeout(timer)
  }, [toast])

  const count = items.reduce((sum, item) => sum + item.qty, 0)
  const detailed = items.map((item) => {
    const product = productById(item.id)
    return { ...item, product, total: lineTotal(product.price, item.qty) }
  })
  const total = detailed.reduce((sum, item) => sum + item.total, 0)
  const coinsDue = detailed.reduce((sum, item) => sum + coinPrice(item.product.price) * item.qty, 0)

  const value = useMemo(() => ({
    items: detailed,
    count,
    total,
    saldo,
    coinsDue,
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
    earn(amount = 1) {
      const gain = Math.floor(amount)
      if (gain < 1) return
      setSaldo((current) => current + gain)
    },
    pay() {
      if (coinsDue < 1) return
      if (saldo < coinsDue) {
        setToast(`Faltam ${coinsDue - saldo} moedas no saldo.`)
        return
      }
      setSaldo((current) => current - coinsDue)
      setItems([])
      setSummary(false)
      setOpen(false)
      setToast(`Pago com ${coinsDue} moedas.`)
    }
  }), [detailed, count, total, saldo, coinsDue, open, summary, toast])

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>
}

export function useCart() {
  const cart = useContext(CartContext)
  if (!cart) throw new Error('useCart precisa estar dentro de CartProvider')
  return cart
}
