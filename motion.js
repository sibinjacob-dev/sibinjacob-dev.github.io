// Obfuscation for simple scrapers. These public destinations are reversible.
const destinations = {
  "email": "bWFpbHRvOnNpYmluamFjb2IxNjhAZ21haWwuY29t",
  "whatsapp": "aHR0cHM6Ly93YS5tZS85MTgwNzUzOTExMDM=",
  "linkedin": "aHR0cHM6Ly93d3cubGlua2VkaW4uY29tL2luL3NpYmluamFjb2Iv",
  "instagram": "aHR0cHM6Ly93d3cuaW5zdGFncmFtLmNvbS9zaWJpbmphY29iXy8=",
  "facebook": "aHR0cHM6Ly93d3cuZmFjZWJvb2suY29tL3NpYmludGhhbm5pY2thbA=="
};

for (const link of document.querySelectorAll('[data-contact]')) {
  const activate = event => {
    if (event.type === 'auxclick' && event.button !== 1) return;
    link.href = atob(destinations[link.dataset.contact]);
    setTimeout(() => { link.href = '#contact'; }, 0);
  };
  link.addEventListener('click', activate);
  link.addEventListener('auxclick', activate);
}

const copy = document.querySelector('#copy');
const reveal = document.querySelector('#reveal');
const address = document.querySelector('#address');
const getEmail = () => atob(destinations.email).slice('mailto:'.length);
function showAddress() {
  address.textContent = getEmail();
  address.hidden = false;
  reveal.hidden = true;
  address.focus();
}
reveal.hidden = false;
reveal.onclick = showAddress;
copy.hidden = !navigator.clipboard;
copy.onclick = async () => {
  try {
    await navigator.clipboard.writeText(getEmail());
    copy.textContent = 'Copied!';
  } catch {
    showAddress();
    copy.textContent = 'Select the address to copy';
  }
  setTimeout(() => copy.textContent = 'Copy email', 2400);
};

const canvas = document.querySelector('canvas');
const ctx = canvas.getContext('2d');
const toggle = document.querySelector('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
const {sin, cos, hypot, PI} = Math;

// Build circular cross sections perpendicular to a trefoil curve.
const points = [];
for (let i = 0; i < 240; i++) {
  const t = i * PI / 120;
  const x = sin(t) + 2*sin(2*t);
  const y = cos(t) - 2*cos(2*t);
  const z = -sin(3*t);
  const dx = cos(t) + 4*cos(2*t);
  const dy = -sin(t) + 4*sin(2*t);
  const dz = -3*cos(3*t);
  const r = hypot(dx,dy);
  const length = hypot(r,dz);
  for (let j = 0; j < 72; j++) {
    const a = j * PI / 36;
    const u = .77*cos(a)/r;
    const v = .77*sin(a)/length;
    points.push([x-dy*u-dx*dz*v/r, y+dx*u-dy*dz*v/r, z+r*v]);
  }
}

let time = 0, target = 0, tilt = 0, frame, last;
function draw() {
  const size = Math.round(canvas.clientWidth * Math.min(devicePixelRatio,2));
  if (canvas.width !== size) canvas.width = canvas.height = size;
  ctx.clearRect(0,0,size,size);
  const scale = size/8;
  ctx.setTransform(scale,0,0,scale,size/2,size/2);
  const a = .32 + .44*sin(time*.6) + tilt;
  const b = time*.24 + .25;
  const ca = cos(a), sa = sin(a), cb = cos(b), sb = sin(b);
  ctx.fillStyle = '#2435fc';
  for (const [x,y,z] of points) {
    const h = y*ca-z*sa;
    const depth = (z*ca+y*sa+4)/8;
    const d = .012+.045*depth;
    ctx.globalAlpha = .12+.88*depth;
    ctx.fillRect(x*cb-h*sb,h*cb+x*sb,d,d);
  }
  ctx.resetTransform();
}
function tick(now) {
  if (now-last >= 32) {
    time += Math.min(now-last,60)/1000;
    last = now;
    tilt += (target-tilt)*.09;
    draw();
  }
  frame = requestAnimationFrame(tick);
}
function setMotion(active) {
  cancelAnimationFrame(frame);
  document.body.classList.toggle('paused', !active);
  toggle.textContent = active ? 'Ⅱ Pause motion' : '▷ Play motion';
  toggle.hidden = false;
  frame = null;
  if (active) {
    last = performance.now();
    frame = requestAnimationFrame(tick);
  }
}
toggle.onclick = () => setMotion(frame === null);
window.addEventListener('pointermove', e => target = (e.clientX/innerWidth-.5)*.9);
window.addEventListener('resize', draw);
reduced.onchange = () => setMotion(!reduced.matches);
draw();
setMotion(!reduced.matches);

// Animate once on entry. Content stays visible without JavaScript.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    let delay = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (frame === null || reduced.matches) continue;
      target.style.setProperty('--delay', delay + 'ms');
      target.classList.add('arrived');
      delay = Math.min(delay + 55, 330);
    }
  });
  document.querySelectorAll('.provider, .tools li, .career-note, .project, .socials a')
    .forEach(item => observer.observe(item));
}
