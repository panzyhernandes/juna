type Choice = { label: string; next?: string }
type DialogueLine = { text: string; choices: readonly Choice[] }

export type Npc = {
  id: string
  name: string
  role: string
  x: number
  y: number
  colors: { hair: string; skin: string; outfit: string; accent: string }
  dialogue: Readonly<Record<string, DialogueLine>> & { start: DialogueLine }
}

const goodbye = { label: 'Até logo!' }

export const plazaNpc: Npc = {
  id: 'flora',
  name: 'Flora',
  role: 'Guia da praça',
  x: 818, y: 645,
  colors: { hair: '#643d81', skin: '#bd7e58', outfit: '#5aa79a', accent: '#f5cb6b' },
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
    id: 'lina', name: 'Lina', role: 'Estilista', x: 256, y: 141,
    colors: { hair: '#622f46', skin: '#edb289', outfit: '#ce6d99', accent: '#ffeabd' },
    dialogue: {
      start: { text: 'Entre! Estou preparando uma vitrine inspirada nas árvores da praça.', choices: [{ label: 'Qual é a ideia da coleção?', next: 'collection' }, goodbye] },
      collection: { text: 'Misturar formas de pétalas com tecidos leves. Quero que as roupas pareçam se mexer até no cabide.', choices: [goodbye] },
    },
  },
  beauty: {
    id: 'maya', name: 'Maya', role: 'Maquiadora', x: 256, y: 141,
    colors: { hair: '#332951', skin: '#975735', outfit: '#9772ce', accent: '#ffc8e3' },
    dialogue: {
      start: { text: 'Oi! Estou testando cores que mudam de aparência conforme a luz.', choices: [{ label: 'Qual é a sua favorita?', next: 'light' }, goodbye] },
      light: { text: 'O lilás. Perto da janela fica suave; sob a luminária da bancada ele brilha.', choices: [goodbye] },
    },
  },
  accessories: {
    id: 'iris', name: 'Íris', role: 'Designer de acessórios', x: 256, y: 141,
    colors: { hair: '#ac572f', skin: '#f1c09c', outfit: '#bf7854', accent: '#9de3d5' },
    dialogue: {
      start: { text: 'Reparou nos pingentes da vitrine? Cada um tem o desenho de um lugar do bairro.', choices: [{ label: 'Qual é o da praça?', next: 'charm' }, goodbye] },
      charm: { text: 'É a gotinha azul. Usei a fonte como inspiração, com um círculo para lembrar a borda de pedra.', choices: [goodbye] },
    },
  },
  atelier: {
    id: 'noa', name: 'Noa', role: 'Costureiro', x: 256, y: 141,
    colors: { hair: '#425668', skin: '#dca46f', outfit: '#507ead', accent: '#f2bb64' },
    dialogue: {
      start: { text: 'Pode entrar! No ateliê, uma ideia começa no papel antes de virar roupa.', choices: [{ label: 'Como você escolhe o tecido?', next: 'fabric' }, goodbye] },
      fabric: { text: 'Primeiro observo como ele cai. O desenho pode ser o mesmo, mas cada tecido muda o movimento da peça.', choices: [goodbye] },
    },
  },
  cafe: {
    id: 'cora', name: 'Cora', role: 'Barista', x: 256, y: 141,
    colors: { hair: '#895743', skin: '#b67a62', outfit: '#5b9275', accent: '#ffd89a' },
    dialogue: {
      start: { text: 'Bem-vinda! A casa está com cheiro de casca de laranja e canela hoje.', choices: [{ label: 'O que está preparando?', next: 'coffee' }, goodbye] },
      coffee: { text: 'Uma receita da minha avó. Ela sempre dizia para mexer só depois de tirar a panela do fogo.', choices: [goodbye] },
    },
  },
} satisfies Record<string, Npc>
