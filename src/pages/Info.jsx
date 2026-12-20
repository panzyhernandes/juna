export function Info({ kind }) {
  const terms = kind === 'terms'
  return (
    <main className="platform-page platform-info">
      <h1>{terms ? 'Termos de uso' : 'Política de privacidade'}</h1>
      {terms ? (
        <>
          <p>O Juna é uma plataforma demonstrativa de jogos, avatares e personalização. Os itens da Store são virtuais e as compras usam moedas do jogo, sem cobrança em dinheiro.</p>
          <p>Os visuais inspirados em animes não representam vínculo oficial com as obras. Os itens do provador são elementos visuais, não recomendações de lentes de contato.</p>
        </>
      ) : (
        <>
          <p>A conta guarda seu nome, e-mail, saldo, compras e as informações de perfil que você salva, como bio, avatar e publicações.</p>
          <p>Este navegador mantém dados da sessão e da sacola. O acesso à conta também pode usar o login do Google e o reCAPTCHA, quando disponíveis.</p>
        </>
      )}
    </main>
  )
}
