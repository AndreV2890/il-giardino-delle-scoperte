'use strict';

const $ = id => document.getElementById(id);
const games = {
  shapes: {name:'Forme', icon:'▲', flower:'🌷', tint:'#efddf7', detail:'Riconosci le figure'},
  colors: {name:'Colori', icon:'🎨', flower:'🌺', tint:'#ffe2da', detail:'Trova la tinta uguale'},
  count: {name:'Numeri', icon:'123', flower:'🌻', tint:'#fbe8a8', detail:'Conta da uno a cinque'},
  patterns: {name:'Sequenze', icon:'🧩', flower:'🪻', tint:'#e4ddfa', detail:'Scopri cosa viene dopo'},
  vowels: {name:'Vocali', icon:'A', flower:'🌼', tint:'#dcead4', detail:'Trova l’iniziale'},
  trail: {name:'Percorsi', icon:'🐞', flower:'🪷', tint:'#f8dfba', detail:'Unisci i punti in ordine'},
  trace: {name:'Pregrafismo', icon:'✎', flower:'🌸', tint:'#fce1e9', detail:'Ripassa le linee tratteggiate'}
};
const shapes = [['circle','cerchio'],['square','quadrato'],['triangle','triangolo'],['diamond','rombo']];
const colors = [['#db493b','rosso'],['#2a69cf','blu'],['#f5cb32','giallo'],['#418d53','verde'],['#8d53a6','viola']];
const vowels = [['A','ape','🐝'],['E','elefante','🐘'],['I','isola','🏝️'],['O','orso','🐻'],['U','uva','🍇']];
const patterns = [
  ['🍎','🍐'],['⭐','🌙'],['🐝','🐞','🦋'],['🍓','🍓','🍋'],['🍁','🍄','🌰']
];
const trails = [
  [[11,75],[30,35],[50,66],[70,32],[89,64]],
  [[12,27],[31,55],[51,76],[70,55],[89,27]],
  [[11,72],[29,72],[44,26],[63,26],[86,67]],
  [[12,25],[31,69],[48,25],[68,69],[88,25]],
  [[12,60],[31,27],[50,53],[70,76],[88,42]]
];

let earned = [];
try {
  const saved = JSON.parse(localStorage.getItem('garden-flowers') ?? '[]');
  if (Array.isArray(saved)) earned = [...new Set(saved.filter(key => Object.hasOwn(games,key)))];
} catch {}

let mode, order, index, done, narration;
const canSpeak = 'speechSynthesis' in window && 'SpeechSynthesisUtterance' in window;
const shuffle = list => {
  const result = [...list];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j], result[i]];
  }
  return result;
};

