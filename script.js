/* ---- Your contact details. Fill these in and the site uses them everywhere. ----
   phone:     the booking button opens a pre-written text message
   email:     used for bookings when there is no phone number
   instagram: your handle, without the @. With no phone or email, customers copy
              the request and paste it into an Instagram message to you          */
const CONTACT = { phone: '', email: 'Sniperdetailing4@gmail.com', instagram: 'sniperdetailing' };

const $ = id => document.getElementById(id);

/* ---- Scope: magnifies the hero photo under it ---- */
{
  const stage = $('stage'), scope = $('scope'), view = scope.querySelector('.lens img');
  const ZOOM = 1.9;
  let x = .52, y = .55;            // centre of the scope, as a share of the photo
  let sweep = 0;

  const draw = () => {
    const w = stage.clientWidth, h = stage.clientHeight, r = scope.offsetWidth / 2;
    view.style.width = w * ZOOM + 'px';
    view.style.height = h * ZOOM + 'px';
    view.style.transform = `translate(${r - x * w * ZOOM}px,${r - y * h * ZOOM}px)`;
    scope.style.transform = `translate(${x * w - r}px,${y * h - r}px)`;
    scope.style.visibility = 'visible';
  };
  const clamp = v => Math.min(.97, Math.max(.03, v));
  const moveTo = (nx, ny) => { x = clamp(nx); y = clamp(ny); draw(); };
  const stop = () => cancelAnimationFrame(sweep);
  const follow = e => {
    const b = stage.getBoundingClientRect();
    moveTo((e.clientX - b.left) / b.width, (e.clientY - b.top) / b.height);
  };

  // Mouse: the scope follows the pointer. Touch: drag it, or tap where to look.
  stage.addEventListener('pointermove', e => {
    if (e.pointerType === 'mouse' || scope.hasPointerCapture(e.pointerId)) { stop(); follow(e); }
  });
  scope.addEventListener('pointerdown', e => { stop(); scope.setPointerCapture(e.pointerId); });
  stage.addEventListener('click', e => { if (e.detail && !scope.contains(e.target)) { stop(); follow(e); } });
  scope.addEventListener('keydown', e => {
    const d = { ArrowLeft: [-.04, 0], ArrowRight: [.04, 0], ArrowUp: [0, -.04], ArrowDown: [0, .04] }[e.key];
    if (d) { e.preventDefault(); stop(); moveTo(x + d[0], y + d[1]); }
  });
  const resize = new ResizeObserver(draw);
  resize.observe(stage);

  // One slow pass across the car when the page opens.
  if (!matchMedia('(prefers-reduced-motion: reduce)').matches) {
    const end = [x, y], start = [.12, .5], t0 = performance.now();
    const step = t => {
      const p = Math.min(1, Math.max(0, (t - t0) / 2200)), k = 1 - Math.pow(1 - p, 3);
      moveTo(start[0] + (end[0] - start[0]) * k, start[1] + (end[1] - start[1]) * k);
      if (p < 1) sweep = requestAnimationFrame(step);
    };
    sweep = requestAnimationFrame(step);
  }
}

/* ---- Booking ---- */
{
  const form = $('form'), KEY = 'sniper-booking';
  const digits = CONTACT.phone.replace(/[^\d+]/g, '');
  const handle = encodeURIComponent(CONTACT.instagram);
  const profile = 'https://www.instagram.com/' + handle + '/', dm = 'https://ig.me/m/' + handle;
  const link = (parent, href, label) => {
    const a = document.createElement('a');
    a.href = href; a.textContent = label;
    if (href.startsWith('https')) { a.target = '_blank'; a.rel = 'noopener'; }
    parent.append(a);
  };
  const now = new Date();
  $('day').min = [now.getFullYear(), now.getMonth() + 1, now.getDate()].map(n => String(n).padStart(2, '0')).join('-');

  const total = () => [...form.querySelectorAll('[data-price]:checked')].reduce((s, i) => s + +i.dataset.price, 0);
  const text = () => {
    const pack = form.elements.package.value;
    const extras = [...form.querySelectorAll('[name=addon]:checked')].map(i => i.value.toLowerCase());
    const name = $('name').value.trim(), car = $('car').value.trim(), day = $('day').value;
    const when = day && new Date(day + 'T12:00').toLocaleDateString('en-CA', { weekday: 'long', month: 'long', day: 'numeric' });
    return `Hi${name ? `, it’s ${name}` : ''}. I’d like to book the ${pack} package`
      + (extras.length ? ` with ${extras.join(' and ')}` : '')
      + (car ? ` for my ${car}` : '') + (when ? ` on ${when}` : '') + `. Total: $${total()}.`;
  };
  const update = () => {
    $('total').textContent = '$' + total();
    $('message').textContent = text();
    $('status').textContent = '';
    try {
      sessionStorage.setItem(KEY, JSON.stringify([...form.querySelectorAll('input')].map(i => [i.id, i.type === 'radio' || i.type === 'checkbox' ? i.checked : i.value])));
    } catch {}
  };

  // Keep a half-finished request if the page reloads.
  try {
    for (const [id, v] of JSON.parse(sessionStorage.getItem(KEY)) || []) {
      const field = $(id);
      if (field) typeof v === 'boolean' ? field.checked = v : field.value = v;
    }
  } catch {}

  $('send').textContent = digits ? 'Text booking request' : CONTACT.email ? 'Email booking request' : 'Copy booking request';
  form.addEventListener('input', update);
  form.addEventListener('submit', async e => {
    e.preventDefault();
    const body = encodeURIComponent(text());
    if (digits) { location.href = `sms:${digits}?&body=${body}`; return; }
    if (CONTACT.email) {
      location.href = `mailto:${CONTACT.email}?subject=${encodeURIComponent('Detail booking')}&body=${body}`;
      // Some browsers have no email app set up, so offer another way to send it.
      let copied = false;
      try { await navigator.clipboard.writeText(text()); copied = true; } catch {}
      $('status').textContent = `If your email app didn’t open, ${copied ? 'paste the request (it’s copied)' : 'copy the request above'} into an email to ${CONTACT.email}.`;
      return;
    }
    try {
      await navigator.clipboard.writeText(text());
      $('status').textContent = 'Copied. ';
    } catch {
      getSelection().selectAllChildren($('message'));
      $('status').textContent = 'Your browser blocked copying. The request above is selected, so you can copy it yourself. ';
    }
    if (CONTACT.instagram) link($('status'), dm, 'Open Instagram and paste it in a message');
    else $('status').append('Send it to Sniper Detailing to request your spot.');
  });
  document.querySelectorAll('[data-pick]').forEach(a => a.addEventListener('click', () => {
    $('p-' + a.dataset.pick).checked = true;
    update();
  }));
  update();

  if (digits) link($('contact'), 'tel:' + digits, CONTACT.phone);
  if (CONTACT.email) link($('contact'), 'mailto:' + CONTACT.email, CONTACT.email);
  if (CONTACT.email) {
    $('ask').append('Questions first? Email ');
    link($('ask'), 'mailto:' + CONTACT.email, CONTACT.email);
  } else if (CONTACT.instagram) {
    $('ask').append('Questions first? Message ');
    link($('ask'), dm, '@' + CONTACT.instagram);
    $('ask').append(' on Instagram.');
  }
  if (CONTACT.instagram) {
    link($('contact'), profile, 'Instagram @' + CONTACT.instagram);
  }
}
