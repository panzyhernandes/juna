import { AvatarPreview } from '../AvatarPreview'
import { outfitReady } from '../../utils/avatarRender'

export function ProfileHeader({ user, saldo, postCount, itemCount, editing, onEdit, onLogout, onAvatar }) {
  const outfit = user.avatar_outfit
  const initial = user.name?.trim().charAt(0).toUpperCase() || 'J'
  return (
    <header className="perfil-header">
      <div className="perfil-avatar" aria-hidden="true">
        {outfitReady(outfit) ? <AvatarPreview outfit={outfit} /> : <span>{initial}</span>}
      </div>
      <div className="perfil-meta">
        <div className="perfil-title-row">
          <h1>{user.name}</h1>
          <button type="button" className="ghost-button perfil-edit" onClick={onEdit}>
            {editing ? 'Fechar' : 'Editar perfil'}
          </button>
        </div>
        <p className="perfil-email">{user.email}</p>
        <ul className="perfil-stats">
          <li><strong>{saldo}</strong> moedas</li>
          {itemCount != null && <li><strong>{itemCount}</strong> itens</li>}
          {postCount != null && <li><strong>{postCount}</strong> publicações</li>}
        </ul>
        {user.bio?.trim() && <p className="perfil-bio">{user.bio.trim()}</p>}
        <div className="perfil-actions">
          <button type="button" className="perfil-link" onClick={onAvatar}>
            {outfitReady(outfit) ? 'Personalizar avatar' : 'Criar avatar'}
          </button>
          <button type="button" className="ghost-button" onClick={onLogout}>Sair</button>
        </div>
      </div>
    </header>
  )
}
