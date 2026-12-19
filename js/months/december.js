// December designs. Each template supplies:
//   id, name, className  – className is styled in css/december.css
//   defaults             – starting text for title / greeting / closing
//   font                 – default handwriting font (see FONTS in app.js)
//   decor                – HTML/SVG drawn behind the writing area
//   ornament             – optional HTML shown under the title
(function () {
  // ---------- small SVG helpers ----------

  function snowflake(x, y, scale, color, opacity) {
    const arms = [0, 60, 120]
      .map(
        (a) => `<g transform="rotate(${a})">
          <line x1="-10" y1="0" x2="10" y2="0"/>
          <path d="M6,0 l3,-3 M6,0 l3,3 M-6,0 l-3,-3 M-6,0 l-3,3"/>
        </g>`
      )
      .join('');
    return `<g transform="translate(${x},${y}) scale(${scale})" stroke="${color}"
      stroke-width="1.4" stroke-linecap="round" fill="none" opacity="${opacity}">${arms}</g>`;
  }

  function pineTree(x, base, h, color) {
    const w = h * 0.55;
    const tiers = [0, 0.3, 0.55].map((f, i) => {
      const top = base - h + f * h;
      const bottom = base - (2 - i) * h * 0.12;
      const half = (w / 2) * (0.6 + i * 0.2);
      return `<polygon points="${x},${top} ${x - half},${bottom} ${x + half},${bottom}"/>`;
    });
    return `<g fill="${color}">${tiers.join('')}
      <rect x="${x - h * 0.04}" y="${base - h * 0.04}" width="${h * 0.08}" height="${h * 0.1}"/></g>`;
  }

  const HOLLY_LEAF =
    'M0,0 Q6,-2 8,-8 Q12,-4 18,-10 Q22,-5 28,-10 Q32,-5 38,-9 Q42,-3 50,0 ' +
    'Q42,3 38,9 Q32,5 28,10 Q22,5 18,10 Q12,4 8,8 Q6,2 0,0Z';

  function hollySprig() {
    const leaf = (rot, scale, fill) => `
      <g transform="rotate(${rot}) scale(${scale})">
        <path d="${HOLLY_LEAF}" fill="${fill}"/>
        <path d="M3,0 L46,0" stroke="#1d4426" stroke-width="0.9" opacity="0.6"/>
      </g>`;
    const berry = (x, y) => `
      <circle cx="${x}" cy="${y}" r="5" fill="#b3121f"/>
      <circle cx="${x - 1.6}" cy="${y - 1.8}" r="1.4" fill="#fff" opacity="0.55"/>`;
    return `<svg viewBox="0 0 100 100" xmlns="http://www.w3.org/2000/svg">
      <g transform="translate(22,22)">
        ${leaf(-8, 1.15, '#2f6b3a')}
        ${leaf(78, 1.1, '#3a7a44')}
        ${leaf(35, 0.95, '#265a30')}
        ${berry(-1, -3)}${berry(6, 3)}${berry(-4, 6)}
      </g>
    </svg>`;
  }

  // Point on a quadratic bezier — used to hang light bulbs on the wire.
  function quad(p0, c, p1, t) {
    const u = 1 - t;
    return [
      u * u * p0[0] + 2 * u * t * c[0] + t * t * p1[0],
      u * u * p0[1] + 2 * u * t * c[1] + t * t * p1[1],
    ];
  }

  function stringLights() {
    const segments = [
      [[-5, 6], [24, 28], [52, 8]],
      [[52, 8], [79, 28], [105, 8]],
      [[105, 8], [131, 28], [158, 8]],
      [[158, 8], [186, 28], [215, 6]],
    ];
    const colors = ['#e63946', '#f4b942', '#2a9d8f', '#4895ef', '#ef6f9a'];
    let wire = `M${segments[0][0].join(',')}`;
    let bulbs = '';
    let n = 0;
    segments.forEach(([p0, c, p1]) => {
      wire += ` Q${c.join(',')} ${p1.join(',')}`;
      [0.2, 0.5, 0.8].forEach((t) => {
        const [x, y] = quad(p0, c, p1, t);
        const color = colors[n++ % colors.length];
        const tilt = (t - 0.5) * -40;
        bulbs += `<g transform="translate(${x.toFixed(2)},${y.toFixed(2)}) rotate(${tilt})">
          <circle cx="0" cy="6.5" r="6.5" fill="${color}" opacity="0.18"/>
          <rect x="-1.4" y="-0.4" width="2.8" height="2.8" rx="0.5" fill="#5d5a4a"/>
          <path d="M0,2.2 C3.2,3 3.4,7 2.3,9.2 C1.3,11.2 -1.3,11.2 -2.3,9.2 C-3.4,7 -3.2,3 0,2.2Z" fill="${color}"/>
          <ellipse cx="-0.9" cy="5.4" rx="0.6" ry="1.5" fill="#fff" opacity="0.65"/>
        </g>`;
      });
    });
    return `<svg class="lights" viewBox="0 0 210 42" xmlns="http://www.w3.org/2000/svg">
      <path d="${wire}" fill="none" stroke="#3d4a3e" stroke-width="0.8"/>
      ${bulbs}
    </svg>`;
  }

  function peppermint(cls) {
    let wedges = '';
    for (let i = 0; i < 8; i += 2) {
      wedges += `<path d="M0,0 L10,0 A10,10 0 0,1 7.07,7.07Z" fill="#d62839" transform="rotate(${i * 45})"/>`;
    }
    return `<svg class="${cls}" viewBox="-12 -12 24 24" xmlns="http://www.w3.org/2000/svg">
      <circle r="11" fill="#fff" stroke="#e8c9cc" stroke-width="0.6"/>
      ${wedges}
      <circle r="2.2" fill="#fff"/>
      <ellipse cx="-4" cy="-5" rx="3" ry="1.4" fill="#fff" opacity="0.5" transform="rotate(-35 -4 -5)"/>
    </svg>`;
  }

  // ---------- templates ----------

  const holly = {
    id: 'holly',
    name: 'Holly & Gold',
    className: 'tpl-holly',
    font: 'Dancing Script',
    defaults: {
      title: 'A Christmas Letter for Jaz',
      greeting: 'Dear Jaz,',
      closing: 'With all my heart,',
    },
    decor: `
      <div class="frame frame-outer"></div>
      <div class="frame frame-inner"></div>
      <div class="holly holly-tl">${hollySprig()}</div>
      <div class="holly holly-br">${hollySprig()}</div>`,
    ornament: `
      <svg class="divider" viewBox="0 0 120 10" xmlns="http://www.w3.org/2000/svg">
        <line x1="4" y1="5" x2="50" y2="5" stroke="#c9a24a" stroke-width="0.8"/>
        <line x1="70" y1="5" x2="116" y2="5" stroke="#c9a24a" stroke-width="0.8"/>
        <path d="M60,0 L61.6,3.4 L65,5 L61.6,6.6 L60,10 L58.4,6.6 L55,5 L58.4,3.4Z" fill="#c9a24a"/>
        <circle cx="52.5" cy="5" r="1" fill="#c9a24a"/>
        <circle cx="67.5" cy="5" r="1" fill="#c9a24a"/>
      </svg>`,
  };

  const skyFlakes = [
    [18, 14, 0.35], [44, 30, 0.25], [70, 10, 0.3], [96, 36, 0.22], [122, 16, 0.28],
    [146, 40, 0.2], [200, 34, 0.3], [32, 46, 0.2], [110, 50, 0.18], [190, 54, 0.22],
  ];
  const stars = [
    [10, 8], [28, 26], [57, 20], [84, 6], [104, 24], [136, 8], [160, 26], [196, 12], [205, 26], [66, 40],
  ];
  const trees = [
    [6, 18], [16, 13], [27, 20], [140, 12], [152, 19], [164, 14], [176, 22], [189, 15], [201, 20],
  ];
  const sideFlakes = [
    [9, 110], [203, 135], [10, 170], [202, 200], [8, 236], [204, 92],
  ];

  const snow = {
    id: 'snow',
    name: 'Snowy Night',
    className: 'tpl-snow',
    font: 'Caveat',
    defaults: {
      title: 'Under the Winter Sky',
      greeting: 'Hi Jaz,',
      closing: 'Always here for you,',
    },
    decor: `
      <div class="sky">
        <svg viewBox="0 0 210 72" preserveAspectRatio="xMidYMax slice" xmlns="http://www.w3.org/2000/svg">
          ${stars.map(([x, y]) => `<circle cx="${x}" cy="${y}" r="0.6" fill="#fff" opacity="0.8"/>`).join('')}
          <circle cx="178" cy="20" r="15" fill="#fff6d5" opacity="0.1"/>
          <circle cx="178" cy="20" r="10.5" fill="#fff6d5" opacity="0.15"/>
          <circle cx="178" cy="20" r="8" fill="#fdf3c9"/>
          <circle cx="175.5" cy="18" r="1.6" fill="#efe2ae"/>
          <circle cx="180.5" cy="23" r="1.1" fill="#efe2ae"/>
          ${skyFlakes.map(([x, y, s]) => snowflake(x, y, s, '#ffffff', 0.7)).join('')}
          <path d="M0,62 Q40,50 80,58 T160,54 T210,50 V72 H0Z" fill="#284a80"/>
          ${trees.map(([x, h]) => pineTree(x, 66, h, '#0c1f3d')).join('')}
          <path d="M0,66 Q30,61 60,65 T120,64 T180,63 T210,62 V72 H0Z" fill="#fbfdff"/>
        </svg>
      </div>
      <svg class="side-flakes" viewBox="0 0 210 297" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        ${sideFlakes.map(([x, y]) => snowflake(x, y, 0.32, '#8fb8e3', 0.5)).join('')}
      </svg>
      <svg class="drift" viewBox="0 0 210 24" preserveAspectRatio="none" xmlns="http://www.w3.org/2000/svg">
        <path d="M0,12 Q35,2 75,10 T150,8 T210,4 V24 H0Z" fill="#e9f1fb"/>
        <path d="M0,17 Q40,9 90,15 T170,13 T210,11 V24 H0Z" fill="#d8e7f8"/>
      </svg>`,
  };

  const lights = {
    id: 'lights',
    name: 'Twinkle Lights',
    className: 'tpl-lights',
    font: 'Indie Flower',
    defaults: {
      title: 'You Light Up My December',
      greeting: 'To Jaz,',
      closing: 'Thinking of you always,',
    },
    decor: `
      ${stringLights()}
      <div class="tartan"></div>`,
    ornament: '',
  };

  const candy = {
    id: 'peppermint',
    name: 'Peppermint Kiss',
    className: 'tpl-peppermint',
    font: 'Patrick Hand',
    defaults: {
      title: 'Sweetest Christmas Wishes',
      greeting: 'Hello Jaz,',
      closing: 'Hoping to make you smile,',
    },
    decor: `
      <div class="panel"></div>
      <svg class="bow" viewBox="0 0 80 50" xmlns="http://www.w3.org/2000/svg">
        <path d="M37,24 L25,47 L31,45 L33,50 L41,26Z" fill="#a4161a"/>
        <path d="M43,24 L55,47 L49,45 L47,50 L39,26Z" fill="#a4161a"/>
        <path d="M40,22 C28,3 6,5 11,20 C14,32 30,28 40,22Z" fill="#d62839"/>
        <path d="M40,22 C52,3 74,5 69,20 C66,32 50,28 40,22Z" fill="#d62839"/>
        <path d="M38,21 C30,12 18,11 17,18" fill="none" stroke="#a4161a" stroke-width="1.2" opacity="0.6"/>
        <path d="M42,21 C50,12 62,11 63,18" fill="none" stroke="#a4161a" stroke-width="1.2" opacity="0.6"/>
        <ellipse cx="40" cy="22" rx="6" ry="5" fill="#b5172a"/>
      </svg>
      ${peppermint('mint mint-bl')}
      ${peppermint('mint mint-br')}`,
    ornament: '<div class="candy-bar"></div>',
  };

  LoveLetters.register('december', {
    label: 'December',
    defaultDate: 'December 24, 2026',
    templates: [holly, snow, lights, candy],
  });
})();
