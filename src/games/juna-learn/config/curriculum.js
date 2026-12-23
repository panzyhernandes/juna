/** @typedef {{ type: 'choice', junaSays?: string, prompt: string, options: string[], answer: number }} ChoiceExercise */
/** @typedef {{ type: 'order', junaSays?: string, prompt: string, words: string[], answer: string[] }} OrderExercise */
/** @typedef {{ type: 'type', junaSays?: string, prompt: string, answer: string, alts?: string[] }} TypeExercise */
/** @typedef {ChoiceExercise | OrderExercise | TypeExercise} Exercise */
/** @typedef {{ id: string, title: string, exercises: Exercise[] }} Lesson */
/** @typedef {{ id: string, title: string, eyebrow: string, lessons: Lesson[] }} Unit */

/** @type {Unit[]} */
export const units = [
  {
    id: 'unit-hello',
    eyebrow: 'Unidade 1',
    title: 'Se apresentar',
    lessons: [
      {
        id: 'intro-1',
        title: 'Oi!',
        exercises: [
          {
            junaSays: 'Oi! Eu sou a Juna. Vamos começar dizendo olá em inglês?',
            type: 'choice',
            prompt: 'Qual é a tradução de "olá"?',
            options: ['Hello', 'Goodbye', 'Thanks'],
            answer: 0,
          },
          {
            junaSays: 'Agora escreva do seu jeito — letras maiúsculas ou minúsculas tudo bem.',
            type: 'type',
            prompt: 'Digite como se diz "olá" em inglês.',
            answer: 'Hello',
          },
          {
            type: 'order',
            prompt: 'Complete a frase que eu falo quando chego:',
            junaSays: 'Hello! I am happy to see you.',
            words: ['Hello', '!'],
            answer: ['Hello', '!'],
          },
        ],
      },
      {
        id: 'intro-2',
        title: 'Bom dia',
        exercises: [
          {
            junaSays: 'De manhã a gente usa outra saudação. Escuta só:',
            type: 'choice',
            prompt: '"Bom dia" em inglês é…',
            options: ['Good night', 'Good morning', 'Good afternoon'],
            answer: 1,
          },
          {
            type: 'type',
            prompt: 'Digite "bom dia" em inglês.',
            answer: 'Good morning',
            alts: ['good morning'],
          },
          {
            type: 'order',
            prompt: 'Monte a saudação da manhã:',
            words: ['morning', 'Good'],
            answer: ['Good', 'morning'],
          },
        ],
      },
      {
        id: 'intro-3',
        title: 'Meu nome',
        exercises: [
          {
            junaSays: 'Para se apresentar, diga seu nome. Assim eu me apresento:',
            type: 'order',
            prompt: 'Arraste as palavras na ordem certa:',
            words: ['Juna', 'is', 'My', 'name'],
            answer: ['My', 'name', 'is', 'Juna'],
          },
          {
            type: 'type',
            prompt: 'Digite: "Meu nome é Juna" em inglês.',
            answer: 'My name is Juna',
            alts: ["my name is juna"],
          },
          {
            type: 'choice',
            prompt: 'Na frase "My name is…", a palavra "name" significa…',
            options: ['nome', 'idade', 'cidade'],
            answer: 0,
          },
        ],
      },
      {
        id: 'intro-4',
        title: 'Qual seu nome?',
        exercises: [
          {
            junaSays: 'Depois de falar seu nome, você pode perguntar o nome da outra pessoa.',
            type: 'choice',
            prompt: 'Como perguntar "Qual é o seu nome?"',
            options: ["What's your name?", 'How old are you?', 'Where are you?'],
            answer: 0,
          },
          {
            type: 'type',
            prompt: 'Digite a pergunta: Qual é o seu nome?',
            answer: "What's your name?",
            alts: ['What is your name?', "what's your name?", 'what is your name?'],
          },
          {
            type: 'order',
            prompt: 'Monte a pergunta:',
            words: ['name?', 'your', "What's"],
            answer: ["What's", 'your', 'name?'],
          },
        ],
      },
      {
        id: 'intro-5',
        title: 'Prazer',
        exercises: [
          {
            junaSays: 'Quando conhecemos alguém novo, falamos que é um prazer.',
            type: 'choice',
            prompt: '"Nice to meet you" significa…',
            options: ['Prazer em conhecer você', 'Até logo', 'Com licença'],
            answer: 0,
          },
          {
            type: 'order',
            prompt: 'Monte a frase de prazer:',
            words: ['you', 'meet', 'Nice', 'to'],
            answer: ['Nice', 'to', 'meet', 'you'],
          },
          {
            type: 'type',
            prompt: 'Digite: Prazer em conhecer você.',
            answer: 'Nice to meet you',
            alts: ['nice to meet you'],
          },
        ],
      },
      {
        id: 'intro-6',
        title: 'E você?',
        exercises: [
          {
            junaSays: 'Às vezes a gente responde e devolve a pergunta. Tipo assim:',
            type: 'order',
            prompt: 'Complete: "I am fine. And you?"',
            words: ['you?', 'And'],
            answer: ['And', 'you?'],
          },
          {
            type: 'type',
            prompt: 'Digite só a pergunta curta: "E você?"',
            answer: 'And you?',
            alts: ['and you?'],
          },
          {
            type: 'choice',
            prompt: '"And you?" é usado para…',
            options: ['Devolver a mesma pergunta', 'Dizer tchau', 'Pedir comida'],
            answer: 0,
          },
        ],
      },
      {
        id: 'intro-7',
        title: 'De onde sou',
        exercises: [
          {
            junaSays: 'Eu sou do Brasil! Vou te mostrar como dizer isso em inglês.',
            type: 'choice',
            prompt: '"I am from Brazil" quer dizer…',
            options: ['Eu sou do Brasil', 'Eu moro na praia', 'Eu falo francês'],
            answer: 0,
          },
          {
            type: 'order',
            prompt: 'Monte a frase:',
            words: ['Brazil', 'from', 'am', 'I'],
            answer: ['I', 'am', 'from', 'Brazil'],
          },
          {
            type: 'type',
            prompt: 'Digite: Eu sou do Brasil.',
            answer: 'I am from Brazil',
            alts: ["I'm from Brazil", 'i am from brazil', "i'm from brazil"],
          },
        ],
      },
      {
        id: 'intro-8',
        title: 'Como vai?',
        exercises: [
          {
            junaSays: 'Essa pergunta é super comum quando a gente encontra um amigo.',
            type: 'choice',
            prompt: 'Como perguntar "Como vai?"',
            options: ['How are you?', 'What is your name?', 'See you later'],
            answer: 0,
          },
          {
            type: 'type',
            prompt: 'Digite: Como vai?',
            answer: 'How are you?',
            alts: ['How are you', 'how are you?', 'how are you'],
          },
          {
            type: 'order',
            prompt: 'Monte a pergunta:',
            words: ['you?', 'are', 'How'],
            answer: ['How', 'are', 'you?'],
          },
        ],
      },
      {
        id: 'intro-9',
        title: 'Estou bem',
        exercises: [
          {
            junaSays: 'Quando alguém pergunta como você está, responda assim:',
            type: 'order',
            prompt: 'Monte a resposta educada:',
            words: ['thanks', "I'm", 'fine,'],
            answer: ["I'm", 'fine,', 'thanks'],
          },
          {
            type: 'type',
            prompt: 'Digite: Estou bem, obrigada.',
            answer: "I'm fine, thanks",
            alts: ['I am fine, thanks', "I'm fine thanks", 'i am fine, thanks'],
          },
          {
            type: 'choice',
            prompt: '"Thanks" significa…',
            options: ['Obrigada', 'Por favor', 'Desculpe'],
            answer: 0,
          },
        ],
      },
      {
        id: 'intro-10',
        title: 'Apresentação',
        exercises: [
          {
            junaSays: 'Último passo! Vamos juntar tudo numa mini apresentação.',
            type: 'order',
            prompt: 'Monte: Olá, meu nome é Juna.',
            words: ['Juna.', 'name', 'Hello,', 'my', 'is'],
            answer: ['Hello,', 'my', 'name', 'is', 'Juna.'],
          },
          {
            type: 'type',
            prompt: 'Digite a frase completa: Olá, meu nome é Juna.',
            answer: 'Hello, my name is Juna.',
            alts: ['Hello my name is Juna', 'hello, my name is juna.'],
          },
          {
            junaSays: 'Você mandou bem! Na próxima unidade a gente fala de moda.',
            type: 'choice',
            prompt: 'Para se despedir, o mais comum é…',
            options: ['Goodbye', 'Good morning', 'My name is'],
            answer: 0,
          },
        ],
      },
    ],
  },
  {
    id: 'unit-fashion',
    eyebrow: 'Unidade 2',
    title: 'Moda JUNA',
    lessons: [
      {
        id: 'fashion-1',
        title: 'Roupas',
        exercises: [
          { junaSays: 'Na loja JUNA temos peças lindas. Vamos ao vocabulário!', type: 'choice', prompt: '"Shirt" é…', options: ['Calça', 'Camisa', 'Sapato'], answer: 1 },
          { type: 'type', prompt: 'Digite a palavra em inglês para "camisa".', answer: 'shirt' },
          { type: 'order', prompt: 'Monte: "I like this dress"', words: ['dress', 'I', 'this', 'like'], answer: ['I', 'like', 'this', 'dress'] },
        ],
      },
      {
        id: 'fashion-2',
        title: 'Cores',
        exercises: [
          { type: 'choice', prompt: '"Purple" é a cor…', options: ['Roxa', 'Verde', 'Laranja'], answer: 0 },
          { type: 'type', prompt: 'Digite a cor "dourado" em inglês.', answer: 'gold', alts: ['Gold'] },
          { type: 'order', prompt: 'Monte: "blue eyes"', words: ['eyes', 'blue'], answer: ['blue', 'eyes'] },
        ],
      },
      {
        id: 'fashion-3',
        title: 'Na praça',
        exercises: [
          { junaSays: 'Lembra da Juna City? Vamos praticar um pouco lá em inglês.', type: 'choice', prompt: '"City" significa…', options: ['Cidade', 'Cinema', 'Círculo'], answer: 0 },
          { type: 'order', prompt: 'Monte: "let us go"', words: ['go', 'let', 'us'], answer: ['let', 'us', 'go'] },
          { type: 'type', prompt: 'Digite: bonito.', answer: 'beautiful', alts: ['Beautiful'] },
        ],
      },
    ],
  },
]

export const learnRewards = {
  phases: units.reduce((sum, unit) => sum + unit.lessons.length, 0),
  coins: units.reduce((sum, unit) => sum + unit.lessons.length, 0) * 8,
}

export function allLessons() {
  return units.flatMap((unit) => unit.lessons.map((lesson) => ({ ...lesson, unitId: unit.id, unitTitle: unit.title })))
}

export function lessonById(id) {
  return allLessons().find((lesson) => lesson.id === id) ?? null
}

export function nextLessonId(completedIds) {
  const done = new Set(completedIds)
  const lesson = allLessons().find((item) => !done.has(item.id))
  return lesson?.id ?? null
}