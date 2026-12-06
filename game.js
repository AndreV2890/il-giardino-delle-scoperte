'use strict';

const $ = id => document.getElementById(id);
const games = {
  shapes: {name:'Forme', icon:'▲', flower:'🌷', tint:'#efddf7', detail:'Riconosci le figure'},
  colors: {name:'Colori', icon:'🎨', flower:'🌺', tint:'#ffe2da', detail:'Trova la tinta uguale'},
  count: {name:'Numeri', icon:'123', flower:'🌻', tint:'#fbe8a8', detail:'Conta fino a quindici'},
  patterns: {name:'Sequenze', icon:'🧩', flower:'🪻', tint:'#e4ddfa', detail:'Scopri cosa viene dopo'},
  vowels: {name:'Vocali', icon:'A', flower:'🌼', tint:'#dcead4', detail:'Trova l’iniziale'},
  trail: {name:'Percorsi', icon:'🐞', flower:'🪷', tint:'#f8dfba', detail:'Unisci i punti in ordine'},
  trace: {name:'Pregrafismo', icon:'✎', flower:'🌸', tint:'#fce1e9', detail:'Ripassa linee e lettere'}
};
const completed = {};
let earned = [];
try {
  const saved = JSON.parse(localStorage.getItem('garden-flowers') ?? '[]');
  if (Array.isArray(saved)) earned = [...new Set(saved.filter(key => Object.hasOwn(games,key)))];
  const savedLevels = JSON.parse(localStorage.getItem('garden-levels') ?? '{}');
  for (const key of Object.keys(games)) {
    const values = savedLevels?.[key];
    if (Array.isArray(values)) completed[key] = [...new Set(values.filter(n => Number.isInteger(n) && n >= 0 && n < levels.length))];
  }
} catch {}

