import type { NpcSpriteKey } from './assets'

type Choice = { label: string; next?: string }
type DialogueLine = { text: string; choices: readonly Choice[] }

export type Npc = {
  id: string
  name: string
  role: string
  x: number
  y: number
  sprite?: NpcSpriteKey
  colors?: { hair: string; skin: string; outfit: string; accent: string }
  dialogue: Readonly<Record<string, DialogueLine>> & { start: DialogueLine }
}

const goodbye = { label: 'Até logo!' }

export const plazaNpc: Npc = {
  id: 'luna',
  name: 'Luna',
  role: 'Guia da praça',
  sprite: 'luna',
  x: 818,
  y: 645,
  dialogue: {
    start: {
      text: 'Bem-vinda à Praça Central! Se quiser conhecer o bairro, posso indicar por onde começar.',
      choices: [{ label: 'Onde ficam as lojas?', next: 'shops' }, { label: 'Onde posso descansar?', next: 'cafe' }, goodbye],
    },
    shops: { text: 'Siga para o norte, passando pela fonte. Lá ficam a Fashion, a Beauty, a Accessories e o Ateliê.', choices: [goodbye] },
    cafe: { text: 'A cafeteria fica a sudoeste da fonte. A porta fica voltada para a calçada.', choices: [goodbye] },
  },
}

export const shopNpcs = {
  fashion: {
    id: 'yara', name: 'Yara', role: 'Estilista', sprite: 'yara', x: 256, y: 141,
    dialogue: {
      start: { text: 'Entre! Estou preparando uma vitrine inspirada nas árvores da praça.', choices: [{ label: 'Qual é a ideia da coleção?', next: 'collection' }, goodbye] },
      collection: { text: 'Misturar formas de pétalas com tecidos leves. Quero que as roupas pareçam se mexer até no cabide.', choices: [goodbye] },
    },
  },
  beauty: {
    id: 'mei', name: 'Mei', role: 'Maquiadora', sprite: 'mei', x: 256, y: 141,
    dialogue: {
      start: { text: 'Oi! Estou testando cores que mudam de aparência conforme a luz.', choices: [{ label: 'Qual é a sua favorita?', next: 'light' }, goodbye] },
      light: { text: 'O lilás. Perto da janela fica suave; sob a luminária da bancada ele brilha.', choices: [goodbye] },
    },
  },
  accessories: {
    id: 'nico', name: 'Nico', role: 'Designer de tênis', sprite: 'nico', x: 256, y: 141,
    dialogue: {
      start: { text: 'Reparou nos tênis da vitrine? Cada par lembra um canto diferente do bairro.', choices: [{ label: 'Qual é o da praça?', next: 'pair' }, goodbye] },
      pair: { text: 'O lilás com solado claro. Usei a fonte como inspiração para o detalhe lateral.', choices: [goodbye] },
    },
  },
  atelier: {
    id: 'celina', name: 'Celina', role: 'Costureira', sprite: 'celina', x: 256, y: 141,
    dialogue: {
      start: { text: 'Pode entrar! No ateliê, uma ideia começa no papel antes de virar roupa.', choices: [{ label: 'Como você escolhe o tecido?', next: 'fabric' }, goodbye] },
      fabric: { text: 'Primeiro observo como ele cai. O desenho pode ser o mesmo, mas cada tecido muda o movimento da peça.', choices: [goodbye] },
    },
  },
  cafe: {
    id: 'davi', name: 'Davi', role: 'Barista', sprite: 'davi', x: 256, y: 141,
    dialogue: {
      start: { text: 'Bem-vinda! A casa está com cheiro de casca de laranja e canela hoje.', choices: [{ label: 'O que está preparando?', next: 'coffee' }, goodbye] },
      coffee: { text: 'Uma receita da minha avó. Ela sempre dizia para mexer só depois de tirar a panela do fogo.', choices: [goodbye] },
    },
  },
} satisfies Record<string, Npc>