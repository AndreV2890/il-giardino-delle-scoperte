'use strict';

const traceCards = [
  ['Linea dritta', 'M 36 95 H 324', [36,95], [324,95]],
  ['Salita e discesa', 'M 36 142 L 180 43 L 324 142', [36,142], [324,142]],
  ['Onda', 'M 36 96 C 84 18 132 18 180 96 S 276 174 324 96', [36,96], [324,96]],
  ['Zig zag', 'M 36 120 L 93 55 L 151 120 L 209 55 L 267 120 L 324 55', [36,120], [324,55]],
  ['Archetti', 'M 36 133 C 36 44 132 44 132 133 C 132 44 228 44 228 133 C 228 44 324 44 324 133', [36,133], [324,133]]
];

function renderTrace(id) {
  const [name, path, start, end] = traceCards[id];
  setTask(name, 'Parti dal pallino verde e segui i trattini fino alla stellina.');
  const panel = document.createElement('div');
  panel.className = 'trace-panel';
  panel.innerHTML = `
    <svg class="trace-board" viewBox="0 0 360 190" role="img"
      aria-label="Linea da ripassare. Inizio al pallino verde, arrivo alla stellina.">
      <path class="trace-guide" d="${path}"/>
      <path class="trace-ink" d="${path}" visibility="hidden"/>
      <path class="trace-finish" d="M 0 -12 L 4 -4 L 12 -3 L 6 3 L 8 12 L 0 7 L -8 12 L -6 3 L -12 -3 L -4 -4 Z"
        transform="translate(${end.join(' ')})"/>
      <circle class="trace-start" cx="${start[0]}" cy="${start[1]}" r="10"/>
      <circle class="trace-tip" r="6" visibility="hidden"/>
    </svg>
    <button class="plain trace-reset" type="button" disabled>Ricomincia il tratto</button>`;
  $('prompt').append(panel);

  const board = panel.querySelector('svg');
  const guide = panel.querySelector('.trace-guide');
  const ink = panel.querySelector('.trace-ink');
  const tip = panel.querySelector('.trace-tip');
  const reset = panel.querySelector('.trace-reset');
  const length = guide.getTotalLength();
  const segments = Math.ceil(length / 3);
  const samples = Array.from({length:segments + 1}, (_, i) => guide.getPointAtLength(i * length / segments));
  const tolerance = 16;
  let step = 0;
  let activePointer = null;
  let previous;

  function localPoint(event) {
    return new DOMPoint(event.clientX,event.clientY)
      .matrixTransform(board.getScreenCTM().inverse());
  }
  function paint() {
    const point = samples[step];
    tip.setAttribute('cx',point.x);
    tip.setAttribute('cy',point.y);
    tip.setAttribute('visibility',step > 0 && step < segments ? 'visible' : 'hidden');
    ink.setAttribute('visibility',step > 0 ? 'visible' : 'hidden');
    ink.style.strokeDasharray = (length * step / segments) + ' ' + (length + 1);
    reset.disabled = step === 0 || step === segments;
  }

  board.addEventListener('pointerdown', event => {
    if (done || activePointer !== null || event.button !== 0) return;
    const point = localPoint(event);
    const target = samples[step];
    if (Math.hypot(point.x - target.x, point.y - target.y) > tolerance) {
      $('feedback').textContent = step ? 'Riparti dal pallino viola.' : 'Parti dal pallino verde.';
      return;
    }
    activePointer = event.pointerId;
    previous = point;
    board.setPointerCapture(event.pointerId);
    $('feedback').textContent = '';
  });

  function move(event) {
    if (event.pointerId !== activePointer || done) return;
    const point = localPoint(event);
    const dx = point.x - previous.x;
    const dy = point.y - previous.y;
    const distance = Math.hypot(dx,dy);
    if (distance === 0) return;
    const moves = Math.min(160,Math.ceil(distance / 3));
    for (let i = 1; i <= moves && step < segments; i++) {
      const x = previous.x + dx * i / moves;
      const y = previous.y + dy * i / moves;
      const next = samples[step + 1];
      if (Math.hypot(x-next.x,y-next.y) <= tolerance) step++;
    }
    previous = point;
    paint();
    if (step === segments) finishRound();
  }
  board.addEventListener('pointermove', move);
  board.addEventListener('pointerup', event => {
    move(event);
    if (event.pointerId === activePointer) activePointer = null;
  });
  for (const type of ['pointercancel','lostpointercapture']) {
    board.addEventListener(type, event => {
      if (event.pointerId === activePointer) activePointer = null;
    });
  }
  reset.onclick = () => {
    step = 0;
    activePointer = null;
    $('feedback').textContent = '';
    paint();
  };
}