let mode, difficulty, order, index, done, narration;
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
    button.addEventListener('click', () => chooseLevel(key));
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
  clearRound();
  renderMap();
  $('map').hidden = false;
  $('level-picker').hidden = true;
  $('play').hidden = true;
  $('welcome').focus();
}
function chooseLevel(key) {
  clearRound();
  mode = key;
  $('map').hidden = true;
  $('play').hidden = true;
  $('level-picker').hidden = false;
  $('level-title').textContent = games[key].name;
  $('levels').replaceChildren();
  levels.forEach((level, n) => {
    const button = document.createElement('button');
    button.className = 'game';
    button.style.setProperty('--tint', games[key].tint);
    const complete = completed[key]?.includes(n);
    const detail = key === 'trace' ? ['Linee', 'Linee e prime lettere', 'Lettere'][n] + ' · ' : '';
    button.innerHTML = '<span class="tile-icon" aria-hidden="true">' + level.icon +
      '</span><span><strong>' + level.name + '</strong><small>' + detail + level.rounds +
      ' sfide</small></span>' + (complete ? '<span class="earned" aria-label="Completato">✓</span>' : '');
    button.onclick = () => start(key, n);
    $('levels').append(button);
  });
  $('level-title').focus();
}
function start(key, level) {
  mode = key;
  difficulty = level;
  order = makeRounds(key, level);
  index = 0;
  $('map').hidden = true;
  $('level-picker').hidden = true;
  $('play').hidden = false;
  $('play').style.setProperty('--tint',games[key].tint);
  $('mode-name').textContent = games[key].name + ' · ' + levels[level].name;
  $('progress').max = order.length;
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
const shape = ([css], angle = 0) => '<span aria-hidden="true" class="shape ' + css +
  '" style="transform:rotate(' + angle + 'deg)"></span>';
const choices = (pool, correct, count) => [correct, ...shuffle(pool.filter(item => item !== correct)).slice(0,count - 1)];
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
  $('next').textContent = index === order.length - 1 ? 'Completa il livello' : 'Continua';
  $('next').focus();
}
function renderTrail(points) {
  const board = document.createElement('div');
  board.className = 'trail';
  board.setAttribute('role','group');
  board.setAttribute('aria-label','Percorso di ' + points.length + ' punti');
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
  const item = order[index];
  $('round').textContent = (index + 1) + ' / ' + order.length;
  $('progress').value = index;
  $('listen').hidden = !canSpeak;
  switch (mode) {
    case 'shapes': {
      setTask('Quale forma è uguale?', 'Guarda la figura e scegli la stessa forma.');
      // Keep squares and diamonds in their defining orientation.
      const canRotate = ['triangle','oval','rectangle','pentagon','hexagon','heart'].includes(item[0]);
      const angle = difficulty === 2 && canRotate ? 24 : 0;
      specimen(shape(item,angle),item[1]);
      options(choices(shapes.slice(0,[4,7,10][difficulty]),item,3 + difficulty),item,value => shape(value),value => value[1]);
      break;
    }
    case 'colors': {
      setTask('Quale colore è uguale?', 'Tocca il bottone dello stesso colore.');
      specimen(color(item),item[1]);
      const palette = colors.slice(0,[5,8,12][difficulty]);
      const related = {'blu':'azzurro','azzurro':'blu','verde':'verde chiaro','verde chiaro':'verde',
        'viola':'lilla','lilla':'viola','rosso':'bordeaux','bordeaux':'rosso','rosa':'rosso','arancione':'giallo'};
      const similar = difficulty === 2 && palette.find(value => value[1] === related[item[1]]);
      const answers = similar ? [item,similar,...shuffle(palette.filter(value => value !== item && value !== similar)).slice(0,3)]
        : choices(palette,item,3 + difficulty);
      options(answers,item,color,value => value[1]);
      break;
    }
    case 'count': {
      const [icon, noun] = countIcons[index % countIcons.length];
      setTask('Quanti ne vedi?', 'Conta le figure e scegli il numero giusto.');
      specimen(Array.from({length:item}, () => glyph(icon)).join(''), 'Figure da contare: ' + noun);
      $('prompt').firstElementChild.classList.add('count-group');
      const limit = [5,10,15][difficulty];
      const first = Math.max(1,Math.min(item - 2,limit - 4));
      options(Array.from({length:5}, (_, i) => first + i),item);
      break;
    }
    case 'patterns': {
      const templates = patternTemplates[difficulty];
      const symbols = shuffle(patternSymbols);
      const pattern = templates[item % templates.length].map(n => symbols[n]);
      const shown = [...pattern,...pattern];
      const missing = difficulty === 2 ? pattern.length + item % (pattern.length - 1) : shown.length - 1;
      const correct = shown[missing];
      shown[missing] = '?';
      setTask(difficulty === 2 ? 'Cosa manca nella fila?' : 'Cosa viene dopo?',
        'Guarda la fila e scegli il simbolo mancante.');
      specimen(shown.map(glyph).join(''),shown.join(', '));
      $('prompt').firstElementChild.classList.add('sequence');
      options(choices([...new Set([...pattern,...symbols.slice(0,5)])],correct,3 + difficulty),correct);
      break;
    }
    case 'vowels': {
      const [letter, word, icon] = item;
      if (difficulty === 2) {
        const match = shuffle(vowelWords.filter(value => value[0] === letter && value !== item))[0];
        const distractors = shuffle(['A','E','I','O','U'].filter(value => value !== letter)).slice(0,3)
          .map(vowel => shuffle(vowelWords.filter(value => value[0] === vowel))[0]);
        setTask('Quale parola inizia allo stesso modo?', 'Di’ il nome della figura e scegli quella con la stessa vocale iniziale.',
          'Quale parola inizia come ' + word + '? ' + [match,...distractors].map(value => value[1]).join(', ') + '.');
        specimen(glyph(icon) + '<small>' + word + '</small>',word);
        options([match,...distractors],match,value => glyph(value[2]) + '<small>' + value[1] + '</small>',value => value[1]);
      } else {
        const letters = ['A','E','I','O','U'];
        setTask('Con quale vocale inizia?', 'Di’ il nome della figura e scegli il primo suono.', 'Con quale vocale inizia ' + word + '?');
        specimen(glyph(icon) + '<small>' + word + '</small>',word);
        options(choices(letters,letter,difficulty === 0 ? 3 : 5),letter);
      }
      break;
    }
    case 'trace':
      renderTrace(item,difficulty);
      break;
    case 'trail': {
      const points = makeTrail(difficulty,item);
      setTask('Segui il percorso', 'Tocca i punti da 1 a ' + points.length + ' per guidare la coccinella.');
      renderTrail(points);
      break;
    }
  }
  $('task').focus();
}
function finishGame() {
  clearRound();
  const first = !earned.includes(mode);
  if (first) earned.push(mode);
  const progress = completed[mode] ??= [];
  if (!progress.includes(difficulty)) progress.push(difficulty);
  try {
    localStorage.setItem('garden-flowers', JSON.stringify(earned));
    localStorage.setItem('garden-levels', JSON.stringify(completed));
  } catch {}
  renderMap();
  $('round').textContent = order.length + ' / ' + order.length;
  setTask(first ? 'È sbocciato un fiore!' : 'Livello completato!',
    'Hai completato ' + order.length + ' sfide del livello ' + levels[difficulty].name.toLowerCase() + '.');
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
$('replay').onclick = () => start(mode,difficulty);
$('finish').onclick = () => chooseLevel(mode);
$('back').onclick = () => chooseLevel(mode);
$('level-back').onclick = goHome;
$('home').onclick = goHome;
renderMap();
