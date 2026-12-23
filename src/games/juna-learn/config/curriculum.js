/** @typedef {{ type: 'choice', prompt: string, options: string[], answer: number }} ChoiceExercise */
/** @typedef {{ type: 'order', prompt: string, words: string[], answer: string[] }} OrderExercise */
/** @typedef {ChoiceExercise | OrderExercise} Exercise */
/** @typedef {{ id: string, title: string, exercises: Exercise[] }} Lesson */
/** @typedef {{ id: string, title: string, eyebrow: string, lessons: Lesson[] }} Unit */

/** @type {Unit[]} */
export const units = [
  {
    id: 'unit-hello',
    eyebrow: 'Unidade 1',
    title: 'Primeiros passos',
    lessons: [
      {
        id: 'hello-1',
        title: 'Oi!',
        exercises: [
          { type: 'choice', prompt: 'Como se diz "olá" em inglês?', options: ['Hello', 'Goodbye', 'Please'], answer: 0 },
          { type: 'choice', prompt: '"Thank you" significa…', options: ['Por favor', 'Obrigada', 'Desculpe'], answer: 1 },
          { type: 'order', prompt: 'Monte: "My name is Juna"', words: ['Juna', 'is', 'My', 'name'], answer: ['My', 'name', 'is', 'Juna'] },
          { type: 'choice', prompt: '"Nice to meet you" é usado quando…', options: ['Você se despede', 'Você acabou de conhecer alguém', 'Você pede ajuda'], answer: 1 },
        ],
      },
      {
        id: 'hello-2',
        title: 'Na loja',
        exercises: [
          { type: 'choice', prompt: '"Store" significa…', options: ['Estojo', 'Loja', 'Rua'], answer: 1 },
          { type: 'choice', prompt: 'Como pedir "Quanto custa?"', options: ['How much is it?', 'Where are you?', 'See you later!'], answer: 0 },
          { type: 'order', prompt: 'Monte: "I like this dress"', words: ['dress', 'I', 'this', 'like'], answer: ['I', 'like', 'this', 'dress'] },
          { type: 'choice', prompt: '"Please" significa…', options: ['Por favor', 'Obrigada', 'Talvez'], answer: 0 },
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
          { type: 'choice', prompt: '"Shirt" é…', options: ['Calça', 'Camisa', 'Sapato'], answer: 1 },
          { type: 'choice', prompt: '"Skirt" significa…', options: ['Saia', 'Bolsa', 'Lenço'], answer: 0 },
          { type: 'order', prompt: 'Monte: "pink shoes"', words: ['shoes', 'pink'], answer: ['pink', 'shoes'] },
          { type: 'choice', prompt: '"Jacket" é…', options: ['Jaqueta', 'Joia', 'Janela'], answer: 0 },
        ],
      },
      {
        id: 'fashion-2',
        title: 'Cores',
        exercises: [
          { type: 'choice', prompt: '"Purple" é a cor…', options: ['Roxa', 'Verde', 'Laranja'], answer: 0 },
          { type: 'choice', prompt: '"Gold" significa…', options: ['Prata', 'Dourado', 'Cinza'], answer: 1 },
          { type: 'order', prompt: 'Monte: "blue eyes"', words: ['eyes', 'blue'], answer: ['blue', 'eyes'] },
          { type: 'choice', prompt: '"Style" significa…', options: ['Estilo', 'Estação', 'Escada'], answer: 0 },
        ],
      },
      {
        id: 'fashion-3',
        title: 'Na praça',
        exercises: [
          { type: 'choice', prompt: '"City" significa…', options: ['Cidade', 'Cinema', 'Círculo'], answer: 0 },
          { type: 'choice', prompt: '"Friend" é…', options: ['Frente', 'Amiga', 'Fábrica'], answer: 1 },
          { type: 'order', prompt: 'Monte: "let us go"', words: ['go', 'let', 'us'], answer: ['let', 'us', 'go'] },
          { type: 'choice', prompt: '"Beautiful" significa…', options: ['Barulhento', 'Bonito', 'Básico'], answer: 1 },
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