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

const toggle = document.querySelector('#motion');
const reduced = matchMedia('(prefers-reduced-motion: reduce)');
function setMotion(active) {
  document.body.classList.toggle('paused', !active);
  if (active) document.body.classList.add('playing');
  toggle.textContent = active ? 'Ⅱ Pause motion' : '▷ Play motion';
  toggle.hidden = false;
}
toggle.onclick = () => setMotion(document.body.classList.contains('paused'));
reduced.onchange = () => {
  document.body.classList.remove('playing');
  setMotion(!reduced.matches);
};
setMotion(!reduced.matches);

// Animate once on entry. Content stays visible without JavaScript.
if ('IntersectionObserver' in window) {
  const observer = new IntersectionObserver(entries => {
    let delay = 0;
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      observer.unobserve(target);
      if (document.body.classList.contains('paused') || reduced.matches) continue;
      target.style.setProperty('--delay', delay + 'ms');
      target.classList.add('arrived');
      delay = Math.min(delay + 55, 330);
    }
  });
  document.querySelectorAll('.provider, .tools li, .career-note, .project, .socials a')
    .forEach(item => observer.observe(item));
}
