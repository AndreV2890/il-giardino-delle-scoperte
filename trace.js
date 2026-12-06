'use strict';

const traceCards = [
  ['Linea dritta', 'M 36 95 H 324', [36,95], [324,95]],
  ['Salita', 'M 48 147 L 312 44', [48,147], [312,44]],
  ['Discesa', 'M 48 44 L 312 147', [48,44], [312,147]],
  ['Salita e discesa', 'M 36 142 L 180 43 L 324 142', [36,142], [324,142]],
  ['Collina', 'M 36 140 Q 180 -30 324 140', [36,140], [324,140]],
  ['Onda', 'M 36 96 C 84 18 132 18 180 96 S 276 174 324 96', [36,96], [324,96]],
  ['Zig zag', 'M 36 120 L 93 55 L 151 120 L 209 55 L 267 120 L 324 55', [36,120], [324,55]],
  ['Archetti', 'M 36 133 C 36 44 132 44 132 133 C 132 44 228 44 228 133 C 228 44 324 44 324 133', [36,133], [324,133]],
  ['Scalini', 'M 38 143 H 102 V 109 H 175 V 75 H 248 V 41 H 322', [38,143], [322,41]],
  ['Doppia onda', 'M 36 93 Q 72 35 108 93 T 180 93 T 252 93 T 324 93', [36,93], [324,93]],
  ['Lettera L', 'M 126 36 V 153 H 238', [126,36], [238,153]],
  ['Lettera V', 'M 105 36 L 180 153 L 255 36', [105,36], [255,36]],
  ['Lettera U', 'M 111 36 V 105 C 111 170 249 170 249 105 V 36', [111,36], [249,36]],
  ['Lettera C', 'M 244 55 C 205 14 112 31 112 95 S 205 176 244 135', [244,55], [244,135]],
  ['Lettera I', 'M 180 35 V 155', [180,35], [180,155]],
  ['Lettera O', 'M 180 35 C 87 35 87 155 180 155 C 267 155 270 42 195 36', [180,35], [195,36]],
  ['Lettera J', 'M 225 36 V 112 Q 225 175 132 143', [225,36], [132,143]],
  ['Lettera N', 'M 112 153 V 36 L 248 153 V 36', [112,153], [248,36]],
  ['Lettera M', 'M 98 153 V 36 L 180 120 L 262 36 V 153', [98,153], [262,153]],
  ['Lettera W', 'M 84 35 L 128 153 L 180 62 L 232 153 L 276 35', [84,35], [276,35]],
  ['Lettera Z', 'M 116 38 H 244 L 116 152 H 244', [116,38], [244,152]],
  ['Lettera S', 'M 240 49 C 207 22 119 27 119 65 C 119 103 240 82 240 124 C 240 168 148 169 111 142', [240,49], [111,142]],
  ['Lettera P', 'M 129 154 V 36 H 197 C 265 36 265 103 197 103 H 129', [129,154], [129,103]],
  ['Lettera G', 'M 243 56 C 205 15 112 31 112 95 S 208 178 246 135 V 101 H 192', [243,56], [192,101]]
];

function renderTrace(id, difficulty) {
  const [name, path, start, end] = traceCards[id];
  setTask(name, 'Parti dal pallino verde e segui i trattini fino alla stellina.');
  const panel = document.createElement('div');
  panel.className = 'trace-panel trace-level-' + difficulty;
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
  const tolerance = [19,16,13][difficulty];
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
