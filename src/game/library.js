import { Jogo, runRewards } from '../pages/Jogo'

export const games = [
  {
    id: 'juna-run',
    name: 'JUNA Run',
    path: '/game/juna-run',
    image: '/assets/game/juna-run.svg',
    genre: 'Plataforma',
    description: 'Corra, pule e voe por cenários que vão do céu ao gelo.',
    instructions: 'Use o joystick ou as setas para mover e Pular ou Espaço para saltar. Nas fases de voo, toque para bater a asa. Se cair, retome do último checkpoint da fase.',
    rewards: runRewards,
    Player: Jogo
  }
]
