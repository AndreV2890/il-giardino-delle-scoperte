'use strict';

const puzzlePictures = [
  {name:'La volpe lampo', file:'puzzle-volpe.webp'},
  {name:'L’esploratrice dei cristalli', file:'puzzle-esploratrice.webp'},
  {name:'Il robot delle stelle', file:'puzzle-robot.webp'}
];
const puzzleSizes = [2,3,4];

function renderPuzzle(picture, difficulty) {
  const size = puzzleSizes[difficulty];
  const total = size * size;
  const solved = Array.from({length:total}, (_, i) => i);
  let pieces = shuffle(solved);
  if (pieces.every((piece, i) => piece === i)) [pieces[0], pieces[1]] = [pieces[1], pieces[0]];
  let selected = -1;
  let gesture;
  let suppressClick = false;
  setTask(picture.name, 'Tocca due pezzi o trascinane uno sull’altro per scambiarli.');

  const board = document.createElement('div');
  board.className = 'puzzle-board';
  board.style.setProperty('--size',size);
  board.setAttribute('role','group');
  board.setAttribute('aria-label','Puzzle da ' + total + ' pezzi');
  $('prompt').append(board);

  const example = document.createElement('details');
  example.className = 'puzzle-example';
  const summary = document.createElement('summary');
  summary.textContent = 'Mostra il disegno';
  const image = document.createElement('img');
  image.src = picture.file;
  image.alt = picture.name;
  example.append(summary,image);
  $('prompt').append(example);

  const buttons = solved.map((_, slot) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.dataset.slot = slot;
    button.style.backgroundImage = 'url(' + picture.file + ')';
    button.onclick = event => {
      if (done || (suppressClick && event.detail !== 0)) return;
      if (selected === -1) {
        selected = slot;
        $('feedback').textContent = 'Ora scegli il pezzo con cui scambiarlo.';
        paint();
      } else {
        const first = selected;
        selected = -1;
        if (first === slot) {
          $('feedback').textContent = '';
          paint();
        } else {
          swap(first,slot);
        }
      }
    };
    board.append(button);
    return button;
  });

  function paint() {
    buttons.forEach((button, slot) => {
      const piece = pieces[slot];
      const column = piece % size;
      const row = Math.floor(piece / size);
      button.style.backgroundPosition = (column * 100 / (size - 1)) + '% ' + (row * 100 / (size - 1)) + '%';
      button.setAttribute('aria-label','Pezzo ' + (piece + 1) + ', casella ' + (slot + 1));
      button.setAttribute('aria-pressed',String(selected === slot));
    });
  }

  function swap(from, to) {
    if (done) return;
    [pieces[from],pieces[to]] = [pieces[to],pieces[from]];
    selected = -1;
    paint();
    if (pieces.every((piece, i) => piece === i)) {
      board.classList.add('puzzle-solved');
      for (const button of buttons) button.disabled = true;
      example.hidden = true;
      finishRound('Puzzle completato! ✨');
    } else {
      $('feedback').textContent = '';
    }
  }

  function tileAt(event) {
    const hit = document.elementFromPoint(event.clientX,event.clientY);
    const tile = hit?.closest('.puzzle-board button');
    return tile?.parentElement === board ? Number(tile.dataset.slot) : -1;
  }
  board.addEventListener('pointerdown', event => {
    if (done || !event.isPrimary || event.button !== 0) return;
    suppressClick = false;
    const slot = tileAt(event);
    if (slot !== -1) gesture = {id:event.pointerId,slot,x:event.clientX,y:event.clientY,dragging:false};
  });
  board.addEventListener('pointermove', event => {
    if (gesture?.id !== event.pointerId) return;
    if (!gesture.dragging && Math.hypot(event.clientX - gesture.x,event.clientY - gesture.y) >= 7) {
      gesture.dragging = true;
      suppressClick = true;
      selected = gesture.slot;
      paint();
      board.setPointerCapture(event.pointerId);
    }
  });
  board.addEventListener('pointerup', event => {
    if (gesture?.id !== event.pointerId) return;
    const {slot,dragging} = gesture;
    gesture = undefined;
    if (!dragging) return;
    const target = tileAt(event);
    if (target !== -1 && target !== slot) swap(slot,target);
    else {
      selected = -1;
      paint();
    }
  });
  board.addEventListener('pointercancel', event => {
    if (gesture?.id !== event.pointerId) return;
    gesture = undefined;
    selected = -1;
    paint();
  });
  paint();
}
