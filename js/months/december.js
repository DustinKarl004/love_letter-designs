// December designs. Each template supplies:
//   id, name, className  – className is styled in css/december.css
//   defaults             – starting text for title / greeting / closing
//   font                 – default handwriting font (see FONTS in app.js)
//   decor                – HTML/SVG drawn behind the writing area
//   ornament             – optional HTML shown under the title
(function () {
  // ---------- small SVG helpers ----------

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

  LoveLetters.register('december', {
    label: 'December',
    defaultDate: 'December 24, 2026',
    templates: [holly],
  });
})();
