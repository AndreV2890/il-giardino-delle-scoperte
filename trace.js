'use strict';

const traceLines = [
  ['Linea dritta', 'M 36 95 H 324'],
  ['Salita', 'M 48 147 L 312 44'],
  ['Discesa', 'M 48 44 L 312 147'],
  ['Salita e discesa', 'M 36 142 L 180 43 L 324 142'],
  ['Collina', 'M 36 140 Q 180 -30 324 140'],
  ['Onda', 'M 36 96 C 84 18 132 18 180 96 S 276 174 324 96']
];

// Each path is one pen stroke, in writing order, on a 72 × 104 grid.
const traceGlyphs = {
  A: ['M 6 98 L 36 6 L 66 98','M 18 63 H 54'],
  B: ['M 10 6 V 98','M 10 6 H 36 C 68 6 68 51 36 51 H 10','M 10 51 H 39 C 75 51 75 98 39 98 H 10'],
  C: ['M 65 19 C 42 -8 8 10 8 52 S 42 110 65 85'],
  E: ['M 63 6 H 10 V 98 H 63','M 10 52 H 55'],
  F: ['M 10 98 V 6 H 64','M 10 52 H 54'],
  G: ['M 64 19 C 42 -6 8 11 8 52 S 42 109 64 84 V 58 H 43'],
  I: ['M 36 6 V 98'],
  L: ['M 10 6 V 98 H 64'],
  M: ['M 7 98 V 6 L 36 58 L 65 6 V 98'],
  N: ['M 10 98 V 6 L 63 98 V 6'],
  O: ['M 36 6 C 0 6 0 98 36 98 C 72 98 72 6 36 6'],
  P: ['M 10 98 V 6 H 38 C 73 6 73 54 38 54 H 10'],
  R: ['M 10 98 V 6 H 38 C 73 6 73 54 38 54 H 10','M 34 54 L 65 98'],
  S: ['M 63 17 C 42 -5 9 6 9 32 C 9 57 64 47 64 74 C 64 102 26 107 7 87'],
  T: ['M 6 6 H 66','M 36 6 V 98'],
  U: ['M 9 6 V 65 C 9 110 63 110 63 65 V 6'],
  V: ['M 6 6 L 36 98 L 66 6'],
  0: ['M 36 6 C 1 6 1 98 36 98 C 71 98 71 6 36 6'],
  1: ['M 15 27 L 36 6 V 98'],
  2: ['M 9 25 C 16 -3 62 0 62 27 C 62 45 38 62 9 98 H 65'],
  3: ['M 9 17 C 31 -4 64 4 61 28 C 60 41 47 51 32 51 C 52 51 64 60 64 74 C 64 101 28 106 9 87'],
  4: ['M 49 6 L 7 67 H 66','M 49 6 V 98'],
  5: ['M 62 6 H 14 L 9 52 C 28 40 63 48 63 73 C 63 101 28 107 9 86'],
  6: ['M 61 17 C 35 -7 8 20 8 59 C 8 87 20 98 37 98 C 71 98 72 48 38 48 C 22 48 12 57 9 64'],
  7: ['M 8 6 H 66 L 27 98'],
  8: ['M 36 52 C 0 37 4 6 36 6 C 68 6 72 37 36 52 C 0 65 1 98 36 98 C 71 98 72 65 36 52'],
  9: ['M 63 40 C 59 64 12 65 9 33 C 6 3 48 -3 60 20 C 72 43 63 88 34 98']
};

const traceExercises = [
  traceLines.map(([name, path]) => ({name, path})),
  ['I','1','L','2','C','3','O','0','U','5','V','7','M','4','N','6','A','8','E','9']
    .map(text => ({name:(/^\d$/.test(text) ? 'Numero ' : 'Lettera ') + text,text})),
  ['IO','APE','UVA','SOLE','LUNA','MELA','GATTO','FIORE','BARCA','NUVOLA']
    .map(text => ({name:text,text}))
];

function makeTraceStrokes({path,text}) {
  if (path) return [{path,x:0,y:0,scale:1}];
  const advance = 81;
  const scale = Math.min(1.12,320 / (advance * text.length - 9));
  const left = (360 - (advance * text.length - 9) * scale) / 2;
  const y = (190 - 104 * scale) / 2;
  return Array.from(text).flatMap((glyph, index) => traceGlyphs[glyph].map(path => ({
    path, x:left + index * advance * scale, y, scale, glyph, index
  })));
}

