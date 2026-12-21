# Juna City · Interface de jogo

Módulo React + TypeScript sobre um canvas Phaser 3. O diretório `src/` é a interface reutilizável. A cena em `demo/` usa os assets de Juna City para exercitar a integração. A entrada do build de produção é `src/index.ts`.

## Rodar a cena de desenvolvimento

Com Node 22 e npm, execute `npm ci` e `npm run dev`. Caminhe com as setas ou toque em um ponto do mapa. Aproxime-se de Lia e pressione Espaço ou toque na personagem. A conversa atualiza a missão de demonstração. Abra Missões para resgatar a recompensa. Tab e Shift+Tab navegam pelos controles, Enter ativa e Escape fecha o painel. Os dados de exemplo existem apenas na memória da demonstração e reiniciam ao atualizar a página.

## Montar sobre o Phaser existente

Copie `src/` para o projeto React ou use o módulo compilado em `dist/` com seu CSS. A aplicação deve fornecer React e React DOM. Use uma única instância estável de `bridge` por jogo. Passe o elemento `mundoRef.current` como `parent` da instância Phaser existente. Não crie outro jogo para abrir os painéis.

```tsx
<div className="jc-stage">
  <div className="jc-world" ref={mundoRef} />
  <GameHUD key={session.userId} services={junaServices} bridge={bridge} />
</div>
```

Monte a interface após a autenticação existente e desmonte-a no logout. A chave de sessão evita reaproveitar dados ou recibos entre pessoas. Mantenha o adaptador estável durante a sessão. Ao usar o JS compilado, importe também `dist/juna-ui.css`. Na integração por fonte, o componente já importa os estilos.

## Conta, compras e recompensas

Implemente `JunaServices` em `src/types.ts` com o cliente autenticado do projeto. Este pacote não pressupõe URLs, tokens ou tabelas de carteira.

- `read(signal)` consulta a sessão atual, retorna perfil, saldo, inventário, ofertas e missões. Encaminhe o AbortSignal. Ofertas, preços, progresso e elegibilidade vêm da aplicação.
- `transact({kind,id}, key)` chama a operação de compra ou resgate existente. Encaminhe a chave de idempotência ao servidor. O backend identifica o usuário pela sessão e valida oferta, saldo ou conclusão da missão. A concessão e o débito precisam de confirmação persistida no backend. Preencha `confirmed: true` e o identificador do recibo apenas após essa confirmação.
- `subscribe(invalidate)` é opcional. Use-o para mudanças na conta, retornando uma função de cancelamento. O jogo também pode emitir `bridge.emit('invalidate', undefined)` para solicitar uma nova leitura.
- Em caso de resposta incerta, a UI mantém a mesma chave para a mesma ação nesta montagem. O backend é responsável por impedir resgates repetidos entre sessões, abas e reinicializações. Uma confirmação dispara atualização da conta. Falhas de leitura mostram uma opção de tentar novamente e suspendem compras/resgates.
- O som e a preferência de movimento são configurações locais. A carteira nunca é persistida no navegador pelo HUD.

## Ponte com a cena

Crie a ponte com `createJunaBridge({district, markers, dialogue:null, mapImage})`. As coordenadas dos marcadores e do jogador são percentuais (0–100) da imagem completa do distrito. O painel emite o ID selecionado para a cena marcar o destino. A cena decide as regras de navegação.

| Evento | Quem envia | Uso |
| --- | --- | --- |
| panel | Cena | Abre um painel pelo identificador ou fecha com null |
| blocked | HUD | Suspende e restaura teclado e toque da cena durante o modal |
| waypoint | HUD | Marca o estabelecimento ou missão selecionado |
| answer | HUD | Entrega diálogo e escolha ao roteiro do NPC |
| settings | HUD | Aplica preferências de som e movimento |
| invalidate | Cena | Solicita atualização pelo serviço da conta |

Use `bridge.update` para posição, distrito e marcadores. Use `bridge.talk` para abrir uma conversa. Para ramificar, a cena pode chamar `talk` com outra fala ao receber a escolha. Registre os ouvintes ao iniciar a cena e remova-os em shutdown. O arquivo `demo/game.ts` contém um exemplo executável. A cena de demonstração serve para testar a UI e permite movimento livre.

## Componentes

`GameHUD` organiza barra superior, missão atual, navegação e modais. `PlayerProfile` e `JunaCurrency` exibem a conta. `InventoryPanel` filtra por categoria. `CityMapPanel` marca destinos, `QuestPanel` acompanha progresso e `ShopPanel` inicia compras. `DialoguePanel` apresenta escolhas, `NotificationSystem` anuncia retornos e `SettingsPanel` gerencia preferências. As exportações estão em `src/index.ts`. O CSS é limitado ao prefixo `jc-`.

## Verificação

`npm run build` valida os tipos e gera o módulo e o CSS. Para testes de navegador, execute `npx playwright install chromium` e `npm test`. Para um Chromium instalado, configure `CHROMIUM_PATH`. A suíte usa a demonstração local. Homologue o adaptador real com contas de teste da Juna antes do lançamento.
