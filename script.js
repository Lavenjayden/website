/* The wording, prices, photos and contact details are in content.js. */
const $ = id => document.getElementById(id);

if (typeof SITE === 'undefined') {
  document.body.textContent = 'This page can’t load right now. If this is your site, content.js has a typing mistake: look for a missing quote mark or comma in your last change.';
  throw new Error('content.js could not be read');
}
const CONTACT = SITE.contact;

/* ---- Build the page from content.js ---- */
{
  const esc = v => String(v ?? '').replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  const slug = v => String(v).toLowerCase().replace(/[^a-z0-9]+/g, '-');
  const list = (title, items) => items.length ? `<h4>${title}</h4><ul>${items.map(i => `<li>${esc(i)}</li>`).join('')}</ul>` : '';

  document.querySelectorAll('[data-text]').forEach(el => { el.textContent = SITE[el.dataset.text]; });
  $('intro').textContent = SITE.intro.replaceAll('{price}', '$' + Math.min(...SITE.packages.map(p => p.price)));
  $('top-photo').src = $('lens-photo').src = SITE.topPhoto.file;
  $('top-photo').alt = SITE.topPhoto.describe;

  $('pair').innerHTML = SITE.packages.map((p, n) => {
    const outside = list('Exterior', p.exterior), inside = list('Interior', p.interior);
    return `<article class="${n ? 'premium' : 'basic'}">
      <header><h3>${esc(p.name)}</h3><p class="price">$${esc(p.price)}</p></header>
      ${p.note ? `<p class="plus">${esc(p.note)}</p>` : ''}
      ${n ? `<div class="cols"><div>${outside}</div><div>${inside}</div></div>` : outside + inside}
      <a class="btn ${n ? 'white' : 'ghost'}" href="#book" data-pick="${slug(p.name)}">Choose ${esc(p.name)}</a>
    </article>`;
  }).join('');
  $('addons').innerHTML = `<h3>${esc(SITE.addonsHeading)}</h3>`
    + SITE.addons.map(a => `<p>${esc(a.name)} <b>+$${esc(a.price)}</b></p>`).join('');
  $('addons').hidden = !SITE.addons.length;

  const photo = p => `<img src="${esc(p.file)}" loading="lazy" alt="${esc(p.describe)}">`;
  $('duo').innerHTML = SITE.sideBySide.map(photo).join('');
  // Wide and narrow photos alternate: wide-narrow, narrow-wide, and so on.
  $('grid').innerHTML = SITE.photos.map((p, n) =>
    `<figure class="${n % 4 === 0 || n % 4 === 3 ? 'l' : 's'}">${photo(p)}<figcaption>${esc(p.caption)}</figcaption></figure>`).join('');

  const option = (type, name, id, item, sign, on) => `<label class="opt"><input type="${type}" name="${name}" id="${id}" value="${esc(item.name)}" data-price="${esc(item.price)}"${on ? ' checked' : ''}><span>${esc(item.name)} <b>${sign}$${esc(item.price)}</b></span></label>`;
  $('package-options').innerHTML = SITE.packages.map((p, n) => option('radio', 'package', 'p-' + slug(p.name), p, '', n === SITE.packages.length - 1)).join('');
  $('addon-options').innerHTML = SITE.addons.map(a => option('checkbox', 'addon', 'a-' + slug(a.name), a, '+')).join('');
  $('addon-options').closest('fieldset').hidden = !SITE.addons.length;
}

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
