'use strict';

const puzzlePictures = [
  {name:'La volpe lampo', file:'puzzle-volpe.webp'},
  {name:'L’esploratrice dei cristalli', file:'puzzle-esploratrice.webp'},
  {name:'Il robot delle stelle', file:'puzzle-robot.webp'},
  {name:'Il drago delle nuvole', file:'puzzle-drago.webp'},
  {name:'Il razzo tra i pianeti', file:'puzzle-razzo.webp'},
  {name:'La tartaruga del corallo', file:'puzzle-tartaruga.webp'}
];
const puzzleSizes = [3,4,5];

function puzzleOutline(row, col, size) {
  function edge(x, y, dx, dy, tab) {
    const point = (along, out = 0) => [
      x + dx * along + dy * out * tab,
      y + dy * along - dx * out * tab
    ].join(' ');
    if (!tab) return 'L ' + point(100);
    return 'L ' + point(39) +
      ' C ' + [point(48),point(29,22),point(50,22)].join(' ') +
      ' C ' + [point(71,22),point(52),point(61)].join(' ') +
      ' L ' + point(100);
  }

  const sign = (row + col) % 2 ? -1 : 1;
  return 'M 0 0 ' + [
    edge(0,0,1,0,row === 0 ? 0 : sign),
    edge(100,0,0,1,col === size - 1 ? 0 : sign),
    edge(100,100,-1,0,row === size - 1 ? 0 : sign),
    edge(0,100,0,-1,col === 0 ? 0 : sign)
  ].join(' ') + ' Z';
}

