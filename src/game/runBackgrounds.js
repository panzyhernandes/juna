const BASE = '/assets/game/juna run'

function asset(name) {
  return `${BASE}/${encodeURIComponent(name)}`
}

export const RUN_BACKGROUNDS = {
  colinas: asset('colinas.png'),
  street: asset('street.png'),
  school: asset('school.png'),
}