function renderMap() {
  $('garden-count').textContent = '✿ ' + earned.length + ' / ' + Object.keys(games).length + ' fiori';
  $('games').replaceChildren();
  $('flowers').replaceChildren();
  for (const [key, game] of Object.entries(games)) {
    const complete = earned.includes(key);
    const button = document.createElement('button');
    button.className = 'game';
    button.style.setProperty('--tint',game.tint);
    button.innerHTML = '<span class="tile-icon" aria-hidden="true">' + game.icon +
      '</span><span><strong>' + game.name + '</strong><small>' + game.detail + '</small></span>' +
      (complete ? '<span class="earned" aria-label="Completato">✓</span>' : '');
    button.addEventListener('click', () => start(key));
    $('games').append(button);

    const flower = document.createElement('span');
    flower.className = complete ? 'flower grown' : 'flower';
    flower.style.setProperty('--tint',game.tint);
    flower.textContent = complete ? game.flower : '✿';
    flower.setAttribute('role','img');
    flower.setAttribute('aria-label',game.name + (complete ? ', fiore raccolto' : ', fiore da raccogliere'));
    $('flowers').append(flower);
  }
}
function goHome() {
  if (canSpeak) window.speechSynthesis.cancel();
  renderMap();
  $('map').hidden = false;
  $('play').hidden = true;
  $('welcome').focus();
}
function start(key) {
  mode = key;
  const ids = key === 'shapes' ? [0,1,2,3,Math.floor(Math.random()*4)] : [0,1,2,3,4];
  order = key === 'trace' ? ids : shuffle(ids);
  index = 0;
  $('map').hidden = true;
  $('play').hidden = false;
  $('play').style.setProperty('--tint',games[key].tint);
  $('mode-name').textContent = games[key].icon + ' ' + games[key].name;
  renderRound();
}
function setTask(title, instruction, spoken = instruction) {
  $('task').textContent = title;
  $('instruction').textContent = instruction;
  narration = title + '. ' + spoken;
}
function specimen(html, label) {
  const box = document.createElement('div');
  box.className = 'specimen';
  box.innerHTML = html;
  box.setAttribute('role','img');
  box.setAttribute('aria-label',label);
  $('prompt').append(box);
}
const glyph = value => '<span aria-hidden="true">' + value + '</span>';
const shape = ([css]) => '<span aria-hidden="true" class="shape ' + css + '"></span>';
const color = ([hex]) => '<span aria-hidden="true" class="swatch" style="background:' + hex + '"></span>';

