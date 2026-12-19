import { useEffect, useMemo, useRef, useState } from 'react'
import { Navigate } from 'react-router-dom'
import { api } from '../api'
import { cutById, formatCoins, hairById, lensById, wardrobeById } from '../data/catalog'
import { useCart } from '../cart/CartContext'
import { AvatarBuilder } from '../components/AvatarBuilder'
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

function initial(name) {
  return (name || 'J').trim().charAt(0).toUpperCase()
}

function readImage(file, maxSide = 1200) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => {
      const img = new Image()
      img.onload = () => {
        const scale = Math.min(1, maxSide / Math.max(img.width, img.height))
        const width = Math.max(1, Math.round(img.width * scale))
        const height = Math.max(1, Math.round(img.height * scale))
        const canvas = document.createElement('canvas')
        canvas.width = width
        canvas.height = height
        const context = canvas.getContext('2d')
        context.drawImage(img, 0, 0, width, height)
        resolve(canvas.toDataURL('image/jpeg', 0.82))
      }
      img.onerror = () => reject(new Error('Não deu para ler essa foto.'))
      img.src = String(reader.result)
    }
    reader.onerror = () => reject(new Error('Não deu para ler essa foto.'))
    reader.readAsDataURL(file)
  })
}

export function Perfil() {
  const { user, saldo, purchases, logout, loadPurchases, refreshUser } = useCart()
  const [tab, setTab] = useState('posts')
  const [posts, setPosts] = useState(null)
  const [editing, setEditing] = useState(false)
  const [draftName, setDraftName] = useState('')
  const [draftBio, setDraftBio] = useState('')
  const [draftAvatar, setDraftAvatar] = useState('')
  const [postCaption, setPostCaption] = useState('')
  const [postImage, setPostImage] = useState('')
  const [activePost, setActivePost] = useState(null)
  const [editCaption, setEditCaption] = useState('')
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const avatarInput = useRef(null)
  const postInput = useRef(null)

  useEffect(() => {
    if (!user) return undefined
    loadPurchases().catch(() => setError('Não deu para carregar a coleção.'))
    api('/profile/posts')
      .then((rows) => setPosts(rows))
      .catch(() => setError('Não deu para carregar as publicações.'))
    return undefined
  }, [user, loadPurchases])

  useEffect(() => {
    if (!user) return
    setDraftName(user.name)
    setDraftBio(user.bio || '')
    setDraftAvatar(user.avatar || '')
  }, [user])

  const collection = useMemo(() => ownedItems(purchases), [purchases])
  const ownedIds = useMemo(
    () => new Set(collection.map((item) => item.product_id)),
    [collection]
  )

  if (!user) return <Navigate to="/conta" replace />

  async function saveAvatarOutfit(outfit) {
    setBusy(true)
    setError('')
    try {
      await refreshUser({ avatar_outfit: outfit })
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function saveProfile(event) {
    event.preventDefault()
    setBusy(true)
    setError('')
    try {
      await refreshUser({
        name: draftName.trim(),
        bio: draftBio.trim(),
        avatar: draftAvatar
      })
      setEditing(false)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function removeAvatar() {
    setDraftAvatar('')
    if (!editing) {
      setBusy(true)
      setError('')
      try {
        await refreshUser({ avatar: '' })
      } catch (err) {
        setError(err.message)
      } finally {
        setBusy(false)
      }
    }
  }

  async function onAvatarFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      const data = await readImage(file, 640)
      setDraftAvatar(data)
      if (!editing) {
        await refreshUser({ avatar: data })
      }
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function onPostFile(event) {
    const file = event.target.files?.[0]
    event.target.value = ''
    if (!file) return
    setBusy(true)
    setError('')
    try {
      setPostImage(await readImage(file, 1400))
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function publishPost(event) {
    event.preventDefault()
    if (!postImage) {
      setError('Escolha uma foto para publicar.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const created = await api('/profile/posts', {
        method: 'POST',
        body: { image: postImage, caption: postCaption.trim() }
      })
      setPosts((current) => [created, ...(current || [])])
      setPostCaption('')
      setPostImage('')
      setTab('posts')
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function saveCaption(event) {
    event.preventDefault()
    if (!activePost) return
    setBusy(true)
    setError('')
    try {
      const updated = await api(`/profile/posts/${activePost.id}`, {
        method: 'PATCH',
        body: { caption: editCaption.trim() }
      })
      setPosts((current) => (current || []).map((row) => (row.id === updated.id ? updated : row)))
      setActivePost(updated)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  async function removePost() {
    if (!activePost) return
    setBusy(true)
    setError('')
    try {
      await api(`/profile/posts/${activePost.id}`, { method: 'DELETE' })
      setPosts((current) => (current || []).filter((row) => row.id !== activePost.id))
      setActivePost(null)
    } catch (err) {
      setError(err.message)
    } finally {
      setBusy(false)
    }
  }

  const avatar = editing ? draftAvatar : (user.avatar || draftAvatar)

  return (
    <main className="perfil">
      <p className="eyebrow">PERFIL</p>
      <header className="perfil-header">
        <button
          type="button"
          className="perfil-avatar"
          onClick={() => avatarInput.current?.click()}
          aria-label="Trocar foto do perfil"
        >
          {avatar ? <img src={avatar} alt="" /> : <span>{initial(user.name)}</span>}
        </button>
        <input ref={avatarInput} type="file" accept="image/*" hidden onChange={onAvatarFile} />
        <div className="perfil-meta">
          <div className="perfil-title-row">
            <h1>{user.name}</h1>
            <button type="button" className="ghost-button perfil-edit" onClick={() => setEditing((open) => !open)}>
              {editing ? 'Fechar' : 'Editar perfil'}
            </button>
          </div>
          <p className="perfil-email">{user.email}</p>
          <ul className="perfil-stats">
            <li><strong>{posts?.length ?? 0}</strong> publicações</li>
            <li><strong>{collection.length}</strong> coleção</li>
            <li><strong>{saldo}</strong> moedas</li>
          </ul>
          <p className="perfil-bio">{user.bio?.trim() || 'Conte quem você é, seus animes favoritos e como usa as lentes.'}</p>
          <div className="perfil-actions">
            <button type="button" className="ghost-button" onClick={logout}>Sair</button>
            {avatar ? <button type="button" className="perfil-link" onClick={removeAvatar}>Remover foto</button> : null}
          </div>
        </div>
      </header>

      {editing ? (
        <form className="perfil-form" onSubmit={saveProfile}>
          <label>
            Nome
            <input value={draftName} onChange={(event) => setDraftName(event.target.value)} maxLength={60} required />
          </label>
          <label>
            Bio
            <textarea
              value={draftBio}
              onChange={(event) => setDraftBio(event.target.value)}
              maxLength={280}
              rows={4}
              placeholder="Texto do perfil, como nas redes."
            />
          </label>
          <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Salvando…' : 'Salvar perfil'}</button>
        </form>
      ) : null}

      <div className="perfil-tabs" role="tablist" aria-label="Seções do perfil">
        <button type="button" role="tab" aria-selected={tab === 'posts'} className={tab === 'posts' ? 'is-active' : ''} onClick={() => setTab('posts')}>Publicações</button>
        <button type="button" role="tab" aria-selected={tab === 'avatar'} className={tab === 'avatar' ? 'is-active' : ''} onClick={() => setTab('avatar')}>Avatar</button>
        <button type="button" role="tab" aria-selected={tab === 'colecao'} className={tab === 'colecao' ? 'is-active' : ''} onClick={() => setTab('colecao')}>Coleção</button>
        <button type="button" role="tab" aria-selected={tab === 'compras'} className={tab === 'compras' ? 'is-active' : ''} onClick={() => setTab('compras')}>Compras</button>
      </div>

      {tab === 'posts' ? (
        <section className="perfil-panel">
          <form className="perfil-compose" onSubmit={publishPost}>
            <button type="button" className="perfil-upload" onClick={() => postInput.current?.click()}>
              {postImage ? <img src={postImage} alt="" /> : 'Escolher foto'}
            </button>
            <input ref={postInput} type="file" accept="image/*" hidden onChange={onPostFile} />
            <label>
              Legenda
              <textarea
                value={postCaption}
                onChange={(event) => setPostCaption(event.target.value)}
                maxLength={500}
                rows={3}
                placeholder="Escreva sobre o look, o cosplay ou o dia."
              />
            </label>
            <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Publicando…' : 'Publicar'}</button>
          </form>
          {posts === null ? (
            <p className="perfil-lead">Carregando as publicações.</p>
          ) : posts.length === 0 ? (
            <p className="perfil-lead">Nenhuma foto ainda. Publique o primeiro look da JUNA.</p>
          ) : (
            <div className="perfil-grid">
              {posts.map((post) => (
                <button
                  type="button"
                  key={post.id}
                  className="perfil-tile"
                  onClick={() => { setActivePost(post); setEditCaption(post.caption || '') }}
                >
                  <img src={post.image} alt={post.caption || 'Publicação'} />
                </button>
              ))}
            </div>
          )}
        </section>
      ) : null}

      {tab === 'avatar' ? (
        <section className="perfil-panel">
          <AvatarBuilder
            ownedIds={ownedIds}
            savedOutfit={user.avatar_outfit}
            busy={busy}
            onSave={saveAvatarOutfit}
          />
        </section>
      ) : null}

      {tab === 'colecao' ? (
        <section className="perfil-panel">
          {purchases === null ? (
            <p className="perfil-lead">Carregando a coleção.</p>
          ) : collection.length === 0 ? (
            <p className="perfil-lead">Nenhuma lente ainda. As compras da sacola entram aqui.</p>
          ) : (
            <div className="owned">
              {collection.map((item) => {
                const piece = wardrobeById(item.product_id)
                const lens = lensById(item.product_id)
                const hair = hairById(item.product_id)
                const cut = cutById(item.product_id)
                return (
                  <article key={item.product_id}>
                    <div className="owned-visual">
                      {piece ? <img className="owned-piece" src={piece.image} alt="" /> : lens ? <LensGraphic lens={lens} /> : <HairSwatch hair={hair} cut={cut} />}
                    </div>
                    <strong>{item.name}</strong>
                  </article>
                )
              })}
            </div>
          )}
        </section>
      ) : null}

      {tab === 'compras' ? (
        <section className="perfil-panel">
          {purchases === null ? (
            <p className="perfil-lead">Carregando as compras.</p>
          ) : purchases.length === 0 ? (
            <p className="perfil-lead">Nenhuma compra ainda. As moedas do jogo pagam a sacola.</p>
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
        </section>
      ) : null}

      {activePost ? (
        <div className="perfil-modal-backdrop" role="presentation" onClick={() => setActivePost(null)}>
          <div className="perfil-modal" role="dialog" aria-modal="true" onClick={(event) => event.stopPropagation()}>
            <img src={activePost.image} alt="" />
            <form onSubmit={saveCaption}>
              <label>
                Legenda
                <textarea value={editCaption} onChange={(event) => setEditCaption(event.target.value)} maxLength={500} rows={4} />
              </label>
              <div className="perfil-modal-actions">
                <button className="primary-button" type="submit" disabled={busy}>{busy ? 'Salvando…' : 'Salvar texto'}</button>
                <button type="button" className="ghost-button" onClick={removePost} disabled={busy}>Apagar foto</button>
                <button type="button" className="perfil-link" onClick={() => setActivePost(null)}>Fechar</button>
              </div>
            </form>
          </div>
        </div>
      ) : null}

      {error ? <p className="perfil-error">{error}</p> : null}
    </main>
  )
}