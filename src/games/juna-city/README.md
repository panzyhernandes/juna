# Juna City — Praça Central e interações

A praça abre em `/game/juna-city`, pelo catálogo de Games. A página carrega sob demanda e o Phaser só é importado quando o canvas é montado.

- `config/plaza.ts`: grade de 32 px, ponto inicial, edifícios, portas e áreas sólidas.
- `config/interiors.ts`: planta, cores, móveis e colisões dos cinco estabelecimentos.
- `config/npcs.ts`: posições, papéis e diálogos dos seis NPCs, todos com sprites em `juna-city-personagens/`.
- `config/assets.ts`: URLs dos PNGs originais sob `public/assets/game/juna city/`. Os arquivos usados precisam acompanhar o módulo no deploy. A prévia do catálogo é a arte de referência da praça; não carrega o demo.
- `scenes/`: a praça é suspensa ao entrar em um interior e reativada na posição exata ao sair. As cenas compartilham física, câmera e profundidade em `WorldScene.ts`.
- `systems/`: movimento cardinal, seleção por proximidade e estado dos diálogos. Regras de moeda e compra não fazem parte deste módulo.
- `engine/mount.ts`: criação, redimensionamento e destruição da instância do Phaser.

Clique ou dê foco ao jogo com Tab e use WASD ou setas. Pressione E ou Espaço quando aparecer uma ação, e Esc para fechar uma conversa. Na tela de toque, use o joystick e o botão de ação. Fashion, Beauty, Accessories, Atelier e Cafeteria são visitáveis; a área residencial permanece cenário. Compras, missões, inventário e integração com a plataforma ainda não fazem parte desta etapa.

```sh
npm run typecheck:juna-city
node --test src/games/juna-city/foundation.test.js src/games/juna-city/interaction.test.js
npm run build
```
