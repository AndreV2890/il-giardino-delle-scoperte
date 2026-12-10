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

const countObjects = {
  ladybug: ['coccinelle','rosse','gialle','blu'],
  balloon: ['palloncini','rossi','gialli','blu'],
  square: ['quadrati','rossi','gialli','blu'],
  circle: ['cerchi','rossi','gialli','blu'],
  triangle: ['triangoli','rossi','gialli','blu'],
  star: ['stelle','rosse','gialle','blu']
};
const countColors = {
  red:'#df4a43', yellow:'#f0bf36', blue:'#3672c7', green:'#3d9254'
};
const countChallenges = [
  ['ladybug','red',['ladybug:yellow','ladybug:blue']],
  ['balloon','green',['balloon:red','balloon:blue']],
  ['square',null,['circle:red','triangle:blue','star:yellow']],
  ['triangle','blue',['triangle:red','circle:blue','square:blue']],
  ['star','yellow',['star:blue','star:red','circle:yellow']],
  ['circle',null,['square:green','star:blue','triangle:yellow']],
  ['balloon','red',['balloon:green','balloon:yellow','ladybug:red']],
  ['triangle',null,['square:yellow','circle:blue','star:green']],
  ['square','green',['square:blue','triangle:green','circle:green']],
  ['circle','red',['circle:yellow','square:red','triangle:red']]
];

function countObjectName(kind, color) {
  const [noun,red,yellow,blue] = countObjects[kind];
  const adjective = {red,yellow,blue,green:'verdi'}[color];
  return adjective ? noun + ' ' + adjective : noun;
}

function mixedCount(index, amount) {
  const [kind,color,distractors] = countChallenges[index];
  const palette = Object.keys(countColors);
  const items = Array.from({length:amount}, (_, i) => [kind,color ?? palette[i % palette.length]]);
  for (let i=0; i<distractors.length + 2 + index % 3; i++) {
    items.push(distractors[i % distractors.length].split(':'));
  }
  return {kind,color,items:shuffle(items)};
}

function makeRounds(mode, difficulty) {
  const rounds = levels[difficulty].rounds;
  const range = n => Array.from({length:n}, (_, i) => i);
  if (mode === 'puzzle') return shuffle(puzzlePictures);
  if (mode === 'trace') return traceExercises[difficulty];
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
  return mode === 'trail' ? range(rounds) : shuffle(range(rounds));
}
