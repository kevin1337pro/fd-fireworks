(() => {
  'use strict';
  const studio = document.querySelector('#studio');
  if (!studio || typeof window.createSky !== 'function') return;

  // Explicit IDs keep existing shared shows stable if the palette is reordered.
  const colours = [
    [1, 'Gold', '#ffbc57'], [4, 'Glutrot', '#ff5356'], [2, 'Violett', '#cf88ff'],
    [3, 'Eisblau', '#60adff'], [5, 'Türkis', '#42e1c4'], [6, 'Silber', '#e1ebff']
  ];
  const forms = [
    ['willow', 'Weide', 'w'], ['peony', 'Kugel', 'k'], ['ring', 'Ring', 'r'],
    ['palm', 'Palme', 'p'], ['heart', 'Herz', 'h'], ['spiral', 'Spirale', 's']
  ];
  const intensities = [[1, 'Sanft'], [2, 'Kräftig'], [3, 'Intensiv']];
  const chapters = ['Auftakt', 'Hauptteil', 'Finale'];
  const presets = [
    ['Festival', '1w2-3k2-2p3'], ['Polarlicht', '5s1-2r2-3w3'], ['Romantik', '4h2-6p1-1w3']
  ];
  const seconds = 15;
  const colourOf = id => colours.find(([n]) => n === id);
  const formOf = id => forms.find(([type]) => type === id);
  const encode = acts => acts.map(a => a.colour + formOf(a.form)[2] + a.intensity).join('-');
  function decode(value) {
    if (!value || value.length !== 11) return;
    const parts = value.split('-');
    if (parts.length !== 3) return;
    const result = [];
    for (const part of parts) {
      const colour = colourOf(Number(part[0]));
      const form = forms.find(f => f[2] === part[1]);
      const intensity = Number(part[2]);
      if (part.length !== 3 || !colour || !form || !intensities.some(i => i[0] === intensity)) return;
      result.push({colour: colour[0], form: form[0], intensity});
    }
    return result;
  }
  function initialShow() {
    const params = new URLSearchParams(location.search);
    const shared = decode(params.get('show'));
    if (shared) return shared;
    const colour = colours.find(([, name]) => name.toLowerCase() === params.get('farbe'));
    const form = formOf(params.get('form'));
    if (colour || form) return [1, 2, 3].map(intensity => ({
      colour: colour?.[0] ?? 1, form: form?.[0] ?? 'willow', intensity
    }));
    return decode(presets[0][1]);
  }

  // Draw the six motifs in the same colour as their chapter on the timeline.
  const paths = {
    willow: 'M3 32C3 1 37 1 37 32M7 35C7 3 33 3 33 35M12 32C12 3 28 3 28 32M16 36C16 1 24 1 24 36M20 14V32M8 14Q20 4 32 14',
    peony: Array.from({length: 24}, (_,i) => {
      const r = i%2 ? 13 : 17;
      return '<path transform="rotate(' + i*15 + ' 20 20)" d="M20 16V' + (22-r) + 'm0 -2v-.4"/>';
    }).join(''),
    ring: '<circle cx="20" cy="20" r="16" stroke-dasharray=".4 3.8" stroke-width="2.65"/><circle cx="20" cy="20" r="11.5" stroke-dasharray=".1 4.4" opacity=".8"/>',
    palm: 'M20 36V19C11 4 5 9 2 14M20 19C29 4 35 9 38 14M20 19Q7 11 4 26M20 19Q33 11 36 26M20 19Q8 19 11 31M20 19Q32 19 29 31M20 19Q16 2 11 4M20 19Q24 2 29 4M20 15V6',
    heart: '<path d="M20 34C17 31 3 21 3 14C3 4 15 2 20 11C25 2 37 4 37 14C37 21 23 31 20 34Z" stroke-dasharray=".6 3.2" stroke-width="2.5"/><path d="M20 28Q5 16 10 12Q14 8 20 17Q26 8 30 12Q35 16 20 28" opacity=".7"/>',
    spiral: '<path d="M20 20C21 14 29 18 26 24C22 33 8 28 9 17C10 2 33 2 36 17C39 33 20 44 8 33Q1 27 3 16" stroke-dasharray="1 3" stroke-width="2.6"/>'
  };
  const motif = form => '<svg class="studio-motif" viewBox="0 0 40 40" aria-hidden="true">' +
    (paths[form][0] === 'M' ? '<path d="' + paths[form] + '"/>' : paths[form]) + '</svg>';
  const icons = {
    random: 'M3 6h2c6 0 8 12 14 12h2m-3-3 3 3-3 3M3 18h2c2 0 3-1 5-3m4-6q2-3 5-3h2m-3-3 3 3-3 3',
    undo: 'M9 5 3 11l6 6M3 11h11q7 0 7 8',
    pointer: 'm4 4 16 7-7 2-2 7zM14 14l6 6',
    camera: 'M3 7h4l2-3h6l2 3h4q1 0 1 2v9q0 2-2 2H4q-2 0-2-2V9q0-2 1-2ZM16 13a4 4 0 1 0-8 0 4 4 0 0 0 8 0',
    volume: 'M3 9h4l5-4v14l-5-4H3zM16 8q4 4 0 8M19 5q7 7 0 14',
    mute: 'M3 9h4l5-4v14l-5-4H3zM16 10l5 5m0-5-5 5',
    expand: 'M4 10V4h6m4 0h6v6m0 4v6h-6m-4 0H4v-6',
    shrink: 'M10 4v6H4m16 0h-6V4m0 16v-6h6M4 14h6v6',
    loop: 'M3 11V9q0-3 3-3h14m-3-3 3 3-3 3M21 13v2q0 3-3 3H4m3 3-3-3 3-3',
    share: 'M15 5a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM3 12a3 3 0 1 0 6 0 3 3 0 0 0-6 0Zm12 7a3 3 0 1 0 6 0 3 3 0 0 0-6 0ZM9 10.5 15 7M9 13.5l6 3.5',
    close: 'M5 5l14 14M5 19 19 5',
    check: 'M5 12l5 5 9-10'
  };
  const icon = key => '<svg class="studio-icon ' + key + '" viewBox="0 0 24 24" aria-hidden="true"><path d="' + icons[key] + '"/></svg>';
  const tool = (key, name, extra = '') => '<button type="button" class="studio-tool studio-' + key + '" aria-label="' + name + '" title="' + name + '" ' + extra + '>' + icon(key) + '</button>';
  function choices(group, title, list) {
    const items = list.map(([value, name, visual]) => {
      const symbol = group === 'colour' ? '<i style="--swatch:' + visual + '">' + icon('check') + '</i>'
        : group === 'form' ? motif(value) : '';
      return '<label title="' + name + '"><input type="radio" name="studio-' + group + '" value="' +
        value + '"><span class="studio-option">' + symbol + '<span>' + name + '</span></span></label>';
    });
    return '<fieldset class="studio-' + group + '"><legend>' + title + '</legend><div class="studio-choices">' +
      items.join('') + '</div></fieldset>';
  }
  const templates = presets.map(([label, code]) => {
    const dots = decode(code).map(a => '<i style="background:' + colourOf(a.colour)[2] + '"></i>').join('');
    return '<button class="studio-preset" type="button" data-code="' + code + '"><span aria-hidden="true">' + dots + '</span>' + label + '</button>';
  });
  studio.innerHTML = `
    <div class="studio-heading">
      <div><p class="eyebrow">Show-Designer</p><h2>Dein <em>Feuerwerk.</em></h2></div>
      <div class="studio-presets" role="group" aria-label="Showvorlagen">
        ${templates.join('')}
        <button type="button" class="studio-shuffle studio-tool" title="Zufällige Show" aria-label="Zufällige Show">${icon('random')}</button>
      </div>
    </div>
    <div class="studio-layout">
      <div class="studio-preview">
        <div class="studio-theatre">
          <button type="button" class="studio-sky" aria-label="Feuerwerk zünden">
            <canvas aria-hidden="true"></canvas>
          </button>
          <div class="studio-top">
            <span class="studio-help">${icon('pointer')} In den Himmel tippen</span>
            <button type="button" class="studio-sound studio-tool" aria-pressed="false" aria-label="Ton einschalten" title="Ton einschalten">${icon('mute')}${icon('volume')}</button>
            ${tool('camera', 'Bild speichern')}
            ${tool('expand', 'Große Ansicht öffnen')}
          </div>
          <div class="studio-bar">
            <button type="button" class="studio-play" aria-label="Show abspielen"><svg aria-hidden="true"><use href="#play"/></svg></button>
            <span class="studio-time">0:00</span>
            <input class="studio-seek" type="range" min="0" max="${seconds * 100}" value="0" aria-label="Zeit in deiner Show">
            <span class="studio-duration">0:15</span>
            ${tool('loop', 'Endlosschleife', 'aria-pressed="false"')}
          </div>
          <span class="studio-feedback" role="status"></span>
        </div>
        <div class="studio-chapters" role="group" aria-label="Abschnitt zum Bearbeiten wählen">
          ${chapters.map((name,i) => `<button type="button" class="studio-chapter" aria-controls="studio-editor">
            <span class="studio-emblem"></span><span><b>${name}</b><small></small></span></button>`).join('')}
        </div>
      </div>
      <div class="studio-options" id="studio-editor">
        <div class="studio-edit"><h3></h3>${tool('undo', 'Änderung rückgängig machen', 'disabled')}</div>
        ${choices('colour', 'Farbe', colours)}
        ${choices('form', 'Effekt', forms)}
        ${choices('intensity', 'Intensität', intensities)}
        <div class="studio-actions">
          <a class="pill studio-apply" href="#anfrage">In Anfrage übernehmen<svg aria-hidden="true"><use href="#spark"/></svg></a>
          <button type="button" class="studio-share" aria-haspopup="dialog">${icon('share')} Teilen</button>
        </div>
      </div>
    </div>
    <dialog class="studio-copy" aria-labelledby="share-title">
      ${tool('close','Fenster schließen')}
      <p class="eyebrow">Show-Designer</p>
      <h2 id="share-title">Show <em>teilen.</em></h2>
      <p>Der Link enthält deine drei Abschnitte. Angaben aus der Anfrage bleiben privat.</p>
      <input type="text" readonly aria-label="Link zu deiner Show">
      <button type="button" class="pill studio-copy-button">Link kopieren</button>
      <span role="status"></span>
    </dialog>
    <dialog class="studio-cinema" aria-label="Feuerwerk in großer Ansicht"></dialog>`;

  const get = selector => studio.querySelector(selector);
  const all = selector => [...studio.querySelectorAll(selector)];
  const scene = get('.studio-sky'), canvas = get('canvas'), stage = get('.studio-theatre');
  const play = get('.studio-play'), seek = get('.studio-seek'), loop = get('.studio-loop');
  const tabs = all('.studio-chapter'), buttons = all('.studio-preset'), undo = get('.studio-undo');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  const clock = () => performance.now() / 1000;
  let acts = initialShow(), selected = 0;
  const changes = [];

  // Arrange each act independently. A higher intensity adds staggered
  // counterpoints and wider pairs, rather than speeding up the whole show.
  function score() {
    const cues = [];
    function add(act, time, x, y, radius, level = 1, lead = .68, source = act) {
      const choice = acts[source];
      if (acts[act].intensity < level) return;
      cues.push([time, x, y, radius, choice.colour, choice.form, lead, Math.round(time * 1000 + x * 100)]);
    }
    function pair(act, t, x, y, radius, level, delay = .1, source = act) {
      add(act, t, x, y, radius, level, .61, source);
      add(act, t + delay, 1-x, y, radius, level, .61, source);
    }
    add(0, .8, .50, .33, .34, 1, .77);
    pair(0, 1.24, .20, .52, .17, 3);
    add(0, 2.24, .25, .48, .24);
    add(0, 2.68, .75, .40, .27, 2);
    add(0, 3.84, .54, .33, .32);
    pair(0, 4.24, .18, .56, .17, 2);
    add(1, 5.52, .32, .32, .29, 1, .52);
    add(1, 5.89, .69, .43, .25, 2);
    pair(1, 6.35, .15, .55, .16, 3);
    add(1, 6.96, .57, .31, .31);
    add(1, 7.42, .24, .44, .23, 2);
    pair(1, 8.13, .27, .49, .24, 1, .26);
    add(1, 8.97, .5, .28, .32, 2);
    pair(1, 9.40, .13, .56, .15, 3);
    pair(2, 10.63, .22, .39, .25, 1, .14);
    add(2, 11.01, .5, .29, .31, 2);
    pair(2, 11.63, .12, .53, .16, 3, .09, 0);
    add(2, 12.02, .38, .36, .27);
    add(2, 12.22, .62, .36, .27, 2);
    pair(2, 12.87, .21, .45, .23, 2, .08, 1);
    add(2, 13.41, .5, .3, .31, 3, .86, 0);
    add(2, 14.02, .5, .36, .36, 1, .86);
    pair(2, 14.24, .19, .45, .23, 1, .1);
    pair(2, 14.49, .34, .6, .13, 3, .06, 1);
    return cues;
  }

  // The cover previews the selected effect at centre with the other two
  // chapters at its sides. Freeze on an open burst instead of a black sky.
  const peak = 1.9;
  function poster() {
    const a = acts[selected], b = acts[(selected+1)%3], c = acts[(selected+2)%3];
    const cues = [
      [.91, .49, .34, .36, a.colour, a.form, .61, 70],
      [1.13, .204, .49, .225, b.colour, b.form, .54, 51],
      [1.26, .79, .43, .25, c.colour, c.form, .58, 52]
    ];
    if (a.intensity > 1) {
      cues.push([1.54, .345, .63, .122, a.colour, a.form, .48, 41],
                [1.6, .66, .595, .148, a.colour, a.form, .42, 42]);
    }
    if (a.intensity > 2) {
      cues.push([1.4, .11, .33, .13, c.colour, c.form, .6, 43],
                [1.44, .90, .59, .156, b.colour, b.form, .6, 44]);
    }
    return cues;
  }

  function label(button, text) {
    button.setAttribute('aria-label', text);
    button.title = text;
  }
  function editor() {
    const act = acts[selected], tint = colourOf(act.colour)[2];
    studio.style.setProperty('--studio-tint', tint);
    get('.studio-edit h3').textContent = chapters[selected] + ' bearbeiten';
    get('.studio-colour legend').dataset.selected = colourOf(act.colour)[1];
    label(scene, formOf(act.form)[1] + ' in ' + colourOf(act.colour)[1] + ' zünden');
    for (const [key, value] of Object.entries(act)) {
      get('[name="studio-' + key + '"][value="' + value + '"]').checked = true;
    }
    tabs.forEach((tab, i) => tab.setAttribute('aria-pressed', i === selected));
  }
  function reflect() {
    const code = encode(acts);
    buttons.forEach(b => b.setAttribute('aria-pressed', b.dataset.code === code));
    tabs.forEach((tab, i) => {
      const a = acts[i], colour = colourOf(a.colour), form = formOf(a.form);
      tab.style.setProperty('--chapter-tint', colour[2]);
      tab.querySelector('.studio-emblem').innerHTML = motif(a.form);
      tab.querySelector('small').textContent = form[1] + ' · ' + colour[1];
      label(tab, chapters[i] + ' bearbeiten – ' + form[1] + ' in ' + colour[1] + ', ' + intensities[a.intensity-1][1]);
    });
    undo.disabled = !changes.length;
    editor();
  }

  let sky, visible = false, frame = 0, last = -Infinity;
  let playing = false, sampling = false, preview = true, position = 0, started = 0;
  let currentIcon = '', lastTime = -1;
  const timecode = t => '0:' + String(Math.floor(t)).padStart(2, '0');
  function transport() {
    const next = playing ? 'pause' : position >= seconds ? 'again' : 'play';
    if (next !== currentIcon) {
      currentIcon = next;
      play.querySelector('use').setAttribute('href', '#' + next);
      label(play, playing ? 'Show pausieren' : next === 'again' ? 'Show wiederholen' : 'Show abspielen');
    }
    if (lastTime === position) return;
    lastTime = position;
    const time = timecode(position);
    seek.value = Math.round(position * 100);
    seek.style.setProperty('--progress', (position / seconds * 100) + '%');
    const chapter = Math.min(2, Math.floor(position / 5));
    if (!preview && selected !== chapter) {
      selected = chapter;
      editor();
    }
    if (get('.studio-time').textContent !== time) get('.studio-time').textContent = time;
    seek.setAttribute('aria-valuetext', time + ' von 0:15, ' + chapters[chapter]);
  }
  function wake() {
    if (!frame && visible && !document.hidden) frame = requestAnimationFrame(draw);
  }
  function render(now, silent = true) {
    if (!sky || !visible || document.hidden) return false;
    const t = preview ? (sampling ? Math.min(peak, now - started) : peak) : position;
    return sky.paint(t, now, 0, silent, true);
  }
  function draw(ms) {
    frame = 0;
    if (!visible || document.hidden) return;
    if (ms - last < 16) return wake();
    last = ms;
    const now = ms / 1000;
    if (playing) {
      position = Math.min(seconds, Math.max(0, now - started));
      if (position === seconds) {
        if (loop.getAttribute('aria-pressed') === 'true') {
          started = now;
          position = 0;
        } else playing = false;
      }
      transport();
    } else if (sampling && now - started >= peak) sampling = false;
    const live = render(now, !playing && !sampling);
    if (playing || sampling || live) wake();
  }
  function pause() {
    playing = sampling = false;
    cancelAnimationFrame(frame);
    frame = 0;
    transport();
  }
  function present(animate) {
    pause();
    preview = true;
    position = 0;
    transport();
    sky?.setCues(poster());
    sampling = animate && visible && !document.hidden && !reduced.matches;
    started = clock() - .56;
    render(clock());
    if (sampling) wake();
  }
  function seekTo(time) {
    pause();
    if (preview) sky?.setCues(score());
    preview = false;
    sky?.reset();
    position = time;
    lastTime = -1;
    transport();
    render(clock());
  }
  play.addEventListener('click', () => {
    if (playing) return pause();
    if (preview || position === seconds) seekTo(0);
    playing = true;
    started = clock() - position;
    transport();
    wake();
  });
  seek.addEventListener('input', () => seekTo(seek.valueAsNumber / 100));
  loop.addEventListener('click', () => {
    const on = loop.getAttribute('aria-pressed') !== 'true';
    loop.setAttribute('aria-pressed', on);
    feedback(on ? 'Endlosschleife an' : 'Endlosschleife aus');
  });
  scene.addEventListener('click', event => {
    if (!sky || !visible || document.hidden) return;
    const rect = scene.getBoundingClientRect();
    const x = event.detail ? (event.clientX - rect.left) / rect.width : .5;
    const y = event.detail ? (event.clientY - rect.top) / rect.height : .33;
    const a = acts[selected];
    sky.shoot(x, y, clock(), a.colour, a.form);
    wake();
  });

  function change(next, index, record = true) {
    if (record && encode(acts) !== encode(next)) {
      changes.push({acts, selected});
      if (changes.length > 32) changes.shift();
    }
    acts = next;
    selected = index;
    reflect();
    present(true);
  }
  tabs.forEach((tab, i) => tab.addEventListener('click', () => {
    selected = i;
    editor();
    present(true);
  }));
  get('.studio-options').addEventListener('change', event => {
    if (event.target.type !== 'radio') return;
    const chosen = key => get('[name="studio-' + key + '"]:checked').value;
    const next = acts.slice();
    next[selected] = {colour: +chosen('colour'), form: chosen('form'), intensity: +chosen('intensity')};
    change(next, selected);
  });
  buttons.forEach(b => b.addEventListener('click', () => change(decode(b.dataset.code), 0)));
  const pick = list => list[Math.floor(Math.random() * list.length)][0];
  get('.studio-shuffle').addEventListener('click', () => {
    const next = [];
    for (let i=0; i<3; i++) {
      const colour = pick(colours.filter(c => !next.some(a => a.colour === c[0]) && (i || c[0] !== acts[0].colour)));
      const form = pick(forms.filter(f => !next.some(a => a.form === f[0])));
      next.push({colour, form, intensity: i === 2 ? 3 : pick(intensities)});
    }
    change(next, 0);
  });
  undo.addEventListener('click', () => {
    const saved = changes.pop();
    if (saved) change(saved.acts, saved.selected, false);
  });

  function resize() {
    if (!sky || document.hidden || !visible) return;
    sky.resize();
    render(clock());
  }
  function updateVisibility() {
    if (!visible || document.hidden) {
      pause();
      sky?.reset();
      return;
    }
    if (!sky) {
      sky = window.createSky(canvas);
      sky.setCues(preview ? poster() : score());
    }
    resize();
  }
  reflect();
  transport();
  if (location.hash === '#studio') studio.scrollIntoView({block: 'start'});
  if ('IntersectionObserver' in window) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      updateVisibility();
    }).observe(scene);
  } else {
    const check = () => {
      const box = scene.getBoundingClientRect();
      const inView = box.top < innerHeight && box.bottom > 0;
      if (visible === inView) return;
      visible = inView;
      updateVisibility();
    };
    addEventListener('scroll', check, {passive: true});
    addEventListener('resize', check);
    check();
  }
  if ('ResizeObserver' in window) new ResizeObserver(resize).observe(scene);
  else addEventListener('resize', resize);
  document.addEventListener('visibilitychange', updateVisibility);
  reduced.addEventListener('change', () => { pause(); sky?.reset(); render(clock()); });

  let feedbackTimeout;
  function feedback(text) {
    const status = get('.studio-feedback');
    clearTimeout(feedbackTimeout);
    status.textContent = text;
    feedbackTimeout = setTimeout(() => { status.textContent = ''; }, 2000);
  }
  const cinema = get('.studio-cinema'), expand = get('.studio-expand');
  const previewArea = get('.studio-preview');
  function theatreMode(open) {
    label(expand, open ? 'Große Ansicht schließen' : 'Große Ansicht öffnen');
    expand.innerHTML = icon(open ? 'shrink' : 'expand');
    resize();
    expand.focus({preventScroll:true});
  }
  expand.addEventListener('click', () => {
    if (cinema.open) return cinema.close();
    previewArea.style.height = previewArea.offsetHeight + 'px';
    cinema.append(stage);
    cinema.showModal();
    theatreMode(true);
  });
  cinema.addEventListener('close', () => {
    previewArea.prepend(stage);
    previewArea.style.height = '';
    theatreMode(false);
  });
  cinema.addEventListener('keydown', e => {
    if (e.key === 'Escape') e.stopPropagation();
  });

  // Capture the current frame synchronously, including any extra manual
  // bursts. Use the same cover crop and blending as the on-screen sky.
  const camera = get('.studio-camera');
  camera.addEventListener('click', async () => {
    if (!sky) return;
    camera.disabled = true;
    try {
      const photo = document.createElement('canvas'), ctx = photo.getContext('2d');
      photo.width = canvas.width;
      photo.height = canvas.height;
      ctx.drawImage(canvas, 0, 0);
      const bg = new Image();
      bg.src = 'assets/nacht.webp';
      await bg.decode();
      const scale = Math.max(photo.width / bg.width, photo.height / bg.height);
      const w = bg.width * scale, h = bg.height * scale;
      ctx.globalCompositeOperation = 'screen';
      ctx.drawImage(bg, (photo.width-w)*.67, (photo.height-h)*.72, w, h);
      const blob = await new Promise(resolve => photo.toBlob(resolve, 'image/jpeg', .96));
      if (!blob) throw new Error('Empty frame');
      const a = document.createElement('a');
      a.href = URL.createObjectURL(blob);
      a.download = 'FD-Feuerwerk.jpg';
      stage.append(a);
      a.click();
      a.remove();
      setTimeout(() => URL.revokeObjectURL(a.href), 60000);
      feedback('Bild erstellt');
    } catch { feedback('Bild konnte nicht erstellt werden'); }
    finally { camera.disabled = false; }
  });

  const share = get('.studio-share'), dialog = get('.studio-copy');
  const linkField = get('.studio-copy input'), copy = get('.studio-copy-button');
  const copyStatus = get('.studio-copy [role=status]');
  share.hidden = !['https:', 'http:'].includes(location.protocol);
  linkField.addEventListener('click', () => linkField.select());
  function shareLink() {
    // Whitelist the three choices per act. No other query fields or form data.
    const url = new URL(location.pathname, location.origin);
    url.searchParams.set('show', encode(acts));
    url.hash = 'studio';
    return url.href;
  }
  share.addEventListener('click', () => {
    pause();
    sky?.reset();
    render(clock());
    linkField.value = shareLink();
    copyStatus.textContent = '';
    dialog.showModal();
    copy.focus({preventScroll:true});
  });
  dialog.addEventListener('keydown', e => {
    if (e.key === 'Escape') e.stopPropagation();
  });
  get('.studio-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', e => {
    if (e.target !== dialog) return;
    const r = dialog.getBoundingClientRect();
    if (e.clientX < r.left || e.clientX > r.right || e.clientY < r.top || e.clientY > r.bottom) dialog.close();
  });
  copy.addEventListener('click', async () => {
    try {
      await navigator.clipboard.writeText(linkField.value);
      copyStatus.textContent = 'Link kopiert.';
    } catch {
      linkField.focus({preventScroll:true});
      linkField.select();
      copyStatus.textContent = 'Link markiert. Du kannst ihn jetzt kopieren.';
    }
  });

  // Only replace the previous unedited suggestion, keeping personal notes.
  let previous = '';
  get('.studio-apply').addEventListener('click', event => {
    if (event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    pause();
    const field = document.getElementById('dream');
    const description = acts.map((a,i) => chapters[i] + ' mit ' + formOf(a.form)[1] + ' in ' +
      colourOf(a.colour)[1] + ' (' + intensities[a.intensity-1][1].toLowerCase() + ')').join(', ');
    const line = 'Meine Wunschshow – ' + description + '.' + (share.hidden ? '' : ' ' + shareLink());
    const lines = field.value.split('\n');
    const index = previous ? lines.lastIndexOf(previous) : -1;
    if (index >= 0) lines[index] = line;
    else if (!lines.includes(line)) {
      if (!lines[lines.length-1]) lines.pop();
      lines.push(line);
    }
    const next = lines.join('\n');
    if (field.maxLength >= 0 && next.length > field.maxLength) field.maxLength = next.length;
    previous = line;
    field.value = next;
    field.dispatchEvent(new Event('input', {bubbles:true}));
  });
})();
