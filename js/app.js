(function () {
  const MM_TO_PX = 96 / 25.4;
  const STORAGE_KEY = 'love-letters:v1';
  const SIGNATURE = 'Dustin Karl';
  const THUMB_WIDTH = 100; // keep in sync with .thumb-paper in app.css

  // "Short" and "Long" are the common bond paper sizes in the Philippines.
  const PAPER = {
    a4: { label: 'A4', w: 210, h: 297, pdf: 'a4' },
    short: { label: 'Short', sub: '8.5×11', w: 215.9, h: 279.4, pdf: 'letter' },
    long: { label: 'Long', sub: '8.5×13', w: 215.9, h: 330.2, pdf: [215.9, 330.2] },
  };

  // scale evens out how big each handwriting font looks at the same size
  const FONTS = {
    'Dancing Script': { label: 'Dancing Script (elegant)', scale: 1 },
    Caveat: { label: 'Caveat (casual)', scale: 1.2 },
    'Indie Flower': { label: 'Indie Flower (cute)', scale: 0.95 },
    'Patrick Hand': { label: 'Patrick Hand (neat)', scale: 1.05 },
    'Homemade Apple': { label: 'Homemade Apple (cursive)', scale: 0.72 },
    'Cormorant Garamond': { label: 'Cormorant (classic)', scale: 1.05 },
  };

  const FIELDS = ['title', 'date', 'greeting', 'body', 'closing', 'signature'];
  const PLACEHOLDERS = {
    title: 'Add a title',
    date: 'Date',
    greeting: 'Dear ...,',
    body: 'Write your letter here...',
    closing: 'Love,',
    signature: 'Your name',
  };

  const $ = (id) => document.getElementById(id);
  const paperEl = $('paper');

  const state = Object.assign(
    {
      month: 'december',
      template: null,
      paper: 'a4',
      font: '',
      size: 1,
      lines: true,
      fields: {},
    },
    load()
  );

  function load() {
    try {
      return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
      return {};
    }
  }

  let saveTimer;
  function save() {
    clearTimeout(saveTimer);
    saveTimer = setTimeout(() => localStorage.setItem(STORAGE_KEY, JSON.stringify(state)), 250);
  }

  function month() {
    return LoveLetters.months[state.month];
  }

  function template() {
    const list = month().templates;
    return list.find((t) => t.id === state.template) || list[0];
  }

  function todayText() {
    return new Date().toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' });
  }

  function defaultDate() {
    return month().defaultDate || todayText();
  }

  // ---------- paper rendering ----------

  function paperMarkup(tpl, fields, editable) {
    const field = (name, tag = 'div') => {
      const attrs = editable
        ? `contenteditable="plaintext-only" spellcheck="false" data-field="${name}" data-placeholder="${PLACEHOLDERS[name]}"`
        : '';
      return `<${tag} class="${name}" ${attrs}>${escapeHtml(fields[name] || '')}</${tag}>`;
    };
    return `
      <div class="decor">${tpl.decor}</div>
      <div class="content">
        ${field('title', 'h2')}
        ${tpl.ornament || ''}
        ${field('date')}
        ${field('greeting')}
        ${field('body')}
        ${field('closing')}
        ${field('signature')}
      </div>`;
  }

  function escapeHtml(s) {
    return s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
  }

  function applyPaperStyle(el, tpl, paperKey) {
    const p = PAPER[paperKey];
    const fontName = state.font || tpl.font;
    el.className = `paper ${tpl.className}${state.lines ? '' : ' no-lines'}`;
    el.style.setProperty('--paper-w', `${p.w}mm`);
    el.style.setProperty('--paper-h', `${p.h}mm`);
    el.style.setProperty('--writing-font', `'${fontName}', cursive`);
    el.style.setProperty('--font-scale', FONTS[fontName].scale);
    el.style.setProperty('--size', state.size);
  }

  function renderPaper() {
    const tpl = template();
    applyPaperStyle(paperEl, tpl, state.paper);
    paperEl.innerHTML = paperMarkup(tpl, state.fields, true);
    $('page-size').textContent = `@page { size: ${PAPER[state.paper].w}mm ${PAPER[state.paper].h}mm; margin: 0; }`;
    fit();
    checkOverflow();
  }

  // Fill in each template's default title/greeting/closing, but keep anything the user typed.
  function switchTemplate(nextId) {
    const prev = template();
    state.template = nextId;
    const next = template();
    ['title', 'greeting', 'closing'].forEach((k) => {
      const cur = state.fields[k];
      if (cur === undefined || cur === '' || cur === prev.defaults[k]) {
        state.fields[k] = next.defaults[k];
      }
    });
  }

  // ---------- preview scaling ----------

  function fit() {
    const p = PAPER[state.paper];
    const w = p.w * MM_TO_PX;
    const h = p.h * MM_TO_PX;
    const stage = $('stage');
    const avail = stage.clientWidth - 48;
    const scale = Math.min(1, avail / w);
    paperEl.style.transform = `scale(${scale})`;
    $('sizer').style.width = `${w * scale}px`;
    $('sizer').style.height = `${h * scale}px`;
  }

  function checkOverflow() {
    const body = paperEl.querySelector('.body');
    $('overflow-warning').hidden = !body || body.scrollHeight <= body.clientHeight + 2;
  }

  // ---------- sidebar ----------

  function renderMonths() {
    $('months').innerHTML = LoveLetters.monthOrder
      .map((key) => {
        const ready = !!LoveLetters.months[key];
        const label = key.slice(0, 3);
        return `<button class="month${key === state.month ? ' active' : ''}" data-month="${key}"
          ${ready ? '' : 'disabled title="Coming soon"'}>${label}${ready ? '' : '<small>soon</small>'}</button>`;
      })
      .join('');
  }

  function renderTemplates() {
    const current = template();
    $('templates').innerHTML = month()
      .templates.map(
        (t) => `<button class="thumb${t.id === current.id ? ' active' : ''}" data-template="${t.id}">
          <div class="thumb-paper"><div class="paper"></div></div>
          <span>${t.name}</span>
        </button>`
      )
      .join('');

    $('templates').querySelectorAll('.thumb').forEach((btn) => {
      const t = month().templates.find((x) => x.id === btn.dataset.template);
      const mini = btn.querySelector('.paper');
      applyPaperStyle(mini, t, state.paper);
      mini.innerHTML = paperMarkup(
        t,
        { ...t.defaults, date: defaultDate(), body: 'Every December feels a little warmer because of you...', signature: '♥' },
        false
      );
      const scale = THUMB_WIDTH / (PAPER[state.paper].w * MM_TO_PX);
      mini.style.transform = `scale(${scale})`;
      btn.querySelector('.thumb-paper').style.height = `${PAPER[state.paper].h * MM_TO_PX * scale}px`;
    });
  }

  function renderPaperSizes() {
    $('paper-sizes').innerHTML = Object.entries(PAPER)
      .map(
        ([key, p]) => `<button class="${key === state.paper ? 'active' : ''}" data-paper="${key}">
          ${p.label}${p.sub ? `<small>${p.sub}</small>` : ''}</button>`
      )
      .join('');
  }

  function renderControls() {
    $('font').innerHTML =
      `<option value="">Template default (${template().font})</option>` +
      Object.entries(FONTS)
        .map(([name, f]) => `<option value="${name}"${name === state.font ? ' selected' : ''}>${f.label}</option>`)
        .join('');
    $('size').value = state.size;
    $('lines').checked = state.lines;
  }

  function renderAll() {
    renderMonths();
    renderTemplates();
    renderPaperSizes();
    renderControls();
    renderPaper();
  }

  // ---------- events ----------

  $('months').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-month]');
    if (!btn || btn.disabled) return;
    state.month = btn.dataset.month;
    state.template = null;
    switchTemplate(month().templates[0].id);
    save();
    renderAll();
  });

  $('templates').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-template]');
    if (!btn) return;
    switchTemplate(btn.dataset.template);
    save();
    renderTemplates();
    renderControls();
    renderPaper();
  });

  $('paper-sizes').addEventListener('click', (e) => {
    const btn = e.target.closest('[data-paper]');
    if (!btn) return;
    state.paper = btn.dataset.paper;
    save();
    renderPaperSizes();
    renderTemplates();
    renderPaper();
  });

  $('font').addEventListener('change', (e) => {
    state.font = e.target.value;
    save();
    renderPaper();
  });

  $('size').addEventListener('input', (e) => {
    state.size = parseFloat(e.target.value);
    paperEl.style.setProperty('--size', state.size);
    save();
    checkOverflow();
  });

  $('lines').addEventListener('change', (e) => {
    state.lines = e.target.checked;
    paperEl.classList.toggle('no-lines', !state.lines);
    save();
  });

  $('clear').addEventListener('click', () => {
    if (!confirm('Clear the letter body so you can handwrite it? (Title, greeting, closing and date stay.)')) return;
    state.fields = { ...template().defaults, date: defaultDate(), body: '', signature: SIGNATURE };
    save();
    renderPaper();
  });

  paperEl.addEventListener('input', (e) => {
    const el = e.target.closest('[data-field]');
    if (!el) return;
    // Reset fully-empty fields so the :empty placeholder shows again.
    if (el.textContent.trim() === '' && el.innerHTML !== '') el.innerHTML = '';
    state.fields[el.dataset.field] = el.innerText.replace(/\n$/, '');
    save();
    checkOverflow();
  });

  // Paste as plain text (for browsers without plaintext-only support).
  paperEl.addEventListener('paste', (e) => {
    if (!e.target.closest('[data-field]')) return;
    e.preventDefault();
    document.execCommand('insertText', false, e.clipboardData.getData('text/plain'));
  });

  window.addEventListener('resize', fit);

  // ---------- export ----------

  let fontCSS;
  async function snapshot(kind) {
    document.activeElement?.blur();
    paperEl.classList.add('exporting');
    try {
      await document.fonts.ready;
      fontCSS = fontCSS || (await htmlToImage.getFontEmbedCSS(paperEl));
      const options = {
        pixelRatio: 3,
        fontEmbedCSS: fontCSS,
        width: paperEl.offsetWidth,
        height: paperEl.offsetHeight,
        style: { transform: 'none', boxShadow: 'none' },
      };
      return kind === 'jpeg'
        ? await htmlToImage.toJpeg(paperEl, { ...options, quality: 0.95, backgroundColor: '#ffffff' })
        : await htmlToImage.toPng(paperEl, options);
    } finally {
      paperEl.classList.remove('exporting');
    }
  }

  function fileName(ext) {
    return `love-letter-${state.month}-${template().id}-${state.paper}.${ext}`;
  }

  async function withBusy(btn, fn) {
    const label = btn.textContent;
    btn.disabled = true;
    btn.textContent = 'Preparing...';
    try {
      await fn();
      toast('Downloaded ♥');
    } catch (err) {
      console.error(err);
      toast('Export failed. Check your internet connection (fonts load online) and try again.');
    } finally {
      btn.disabled = false;
      btn.textContent = label;
    }
  }

  $('dl-png').addEventListener('click', (e) =>
    withBusy(e.currentTarget, async () => {
      const a = document.createElement('a');
      a.href = await snapshot('png');
      a.download = fileName('png');
      a.click();
    })
  );

  $('dl-pdf').addEventListener('click', (e) =>
    withBusy(e.currentTarget, async () => {
      const p = PAPER[state.paper];
      const img = await snapshot('jpeg');
      const pdf = new window.jspdf.jsPDF({ orientation: 'portrait', unit: 'mm', format: p.pdf });
      pdf.addImage(img, 'JPEG', 0, 0, p.w, p.h);
      pdf.save(fileName('pdf'));
    })
  );

  $('print').addEventListener('click', () => {
    document.activeElement?.blur();
    window.print();
  });

  let toastTimer;
  function toast(msg) {
    const el = $('toast');
    el.textContent = msg;
    el.hidden = false;
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => (el.hidden = true), 3000);
  }

  // ---------- start ----------

  // Swap out old default wording still sitting in saved letters.
  const RETIRED_DEFAULTS = [
    'Merry Christmas, My Love', 'My dearest,', 'With all my love,', 'Dear love,',
    'Yours, always and forever,', 'To my favorite person,', 'Forever yours,',
    'Hi my love,', 'Love you endlessly,',
    'A Christmas Letter for You', 'Dear you,', 'Hi you,', 'To someone special,', 'Hello there,',
  ];
  ['title', 'greeting', 'closing'].forEach((k) => {
    if (RETIRED_DEFAULTS.includes(state.fields[k])) state.fields[k] = template().defaults[k];
  });

  // Only fill defaults on first visit; an intentionally blank letter stays blank.
  if (!state.template || state.fields.title === undefined) {
    state.fields = { ...template().defaults, date: defaultDate(), signature: SIGNATURE, ...state.fields };
  }
  // Older saves were stamped with the day they were opened; use the month's date instead.
  if (state.fields.date === todayText()) state.fields.date = defaultDate();
  state.template = template().id;
  renderAll();
  document.fonts.ready.then(() => {
    fit();
    checkOverflow();
  });
})();
