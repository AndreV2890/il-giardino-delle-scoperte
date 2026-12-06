'use strict';

// Coordinates follow the outline of each picture in drawing order.
const pathPictures = [
  [
    {name:'Montagna', color:'#b5c5ec', open:true, points:[[45,245],[105,168],[170,75],[225,153],[265,122],[320,245]]},
    {name:'Farfalla di carta', color:'#edacc5', points:[[180,130],[65,75],[80,245],[180,205],[280,245],[295,75]]},
    {name:'Aquilone', color:'#f3b56c', points:[[178,38],[254,108],[304,164],[248,228],[178,310],[112,232],[60,164],[112,108]]},
    {name:'Casetta', color:'#eea891', points:[[62,157],[180,53],[295,157],[260,157],[260,293],[102,293],[102,157]]},
    {name:'Barca', color:'#92c8e8', points:[[45,226],[165,226],[165,67],[275,192],[200,192],[200,226],[316,226],[260,291],[104,291]]},
    {name:'Corona', color:'#f7cb5a', points:[[68,257],[44,102],[116,163],[179,72],[242,163],[315,102],[290,257]]}
  ],
  [
    {name:'Cuore', color:'#f09aab', points:[[180,104],[128,61],[76,66],[45,101],[44,152],[72,201],[119,251],[180,310],[240,251],[287,201],[315,152],[315,101],[283,66],[232,61]]},
    {name:'Stella', color:'#f7cb5a', points:[[180,37],[218,133],[320,140],[240,207],[266,308],[180,253],[94,308],[120,207],[40,140],[142,133]]},
    {name:'Pesce', color:'#91c7eb', points:[[47,179],[88,128],[139,99],[201,103],[249,137],[310,96],[298,179],[310,262],[249,220],[201,255],[139,259],[88,230]], details:'M 105 165 h 1 M 151 130 Q 178 180 151 230'},
    {name:'Fungo', color:'#ed9a87', points:[[53,178],[69,123],[108,76],[155,55],[205,55],[252,76],[291,123],[307,178],[217,191],[228,282],[180,304],[132,282],[143,191]], details:'M 110 133 h 1 M 177 98 h 1 M 241 138 h 1'},
    {name:'Mela', color:'#e99584', points:[[180,115],[152,80],[153,39],[189,62],[214,46],[227,88],[211,116],[268,108],[311,151],[304,213],[268,282],[216,310],[180,292],[144,310],[92,282],[56,213],[49,151],[92,108]]},
    {name:'Pera', color:'#b5cb78', points:[[171,86],[194,49],[226,44],[205,83],[218,133],[250,184],[288,235],[278,284],[233,312],[181,322],[129,312],[84,284],[75,235],[112,184],[143,132]]},
    {name:'Balena', color:'#92bfdc', points:[[47,165],[92,122],[153,104],[212,117],[254,159],[276,207],[318,171],[313,251],[271,272],[216,287],[156,286],[101,270],[62,232]], details:'M 100 177 h 1 M 60 214 Q 100 235 135 216'},
    {name:'Gelato', color:'#efadc6', points:[[119,182],[74,158],[68,114],[94,73],[139,49],[194,54],[239,48],[282,76],[295,121],[278,166],[240,182],[211,245],[180,315],[148,245]], details:'M 119 182 Q 180 195 240 182 M 145 225 L 199 265'}
  ],
  [
    {name:'Gatto', color:'#f2bd85', points:[[64,176],[59,109],[72,39],[119,64],[154,111],[208,109],[247,65],[292,39],[302,109],[296,176],[324,204],[306,248],[264,281],[219,304],[180,315],[139,303],[96,280],[54,247],[35,206]], details:'M 118 188 h 1 M 241 188 h 1 M 166 221 Q 180 239 194 221 Z M 180 232 Q 160 254 143 242 M 180 232 Q 200 254 217 242'},
    {name:'Razzo', color:'#a9c5e8', points:[[180,29],[219,67],[240,111],[249,158],[248,203],[279,230],[312,287],[265,277],[231,251],[220,301],[181,329],[142,301],[130,251],[95,277],[48,287],[80,230],[111,203],[111,158],[120,111],[141,67]], details:'M 180 119 a 24 24 0 1 0 1 0 Z M 149 231 H 211'},
    {name:'Coniglio', color:'#e7b6dc', points:[[108,162],[83,120],[69,74],[79,35],[114,50],[144,90],[157,135],[204,135],[216,90],[246,50],[281,35],[291,74],[277,120],[252,162],[296,194],[314,238],[285,281],[239,301],[180,316],[121,301],[75,281],[46,238],[64,194]], details:'M 120 217 h 1 M 240 217 h 1 M 168 251 Q 180 266 192 251 Z'},
    {name:'Coccinella', color:'#ef958f', points:[[180,68],[147,45],[116,56],[96,86],[99,124],[69,147],[45,179],[38,225],[56,269],[88,297],[131,315],[180,320],[229,315],[272,297],[304,269],[322,225],[315,179],[291,147],[261,124],[264,86],[244,56],[213,45]], details:'M 100 123 Q 180 153 260 123 M 180 145 V 318 M 106 198 h 1 M 124 257 h 1 M 254 198 h 1 M 236 257 h 1'},
    {name:'Riccio', color:'#d5b08c', points:[[37,237],[69,211],[76,168],[106,183],[127,127],[151,163],[185,102],[206,148],[244,103],[254,152],[294,129],[287,175],[323,175],[302,214],[328,232],[291,263],[254,283],[214,300],[169,306],[126,295],[80,266]], details:'M 90 226 h 1 M 38 237 l 16 6'},
    {name:'Elefante', color:'#b2b9db', points:[[59,182],[37,144],[46,101],[81,76],[122,77],[152,97],[180,84],[208,97],[238,77],[279,76],[314,101],[323,144],[301,182],[270,209],[231,205],[224,255],[207,298],[169,319],[131,299],[111,270],[124,237],[153,261],[173,223],[129,205],[91,209]], details:'M 140 151 h 1 M 220 151 h 1 M 182 193 Q 209 199 226 184'},
    {name:'Tartaruga', color:'#aed0a1', points:[[58,141],[82,103],[124,78],[177,71],[226,83],[266,111],[299,106],[328,125],[331,163],[306,192],[273,177],[263,215],[275,255],[249,281],[217,255],[179,267],[142,255],[111,281],[85,255],[96,215],[73,187],[38,191],[31,157]], details:'M 307 141 h 1 M 108 129 Q 178 84 251 139 M 119 203 Q 178 237 239 203 M 179 110 V 221'},
    {name:'Camion', color:'#a8c6e7', points:[[33,83],[78,83],[125,83],[169,83],[214,83],[214,121],[260,121],[292,141],[320,178],[320,227],[283,227],[265,259],[229,269],[196,247],[151,247],[119,269],[83,259],[66,227],[33,227],[33,180],[33,132]], details:'M 236 144 H 263 L 292 178 H 236 Z M 100 237 h 1 M 239 237 h 1'},
    {name:'Fiore', color:'#d8a6e3', points:[[152,76],[170,40],[207,36],[229,66],[227,107],[271,89],[308,108],[317,145],[290,175],[253,188],[275,227],[264,263],[229,279],[191,261],[180,303],[159,326],[145,292],[152,250],[111,267],[76,252],[65,215],[91,181],[51,165],[42,128],[70,101],[113,114],[118,83]], details:'M 177 119 a 41 41 0 1 0 1 0 Z'},
    {name:'Cigno', color:'#e6d9f4', points:[[39,121],[72,110],[90,69],[124,47],[163,56],[185,89],[179,129],[154,164],[165,197],[207,210],[245,193],[267,154],[290,176],[315,159],[324,199],[307,240],[278,270],[238,293],[190,306],[143,302],[99,283],[69,251],[57,211],[78,180],[105,153],[56,146]], details:'M 116 96 h 1 M 117 237 Q 184 285 261 238'}
  ]
].map(pictures => pictures.sort((a,b) => a.points.length - b.points.length));