function renderTrace(exercise, difficulty) {
  const multiple = Boolean(exercise.text);
  const word = difficulty === 2;
  setTask(exercise.name, word
    ? 'Scrivi la parola da sinistra a destra. Per ogni tratto, vai dal pallino verde alla stellina.'
    : 'Parti dal pallino verde e segui i trattini fino alla stellina.',
    word ? 'Ripassa la parola ' + exercise.text.toLowerCase() + '. Parti dal pallino verde di ogni tratto.' : undefined);

  const strokes = makeTraceStrokes(exercise);
  const panel = document.createElement('div');
  panel.className = 'trace-panel trace-level-' + difficulty;
  panel.innerHTML = `
    <svg class="trace-board" viewBox="0 0 360 190" role="img"
      aria-label="${exercise.name} da ripassare. Inizio al pallino verde, arrivo alla stellina.">
      ${strokes.map(({path,x,y,scale}) => `
        <g transform="translate(${x} ${y}) scale(${scale})">
          <path class="trace-guide" d="${path}"/>
          <path class="trace-ink" d="${path}" visibility="hidden"/>
        </g>`).join('')}
      <path class="trace-finish" d="M 0 -12 L 4 -4 L 12 -3 L 6 3 L 8 12 L 0 7 L -8 12 L -6 3 L -12 -3 L -4 -4 Z"/>
      <circle class="trace-start" r="8"/>
      <circle class="trace-tip" r="5" visibility="hidden"/>
    </svg>
    ${multiple ? '<p class="trace-step"></p>' : ''}
    <button class="plain trace-reset" type="button" disabled>${word ? 'Ricomincia la parola' : 'Ricomincia il tratto'}</button>`;
  $('prompt').append(panel);

  const board = panel.querySelector('svg');
  const guides = [...panel.querySelectorAll('.trace-guide')];
  const inks = [...panel.querySelectorAll('.trace-ink')];
  const start = panel.querySelector('.trace-start');
  const finish = panel.querySelector('.trace-finish');
  const tip = panel.querySelector('.trace-tip');
  const reset = panel.querySelector('.trace-reset');
  const status = panel.querySelector('.trace-step');
  const tolerance = [19,16,11][difficulty];
  let strokeIndex = 0;
  let step = 0;
  let pointer = null;
  let previous, length, samples;

  function setPosition(marker, point) {
    marker.setAttribute('cx',point.x);
    marker.setAttribute('cy',point.y);
  }
  function prepareStroke() {
    const guide = guides[strokeIndex];
    const {x,y,scale,glyph,index} = strokes[strokeIndex];
    length = guide.getTotalLength();
    const segments = Math.ceil(length * scale / 3);
    samples = Array.from({length:segments + 1}, (_, i) => {
      const point = guide.getPointAtLength(i * length / segments);
      return {x:x + point.x * scale,y:y + point.y * scale};
    });
    step = 0;
    setPosition(start,samples[0]);
    const end = samples.at(-1);
    const markerScale = word ? .65 : .9;
    finish.setAttribute('transform','translate(' + end.x + ' ' + end.y + ') scale(' + markerScale + ')');
    start.setAttribute('r',word ? '5.5' : '8');
    for (const [i, path] of guides.entries()) path.classList.toggle('trace-active',i === strokeIndex);
    if (status) {
      status.textContent = word
        ? 'Lettera ' + glyph + ' · ' + (index + 1) + ' di ' + exercise.text.length
        : 'Tratto ' + (strokeIndex + 1) + ' di ' + strokes.length;
    }
  }
  function paint() {
    const ink = inks[strokeIndex];
    setPosition(tip,samples[step]);
    tip.setAttribute('visibility',step > 0 && step < samples.length - 1 ? 'visible' : 'hidden');
    ink.setAttribute('visibility',step > 0 ? 'visible' : 'hidden');
    ink.style.strokeDasharray = (length * step / (samples.length - 1)) + ' ' + (length + 1);
    start.setAttribute('visibility',step === 0 ? 'visible' : 'hidden');
    reset.disabled = strokeIndex === 0 && step === 0;
  }
  function localPoint(event) {
    return new DOMPoint(event.clientX,event.clientY)
      .matrixTransform(board.getScreenCTM().inverse());
  }

  board.addEventListener('pointerdown', event => {
    if (done || pointer !== null || event.button !== 0 || !event.isPrimary) return;
    const point = localPoint(event);
    const target = samples[step];
    if (Math.hypot(point.x - target.x, point.y - target.y) > tolerance) {
      $('feedback').textContent = step ? 'Riparti dal pallino viola.' : 'Parti dal pallino verde.';
      return;
    }
    pointer = event.pointerId;
    previous = point;
    board.setPointerCapture(pointer);
    $('feedback').textContent = '';
  });

  function move(event) {
    if (event.pointerId !== pointer || done) return;
    const point = localPoint(event);
    const dx = point.x - previous.x;
    const dy = point.y - previous.y;
    const distance = Math.hypot(dx,dy);
    if (distance === 0) return;
    const moves = Math.min(160,Math.ceil(distance / 3));
    for (let i = 1; i <= moves && step < samples.length - 1; i++) {
      const x = previous.x + dx * i / moves;
      const y = previous.y + dy * i / moves;
      const next = samples[step + 1];
      if (Math.hypot(x - next.x,y - next.y) <= tolerance) step++;
    }
    previous = point;
    paint();
    if (step < samples.length - 1) return;
    pointer = null;
    if (strokeIndex === strokes.length - 1) {
      finish.setAttribute('visibility','hidden');
      reset.disabled = true;
      if (status) status.textContent = word ? 'Parola scritta!' : 'Tutti i tratti completati!';
      finishRound();
    } else {
      strokeIndex++;
      prepareStroke();
      paint();
      $('feedback').textContent = 'Solleva il dito o lascia il mouse, poi riparti dal pallino verde.';
    }
  }

  board.addEventListener('pointermove', move);
  board.addEventListener('pointerup', event => {
    move(event);
    if (event.pointerId === pointer) pointer = null;
  });
  for (const type of ['pointercancel','lostpointercapture']) {
    board.addEventListener(type, event => {
      if (event.pointerId === pointer) pointer = null;
    });
  }
  reset.onclick = () => {
    pointer = null;
    strokeIndex = 0;
    for (const ink of inks) ink.setAttribute('visibility','hidden');
    $('feedback').textContent = '';
    prepareStroke();
    paint();
  };
  prepareStroke();
  paint();
}
