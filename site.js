// RadMastery website. Three small parts: the light over the hand, 75 to 100, the video.
const still = matchMedia('(prefers-reduced-motion: reduce)').matches;
const byId = id => document.getElementById(id);

// 1. The light over the hand. All numbers are parts of the picture.
{
  const stage = byId('stage'), button = byId('expose'), flash = byId('flash');
  const field = {l: .411, r: .752, t: .204, b: .81};
  const small = {w: .18, h: .28};
  const rest = {x: .585, y: .47, ...small};
  const full = {x: (field.l + field.r) / 2, y: (field.t + field.b) / 2, w: field.r - field.l, h: field.b - field.t};
  let now = still ? {...rest} : {x: .55, y: .66, ...small}, goal = {...rest}, speed = .045, open = false, frame = 0;

  const clamp = (v, a, b) => Math.min(b, Math.max(a, v));
  const draw = () => {
    const set = (k, v) => stage.style.setProperty(k, (v * 100).toFixed(3) + '%');
    set('--l', now.x - now.w / 2); set('--r', 1 - now.x - now.w / 2);
    set('--t', now.y - now.h / 2); set('--b', 1 - now.y - now.h / 2);
    set('--w', now.w); set('--h', now.h);
    set('--x', now.x / now.w - .5); set('--y', now.y / now.h - .5);
  };
  const step = () => {
    let far = 0;
    for (const k in now) { const d = goal[k] - now[k]; now[k] += d * speed; far = Math.max(far, Math.abs(d)); }
    draw();
    frame = far > .0004 ? requestAnimationFrame(step) : 0;
  };
  const go = () => { if (still) { now = {...goal}; draw(); } else if (!frame) frame = requestAnimationFrame(step); };
  const aim = (x, y) => {
    if (open) return;
    speed = .2;
    goal = {x: clamp(x, field.l + small.w / 2, field.r - small.w / 2), y: clamp(y, field.t + small.h / 2, field.b - small.h / 2), ...small};
    go();
  };
  // A mouse moves the light at once. A finger taps or drags sideways, so scrolling the page leaves it alone.
  const follow = e => { const r = stage.getBoundingClientRect(); aim((e.clientX - r.left) / r.width, (e.clientY - r.top) / r.height); };
  let start = null, dragging = false;
  stage.addEventListener('pointerdown', e => { start = {x: e.clientX, y: e.clientY}; dragging = false; });
  stage.addEventListener('pointermove', e => {
    if (e.pointerType !== 'mouse' && !dragging) {
      if (!start) return;
      const dx = Math.abs(e.clientX - start.x), dy = Math.abs(e.clientY - start.y);
      if (dx < 8 || dx < dy) return;
      dragging = true;
    }
    follow(e);
  });
  stage.addEventListener('pointerup', e => { if (e.pointerType !== 'mouse' && !dragging) follow(e); start = null; dragging = false; });
  stage.addEventListener('pointercancel', () => { start = null; dragging = false; });
  stage.addEventListener('keydown', e => {
    const move = {ArrowLeft: [-.03, 0], ArrowRight: [.03, 0], ArrowUp: [0, -.04], ArrowDown: [0, .04]}[e.key];
    if (move) { e.preventDefault(); aim(goal.x + move[0], goal.y + move[1]); }
  });
  button.addEventListener('click', () => {
    open = !open;
    button.textContent = open ? 'Back to the light' : 'Expose';
    if (open) {
      goal = {...full}; now = {...full}; draw();
      flash.classList.remove('on'); void flash.offsetWidth; flash.classList.add('on');
    } else { speed = .16; goal = {...rest}; go(); }
  });
  draw(); go();
}

// 2. The turned hand: 75 points, then 100.
{
  const box = byId('feedback'), num = byId('num'), title = byId('why'), text = byId('how'), button = byId('fix');
  let run = 0;
  const count = (from, to) => {
    const id = ++run, start = performance.now();
    const tick = t => {
      if (id !== run) return;
      const u = still ? 1 : Math.min(1, Math.max(0, (t - start) / 800));
      num.textContent = Math.round(from + (to - from) * (1 - (1 - u) ** 4));
      if (u < 1) requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  };
  button.addEventListener('click', () => {
    const ok = box.classList.toggle('fixed');
    count(Number(num.textContent), ok ? 100 : 75);
    title.textContent = ok ? 'All criteria met' : 'The hand is not turned right';
    text.textContent = ok ? 'Ready for the next exam.' : 'The thumb side of the hand is off the detector.';
    button.textContent = ok ? 'See the mistake again' : 'Turn the palm flat';
  });
}

// 3. The video opens in a dialog and loads only then.
{
  const dialog = byId('video'), video = dialog.querySelector('video');
  byId('watch').addEventListener('click', () => { dialog.showModal(); video.play().catch(() => {}); });
  dialog.addEventListener('click', e => { if (e.target === dialog || e.target.closest('button')) dialog.close(); });
  dialog.addEventListener('close', () => video.pause());
}