function renderPuzzle(picture, difficulty) {
  const size = puzzleSizes[difficulty];
  const total = size * size;
  const dimension = size * 100;
  const ids = Array.from({length:total}, (_, i) => i);
  const outline = ids.map(i => puzzleOutline(Math.floor(i / size),i % size,size));
  const placed = new Set();
  const trayButtons = [];
  let selected = null;
  let gesture;
  let suppressClick = false;
  setTask(picture.name, 'Trascina un pezzo sul suo incastro. Puoi anche toccare il pezzo e poi il suo posto.');

  const panel = document.createElement('div');
  panel.className = 'jigsaw';
  $('prompt').append(panel);

  const board = document.createElement('div');
  board.className = 'jigsaw-board';
  board.style.setProperty('--size',size);
  board.setAttribute('role','group');
  board.setAttribute('aria-label','Tabellone da ' + total + ' pezzi');
  const boardImage = document.createElementNS('http://www.w3.org/2000/svg','svg');
  boardImage.setAttribute('viewBox','0 0 ' + dimension + ' ' + dimension);
  boardImage.setAttribute('aria-hidden','true');
  boardImage.innerHTML = ids.map(id => '<path class="jigsaw-slot" transform="translate(' +
    (id % size * 100) + ' ' + (Math.floor(id / size) * 100) + ')" d="' + outline[id] + '"/>').join('');
  const slots = [...boardImage.children];
  panel.append(board);
  board.append(boardImage);

  const targetButtons = ids.map(id => {
    const target = document.createElement('button');
    target.type = 'button';
    target.className = 'jigsaw-target';
    target.setAttribute('aria-label','Posto ' + (id + 1));
    target.onclick = () => {
      if (selected === null) {
        $('feedback').textContent = 'Scegli un pezzo dal vassoio.';
        return;
      }
      place(selected,id);
    };
    board.append(target);
    return target;
  });

  const tray = document.createElement('div');
  tray.className = 'jigsaw-tray';
  tray.style.setProperty('--columns',size + 2);
  tray.setAttribute('role','group');
  tray.setAttribute('aria-label','Pezzi da sistemare');
  panel.append(tray);

  const example = document.createElement('details');
  example.className = 'puzzle-example';
  const summary = document.createElement('summary');
  summary.textContent = 'Mostra il disegno';
  const image = document.createElement('img');
  image.src = picture.file;
  image.alt = picture.name;
  example.append(summary,image);
  panel.append(example);

  function pieceImage(id, variant) {
    const clip = 'jigsaw-' + variant + '-' + id;
    const left = -(id % size * 100);
    const top = -(Math.floor(id / size) * 100);
    return '<defs><clipPath id="' + clip + '"><path d="' + outline[id] + '"/></clipPath></defs>' +
      '<image href="' + picture.file + '" x="' + left + '" y="' + top +
      '" width="' + dimension + '" height="' + dimension + '" clip-path="url(#' + clip + ')"/>' +
      '<path class="jigsaw-cut" d="' + outline[id] + '"/>';
  }
  function select(id) {
    selected = id;
    for (const [piece, button] of trayButtons.entries()) {
      button?.setAttribute('aria-pressed',String(piece === id));
    }
  }
  function place(id, target) {
    select(null);
    if (id !== target) {
      $('feedback').textContent = 'Qui non si incastra. Prova un altro posto.';
      return false;
    }
    placed.add(id);
    trayButtons[id].hidden = true;
    targetButtons[id].disabled = true;
    slots[id].insertAdjacentHTML('afterend','<g transform="translate(' + (id % size * 100) +
      ' ' + (Math.floor(id / size) * 100) + ')">' + pieceImage(id,'board') + '</g>');
    if (placed.size === total) {
      boardImage.innerHTML = '<image href="' + picture.file + '" width="' + dimension +
        '" height="' + dimension + '"/>';
      tray.hidden = true;
      example.hidden = true;
      finishRound('Puzzle completato! ✨');
    } else {
      $('feedback').textContent = 'Incastro riuscito! ' + placed.size + ' di ' + total + ' pezzi.';
    }
    return true;
  }

  for (const id of shuffle(ids)) {
    const button = document.createElement('button');
    button.type = 'button';
    button.className = 'jigsaw-piece';
    button.dataset.piece = id;
    button.setAttribute('aria-label','Pezzo ' + (id + 1));
    button.setAttribute('aria-pressed','false');
    button.innerHTML = '<svg viewBox="-25 -25 150 150" aria-hidden="true">' + pieceImage(id,'tray') + '</svg>';
    button.onclick = event => {
      if (suppressClick && event.detail !== 0) return;
      select(selected === id ? null : id);
      $('feedback').textContent = selected === null ? '' : 'Ora tocca il posto sul tabellone.';
    };
    trayButtons[id] = button;
    tray.append(button);
  }

  function scrollWhileDragging() {
    if (!gesture?.ghost || !panel.isConnected) return;
    const edge = 52;
    const y = gesture.clientY;
    if (y < edge) window.scrollBy(0,-8);
    else if (y > window.innerHeight - edge) window.scrollBy(0,8);
    requestAnimationFrame(scrollWhileDragging);
  }

  function positionGhost(event) {
    gesture.clientY = event.clientY;
    gesture.ghost.style.left = event.clientX + 'px';
    gesture.ghost.style.top = event.clientY + 'px';
  }
  tray.addEventListener('pointerdown', event => {
    if (gesture || !event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    const button = event.target.closest('.jigsaw-piece');
    if (!button) return;
    gesture = {pointer:event.pointerId,id:Number(button.dataset.piece),x:event.clientX,y:event.clientY};
    button.setPointerCapture(event.pointerId);
  });
  tray.addEventListener('pointermove', event => {
    if (gesture?.pointer !== event.pointerId) return;
    if (!gesture.ghost) {
      if (Math.hypot(event.clientX - gesture.x,event.clientY - gesture.y) < 6) return;
      suppressClick = true;
      select(gesture.id);
      const ghost = document.createElement('div');
      ghost.className = 'jigsaw-ghost';
      ghost.style.width = (board.getBoundingClientRect().width / size * 1.5) + 'px';
      ghost.innerHTML = '<svg viewBox="-25 -25 150 150" aria-hidden="true">' +
        pieceImage(gesture.id,'drag') + '</svg>';
      gesture.ghost = ghost;
      panel.append(ghost);
      trayButtons[gesture.id].classList.add('jigsaw-dragging');
      requestAnimationFrame(scrollWhileDragging);
    }
    positionGhost(event);
  });
  function drop(event) {
    if (gesture?.pointer !== event.pointerId) return;
    const {id,ghost} = gesture;
    gesture = undefined;
    if (!ghost) return;
    ghost.remove();
    trayButtons[id].classList.remove('jigsaw-dragging');
    const box = board.getBoundingClientRect();
    const x = (event.clientX - box.left) / box.width * size;
    const y = (event.clientY - box.top) / box.height * size;
    if (event.type === 'pointerup' && x >= 0 && x < size && y >= 0 && y < size) {
      place(id,Math.floor(y) * size + Math.floor(x));
    } else {
      select(null);
    }
  }
  tray.addEventListener('pointerup',drop);
  tray.addEventListener('pointercancel',drop);
  tray.addEventListener('lostpointercapture',drop);
}