function options(items, correct, html = glyph, label = String) {
  for (const item of shuffle(items)) {
    const button = document.createElement('button');
    button.className = 'answer';
    button.innerHTML = html(item);
    button.setAttribute('aria-label', label(item));
    button.onclick = () => {
      if (done) return;
      for (const answer of $('answers').children) answer.classList.remove('retry');
      if (item === correct) {
        button.classList.add('correct');
        finishRound();
      } else {
        button.classList.add('retry');
        $('feedback').textContent = 'Riprova, hai tutto il tempo!';
      }
    };
    $('answers').append(button);
  }
}
function finishRound() {
  done = true;
  $('progress').value = index + 1;
  $('feedback').textContent = 'Ben fatto! ✨';
  for (const button of $('play').querySelectorAll('.answer,.trail button')) button.disabled = true;
  $('next').hidden = false;
  $('next').textContent = index === 4 ? 'Scopri il tuo fiore' : 'Continua';
  $('next').focus();
}
function renderTrail(points) {
  const board = document.createElement('div');
  board.className = 'trail';
  board.setAttribute('role','group');
  board.setAttribute('aria-label','Percorso di cinque punti');
  $('prompt').append(board);
  let current = 0;
  function drawLines() {
    for (const line of board.querySelectorAll('.line')) line.remove();
    for (let i = 1; i < points.length; i++) {
      const [x,y] = points[i-1];
      const dx = (points[i][0] - x) * board.clientWidth / 100;
      const dy = (points[i][1] - y) * board.clientHeight / 100;
      const line = document.createElement('span');
      line.className = 'line';
      line.style.cssText = 'left:' + x + '%;top:' + y + '%;width:' + Math.hypot(dx,dy) +
        'px;transform:rotate(' + Math.atan2(dy,dx) + 'rad)';
      board.prepend(line);
    }
  }
  drawLines();
  if ('ResizeObserver' in window) {
    trailObserver = new ResizeObserver(drawLines);
    trailObserver.observe(board);
  }
  points.forEach(([x,y], i) => {
    const button = document.createElement('button');
    button.style.left = x + '%';
    button.style.top = y + '%';
    button.textContent = i + 1;
    button.setAttribute('aria-label','Punto ' + (i + 1));
    button.onclick = () => {
      for (const point of board.querySelectorAll('button')) point.classList.remove('retry');
      if (i !== current) {
        button.classList.add('retry');
        $('feedback').textContent = 'Cerca il punto ' + (current + 1) + '.';
        return;
      }
      button.classList.add('done');
      button.disabled = true;
      current++;
      if (current === points.length) finishRound();
      else {
        $('feedback').textContent = 'Ora cerca il punto ' + (current + 1) + '.';
        board.querySelectorAll('button')[current].focus();
      }
    };
    board.append(button);
  });
}
let trailObserver;
function clearRound() {
  if (canSpeak) window.speechSynthesis.cancel();
  trailObserver?.disconnect();
  $('prompt').replaceChildren();
  $('answers').replaceChildren();
  $('feedback').textContent = '';
  for (const id of ['next','replay','finish','listen']) $(id).hidden = true;
}
function renderRound() {
  clearRound();
  done = false;
  const id = order[index];
  $('round').textContent = (index + 1) + ' / 5';
  $('progress').value = index;
  $('listen').hidden = !canSpeak;
  switch (mode) {
    case 'shapes':
      setTask('Quale forma è uguale?', 'Guarda la figura e scegli la stessa forma.');
      specimen(shape(shapes[id]), shapes[id][1]);
      options(shapes, shapes[id], shape, item => item[1]);
      break;
    case 'colors': {
      setTask('Quale colore è uguale?', 'Tocca il bottone dello stesso colore.');
      specimen(color(colors[id]), colors[id][1]);
      options([colors[id], ...shuffle(colors.filter((_, n) => n !== id)).slice(0,2)], colors[id], color, item => item[1]);
      break;
    }
    case 'count':
      setTask('Quante coccinelle ci sono?', 'Contale e scegli il numero giusto.');
      specimen(Array.from({length:id + 1}, () => glyph('🐞')).join(''), 'Coccinelle: ' + ('coccinella, '.repeat(id)) + 'coccinella');
      options([1,2,3,4,5], id + 1);
      break;
    case 'patterns': {
      const pattern = patterns[id];
      const shown = [...pattern,...pattern.slice(0,-1)];
      setTask('Cosa viene dopo?', 'Guarda la fila e scegli il simbolo mancante.');
      specimen(shown.map(glyph).join('') + glyph('?'), shown.join(', ') + ', simbolo mancante');
      options([...new Set(pattern)].length === 2 ? [...new Set(pattern),'🌼'] : pattern, pattern.at(-1));
      break;
    }
    case 'vowels': {
      const [letter, word, icon] = vowels[id];
      setTask('Con quale vocale inizia?', 'Di’ il nome della figura e scegli il primo suono.', 'Con quale vocale inizia ' + word + '?');
      specimen(glyph(icon),word);
      options(vowels.map(item => item[0]),letter);
      break;
    }
    case 'trace':
      renderTrace(id);
      break;
    case 'trail':
      setTask('Segui il percorso', 'Tocca i punti da 1 a 5 per guidare la coccinella.');
      renderTrail(trails[id]);
      break;
  }
  $('task').focus();
}
function finishGame() {
  clearRound();
  const first = !earned.includes(mode);
  if (first) {
    earned.push(mode);
    try { localStorage.setItem('garden-flowers', JSON.stringify(earned)); } catch {}
  }
  renderMap();
  $('round').textContent = '5 / 5';
  setTask(first ? 'È sbocciato un fiore!' : 'Giro completato!', 'Hai completato tutte e cinque le sfide di questo gioco.');
  specimen(glyph(games[mode].flower),'Fiore di ' + games[mode].name);
  $('replay').hidden = false;
  $('finish').hidden = false;
  $('task').focus();
}
$('listen').onclick = () => {
  window.speechSynthesis.cancel();
  const speech = new SpeechSynthesisUtterance(narration);
  speech.lang = 'it-IT';
  speech.rate = .88;
  window.speechSynthesis.speak(speech);
};
$('next').onclick = () => {
  index++;
  if (index === order.length) finishGame();
  else renderRound();
};
$('replay').onclick = () => start(mode);
$('finish').onclick = goHome;
$('back').onclick = goHome;
$('home').onclick = goHome;
renderMap();