function renderTrail(picture, difficulty) {
  const {name, color, points, details, open} = picture;
  const edge = points.map(point => point.join(',')).join(' ');
  const board = document.createElement('div');
  board.className = 'trail-picture trail-picture-' + difficulty;
  board.setAttribute('role','group');
  board.setAttribute('aria-label','Disegno di ' + points.length + ' puntini da unire');
  board.innerHTML = `
    <svg viewBox="0 0 360 360" aria-hidden="true">
      <polygon class="picture-fill" points="${edge}" fill="${color}" visibility="hidden"/>
      <polyline class="picture-guide" visibility="hidden"/>
      <polyline class="picture-line"/>
      <line class="picture-drag" visibility="hidden"/>
      <path class="picture-details" d="${details ?? ''}" visibility="hidden"/>
    </svg>`;
  $('prompt').append(board);
  const line = board.querySelector('.picture-line');
  const guide = board.querySelector('.picture-guide');
  const preview = board.querySelector('.picture-drag');
  const buttons = [];
  let current = 0;
  let hinted = false;
  let gesture;
  let suppressClick = false;

  function showGuide() {
    const next = points[current];
    if (!next) return;
    if (hinted || difficulty === 0) {
      buttons[current].classList.add('point-hint');
      if (current > 0) {
        guide.setAttribute('points',points.slice(current - 1,current + 1).map(point => point.join(',')).join(' '));
        guide.setAttribute('visibility','visible');
      }
    }
  }

  function connect(i, keyboard = false) {
    if (current === points.length) return;
    for (const point of buttons) point.classList.remove('point-retry');
    const button = buttons[i];
    if (i !== current) {
      button.classList.add('point-retry');
      $('feedback').textContent = 'Cerca il numero ' + (current + 1) + '.';
      return;
    }
    button.disabled = true;
    button.classList.remove('point-hint');
    button.classList.add('point-done');
    current++;
    hinted = false;
    guide.setAttribute('visibility','hidden');
    line.setAttribute('points',points.slice(0,current).map(point => point.join(',')).join(' '));
    if (current === points.length) {
      if (!open) {
        line.setAttribute('points',edge + ' ' + points[0].join(','));
        board.querySelector('.picture-fill').setAttribute('visibility','visible');
      }
      board.querySelector('.picture-details').setAttribute('visibility','visible');
      preview.setAttribute('visibility','hidden');
      for (const point of buttons) point.hidden = true;
      hint.hidden = true;
      board.setAttribute('aria-label','Figura completata: ' + name);
      finishRound('Hai disegnato: ' + name + '! ✨');
      return;
    }
    showGuide();
    $('feedback').textContent = 'Ora cerca il numero ' + (current + 1) + '.';
    if (keyboard) buttons[current].focus();
  }

  points.forEach(([x,y], i) => {
    const button = document.createElement('button');
    button.type = 'button';
    button.style.left = x / 3.6 + '%';
    button.style.top = y / 3.6 + '%';
    button.textContent = i + 1;
    button.setAttribute('aria-label','Punto ' + (i + 1));
    button.onclick = event => {
      if (event.detail === 0 || !suppressClick) connect(i,event.detail === 0);
    };
    buttons.push(button);
    board.append(button);
  });

  function distanceToPoint(index, event) {
    const box = buttons[index].getBoundingClientRect();
    return Math.hypot(event.clientX - box.x - box.width / 2,event.clientY - box.y - box.height / 2);
  }

  board.addEventListener('pointerdown', event => {
    if (gesture || !event.isPrimary || event.button !== 0 || current === points.length) return;
    suppressClick = false;
    const target = buttons.findIndex((button, i) => (i === current || i === current - 1) &&
      distanceToPoint(i,event) <= (i === current ? button.getBoundingClientRect().width / 2 + 3 : 12));
    if (target < 0) return;
    gesture = {id:event.pointerId,target,x:event.clientX,y:event.clientY,dragging:false};
  });

  function move(event) {
    if (event.pointerId !== gesture?.id || current === points.length) return;
    const dx = event.clientX - gesture.x;
    const dy = event.clientY - gesture.y;
    const distance = Math.hypot(dx,dy);
    if (!gesture.dragging) {
      if (distance < 6) return;
      gesture.dragging = true;
      suppressClick = true;
      board.setPointerCapture(event.pointerId);
      if (gesture.target === current) connect(current);
    }

    // Sample the pointer's movement so a fast swipe can still hit a dot.
    const steps = Math.ceil(distance / 4);
    for (let step = 1; step <= steps && current < points.length; step++) {
      const sample = {clientX:gesture.x + dx * step / steps,clientY:gesture.y + dy * step / steps};
      const radius = buttons[current].getBoundingClientRect().width / 2 + 3;
      if (distanceToPoint(current,sample) <= radius) connect(current);
    }
    gesture.x = event.clientX;
    gesture.y = event.clientY;
    if (current < points.length) {
      const box = board.getBoundingClientRect();
      preview.setAttribute('x1',points[current - 1][0]);
      preview.setAttribute('y1',points[current - 1][1]);
      preview.setAttribute('x2',(event.clientX - box.x) * 360 / box.width);
      preview.setAttribute('y2',(event.clientY - box.y) * 360 / box.height);
      preview.setAttribute('visibility','visible');
    }
  }

  function stop(event) {
    if (event.pointerId !== gesture?.id) return;
    gesture = undefined;
    preview.setAttribute('visibility','hidden');
  }
  board.addEventListener('pointermove', move);
  board.addEventListener('pointerup', event => {
    if (gesture?.dragging) move(event);
    stop(event);
  });
  board.addEventListener('pointercancel', stop);
  board.addEventListener('lostpointercapture', event => {
    if (event.target === board) stop(event);
  });
  board.addEventListener('pointerleave', event => {
    if (gesture && !gesture.dragging) stop(event);
  });

  const hint = document.createElement('button');
  hint.type = 'button';
  hint.className = 'plain picture-help';
  hint.textContent = 'Mostra il prossimo punto';
  hint.hidden = difficulty === 0;
  hint.onclick = () => {
    hinted = true;
    showGuide();
    $('feedback').textContent = 'Il prossimo numero è ' + (current + 1) + '.';
  };
  $('prompt').append(hint);
  showGuide();
}
