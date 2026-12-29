(() => {
  'use strict';
  const studio = document.querySelector('#studio');
  if (!studio || typeof window.createSky !== 'function') return;

  const colours = [
    [1, 'Gold', '#ffbc57'], [4, 'Glutrot', '#ff4b40'],
    [3, 'Eisblau', '#76baff'], [2, 'Violett', '#df88fa']
  ];
  const forms = [
    ['willow', 'Weide', 'M4 35C4 7 36 7 36 35 M10 35C10 7 30 7 30 35 M16 35Q16 3 20 15Q24 3 24 35 M20 15V37'],
    ['peony', 'Kugel', 'M20 3V16M20 24V37M3 20H16M24 20H37M8 8L17 17M23 23L32 32M8 32L17 23M23 17L32 8M15 8L17 13M25 8L23 13M15 32L17 27M25 32L23 27M8 15L13 17M8 25L13 23M32 15L27 17M32 25L27 23'],
    ['ring', 'Ring', 'M35 20A15 15 0 1 1 5 20A15 15 0 1 1 35 20Z'],
    ['palm', 'Palme', 'M20 36V17Q10 1 4 15M20 17Q30 1 36 15M20 17Q6 10 5 26M20 17Q34 10 35 26M20 17Q13 11 12 3M20 17Q27 11 28 3']
  ];

  function choices(group, title, list) {
    const labels = list.map(([value, name, visual], i) => {
      const icon = group === 'colour'
        ? '<span aria-hidden="true" class="studio-dot" style="--swatch:' + visual + '"></span>'
        : '<svg viewBox="0 0 40 40" aria-hidden="true"><path d="' + visual + '"/></svg>';
      return '<label><input type="radio" name="studio-' + group + '" value="' + value + '"' +
        (i === 0 ? ' checked' : '') + '><span class="studio-option">' + icon + name + '</span></label>';
    });
    return '<fieldset><legend>' + title + '</legend><div class="studio-choices">' +
      labels.join('') + '</div></fieldset>';
  }

  studio.innerHTML = `
    <p class="eyebrow">Show gestalten</p>
    <h2>Dein <em>Feuerwerk.</em></h2>
    <div class="studio-layout">
      <div class="studio-theatre">
        <button type="button" class="studio-sky" aria-label="Einzelnes Feuerwerk zünden">
          <canvas aria-hidden="true"></canvas>
        </button>
        <div class="studio-bar">
          <button type="button" class="studio-play">
            <svg aria-hidden="true"><use href="#play"/></svg>
            <span>Show abspielen</span>
          </button>
          <span class="studio-help">Tippe in den Himmel</span>
        </div>
      </div>
      <div class="studio-options">
        ${choices('colour', 'Farbe', colours)}
        ${choices('form', 'Form', forms)}
        <div class="studio-actions">
          <a class="pill studio-apply" href="#anfrage">In Anfrage übernehmen<svg aria-hidden="true"><use href="#spark"/></svg></a>
          <button type="button" class="studio-share">
            <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.85" stroke-linecap="round">
              <circle cx="18" cy="5" r="3"/><circle cx="6" cy="12" r="3"/><circle cx="18" cy="19" r="3"/><path d="M8.6 10.5 15.4 6.5M8.6 13.5l6.8 4"/>
            </svg>
            <span aria-live="polite">Show teilen</span>
          </button>
          <label class="studio-copy" hidden>Link zum Kopieren<input type="text" readonly></label>
        </div>
      </div>
    </div>`;

  const get = selector => studio.querySelector(selector);
  const scene = get('.studio-sky');
  const canvas = get('canvas');
  const play = get('.studio-play');
  const share = get('.studio-share');
  const shareText = get('.studio-share span');
  const manual = get('.studio-copy');
  const linkField = get('.studio-copy input');
  const motion = matchMedia('(prefers-reduced-motion: reduce)');
  const clock = () => performance.now() / 1000;

  // Timing and coordinates of the simulated display, independent of frame rate.
  const sequence = [
    [0, .50, .30], [.68, .25, .48], [.89, .75, .48],
    [1.50, .39, .29], [1.82, .61, .29],
    [2.67, .17, .51], [2.88, .83, .51], [3.15, .50, .23],
    [3.48, .33, .45], [3.70, .67, .45]
  ];
  const sample = [[0, .50, .28], [.25, .24, .45], [.44, .76, .45]];
  let visible = false, sky, pending = 0, start = 0, frame = 0, last = 0;
  let active = null, colour, form;
  let version = 0;
  function selection() {
    colour = colours.find(([n]) => n === Number(get('[name="studio-colour"]:checked').value));
    form = forms.find(([type]) => type === get('[name="studio-form"]:checked').value);
    studio.style.setProperty('--studio-tint', colour[2]);
    scene.setAttribute('aria-label', form[1] + ' in ' + colour[1] + ' zünden');
    version++;
    manual.hidden = true;
    shareText.textContent = 'Show teilen';
  }

  function playback(showing) {
    play.querySelector('use').setAttribute('href', showing ? '#pause' : '#play');
    play.querySelector('span').textContent = showing ? 'Show anhalten' : 'Show abspielen';
  }
  function stop() {
    if (frame) cancelAnimationFrame(frame);
    frame = 0;
    active = null;
    playback(false);
  }
  function still() {
    if (!sky || !visible || document.hidden) return;
    sky.reset();
    const now = clock();
    for (const [t, x, y] of sample) sky.shoot(x, y, now - 1.53 + t, colour[0], form[0], true);
    sky.paint(0, now, 0, true, true);
    sky.reset();
  }

  function draw(ms) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (ms - last < 23) {
      frame = requestAnimationFrame(draw);
      return;
    }
    last = ms;
    const now = ms / 1000;
    if (active) {
      while (pending < active.length && now >= start + active[pending][0]) {
        const [t, x, y] = active[pending++];
        sky.shoot(x, y, start + t, colour[0], form[0]);
      }
    }
    const live = sky.paint(0, now, 0, true, true);
    // Keep the finale on screen without an idle animation loop.
    if (active && now >= start + active[active.length - 1][0] + 1.28) {
      sky.reset();
      stop();
    } else if (active || live) {
      frame = requestAnimationFrame(draw);
    } else {
      still();
    }
  }
  function run(clip) {
    if (!sky || !visible || document.hidden) return;
    stop();
    sky.reset();
    start = clock();
    active = clip;
    pending = 0;
    playback(clip === sequence);
    frame = requestAnimationFrame(draw);
  }

  function updateVisibility() {
    stop();
    if (!visible || document.hidden) {
      sky?.reset();
      return;
    }
    if (!sky) sky = window.createSky(canvas);
    else sky.resize();
    still();
  }
  // Use only known options. A private note or tracking parameter is never shared.
  const params = new URLSearchParams(location.search);
  const selectedColour = colours.find(([, label]) => label.toLowerCase() === params.get('farbe'));
  const selectedForm = forms.find(([type]) => type === params.get('form'));
  if (selectedColour) get('[name="studio-colour"][value="' + selectedColour[0] + '"]').checked = true;
  if (selectedForm) get('[name="studio-form"][value="' + selectedForm[0] + '"]').checked = true;
  selection();
  if (location.hash === '#studio') studio.scrollIntoView({ block: 'start' });
  share.hidden = !['https:', 'http:'].includes(location.protocol);
  linkField.addEventListener('click', () => linkField.select());
  share.addEventListener('click', async () => {
    if (share.hidden) return;
    const url = new URL(location.origin);
    url.pathname = location.pathname;
    url.searchParams.set('farbe', colour[1].toLowerCase());
    url.searchParams.set('form', form[0]);
    url.hash = 'studio';
    const generation = ++version;
    manual.hidden = true;
    try {
      await navigator.clipboard.writeText(url.href);
      if (generation === version) shareText.textContent = 'Link kopiert';
    } catch {
      if (generation !== version) return;
      shareText.textContent = 'Show teilen';
      linkField.value = url.href;
      manual.hidden = false;
      linkField.focus({ preventScroll: true });
      linkField.select();
    }
  });
  if ('IntersectionObserver' in window) {
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateVisibility();
    });
    observer.observe(scene);
  } else {
    const check = () => {
      const box = scene.getBoundingClientRect();
      const inView = box.top < innerHeight && box.bottom > 0;
      if (inView !== visible) {
        visible = inView;
        updateVisibility();
      }
    };
    addEventListener('scroll', check, { passive: true });
    addEventListener('resize', check);
    check();
  }
  document.addEventListener('visibilitychange', updateVisibility);
  motion.addEventListener('change', updateVisibility);
  function resize() {
    if (sky && visible && !document.hidden) {
      sky.resize();
      if (!frame) still();
    }
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(scene);
  else addEventListener('resize', resize);

  studio.addEventListener('change', () => {
    selection();
    if (motion.matches) {
      stop();
      still();
    } else run(sample);
  });
  play.addEventListener('click', () => {
    if (active !== sequence) return run(sequence);
    stop();
    still();
  });
  scene.addEventListener('click', event => {
    if (!sky || !visible || document.hidden) return;
    const rect = scene.getBoundingClientRect();
    const x = event.detail ? (event.clientX - rect.left) / rect.width : .5;
    const y = event.detail ? (event.clientY - rect.top) / rect.height : .33;
    sky.shoot(x, y, clock(), colour[0], form[0]);
    if (!frame) frame = requestAnimationFrame(draw);
  });

  // Replace only our own original line. Keep any notes the visitor has edited.
  let previous = '';
  get('.studio-apply').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    stop();
    const field = document.getElementById('dream');
    const line = 'Mein Wunsch aus der Vorschau: ' + form[1] + ' in ' + colour[1] + '.';
    const lines = field.value.split('\n');
    const index = previous ? lines.lastIndexOf(previous) : -1;
    if (index >= 0) lines[index] = line;
    else if (!lines.includes(line)) {
      if (!lines[lines.length - 1]) lines.pop();
      lines.push(line);
    }
    const next = lines.join('\n');
    if (field.maxLength >= 0 && next.length > field.maxLength) field.maxLength = next.length;
    previous = line;
    field.value = next;
    field.dispatchEvent(new Event('input', { bubbles: true }));
  });
})();
