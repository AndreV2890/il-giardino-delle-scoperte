'use strict';

const levels = [
  {name:'Facile', rounds:6, icon:'🌱'},
  {name:'Medio', rounds:8, icon:'🌿'},
  {name:'Difficile', rounds:10, icon:'🌼'}
];

const shapes = [
  ['circle','cerchio'],['square','quadrato'],['triangle','triangolo'],['diamond','rombo'],
  ['oval','ovale'],['rectangle','rettangolo'],['star','stella'],['heart','cuore'],
  ['pentagon','pentagono'],['hexagon','esagono']
];
const colors = [
  ['#db493b','rosso'],['#2a69cf','blu'],['#f5cb32','giallo'],['#418d53','verde'],['#8d53a6','viola'],
  ['#ed8a43','arancione'],['#eb9dc2','rosa'],['#805947','marrone'],['#68b9df','azzurro'],
  ['#b2cc66','verde chiaro'],['#b193ca','lilla'],['#aa344a','bordeaux']
];
const vowelWords = [
  ['A','ape','🐝'],['E','elefante','🐘'],['I','isola','🏝️'],['O','orso','🐻'],['U','uva','🍇'],
  ['A','aereo','✈️'],['E','esplosione','💥'],['I','impronta','🐾'],['O','ombrello','☂️'],['U','uovo','🥚'],
  ['A','albero','🌳'],['E','elicottero','🚁'],['I','insetto','🐜'],['O','occhio','👁️'],['U','uncino','🪝'],
  ['A','anguria','🍉'],['E','elmo','⛑️'],['I','iguana','🦎'],['O','orologio','🕒'],['U','uccello','🐦']
];

const patternSymbols = ['🍎','🍐','⭐','🌙','🐝','🐞','🦋','🍓','🍋','🍁','🍄','🌰'];
const patternTemplates = [
  [[0,1],[0,0,1]],
  [[0,1,2],[0,1,1],[0,1,0,2]],
  [[0,1,2,1],[0,0,1,2],[0,1,2,0],[0,1,0,2,2]]
];
const countIcons = [['🐞','coccinelle'],['🌻','girasoli'],['🍓','fragole']];

function makeRounds(mode, difficulty) {
  const rounds = levels[difficulty].rounds;
  const range = n => Array.from({length:n}, (_, i) => i);
  if (mode === 'trace') {
    const start = levels.slice(0,difficulty).reduce((sum, item) => sum + item.rounds, 0);
    return range(rounds).map(i => start + i);
  }
  if (mode === 'count') {
    const limit = [5,10,15][difficulty];
    const available = range(limit).map(i => i + 1);
    const required = shuffle(available.slice(difficulty ? limit - 5 : 0));
    const extras = shuffle(available.filter(value => !required.includes(value)));
    return shuffle([...required, ...[...extras,...shuffle(available)].slice(0,rounds - required.length)]);
  }
  if (mode === 'vowels') {
    const familiar = shuffle(vowelWords.slice(0,5));
    const pool = shuffle(vowelWords.slice(5));
    if (difficulty === 0) return shuffle([...familiar,pool[0]]);
    const unique = shuffle(difficulty === 1 ? vowelWords.slice(5,15) : vowelWords);
    return unique.slice(0,rounds);
  }
  if (mode === 'shapes' || mode === 'colors') {
    const palette = mode === 'shapes' ? shapes : colors;
    const size = mode === 'shapes' ? [4,7,10][difficulty] : [5,8,12][difficulty];
    const bank = shuffle(palette.slice(0,size));
    return shuffle([...bank,...shuffle(bank)].slice(0,rounds));
  }
  return shuffle(range(rounds));
}

function makeTrail(difficulty, variation) {
  const columns = [3,4,4][difficulty];
  const rows = difficulty === 2 ? 3 : 2;
  const grid = Array.from({length:rows}, (_, row) => {
    const points = Array.from({length:columns}, (_, col) => [
      13 + col * 74 / (columns - 1), 18 + row * 64 / (rows - 1)
    ]);
    return row % 2 ? points.reverse() : points;
  }).flat();
  const oriented = variation % 2 ? [...grid].reverse() : grid;
  const points = difficulty === 2 ? oriented.filter((_, n) => n !== 1 + variation % 7)
    : oriented.filter((_, n) => difficulty === 1 || n !== 1 + variation % 4);
  return points.map(([x,y], i) => [
    (variation % 3 === 0 ? 100 - x : x) + ((i + variation) % 3 - 1) * 2,
    (variation % 4 >= 2 ? 100 - y : y) + ((i * 2 + variation) % 3 - 1) * 3
  ]);
}
