// <quiver-explorer>: try the arguments of ggquiver::geom_quiver() on a spiral vector field.
// Starting values are attributes, such as <quiver-explorer curve grid_dim="6" pivot="0.5" scale="1.5">.
// Text uses the page's font and colour. Set --quiver-colour in CSS to change the arrows.
(() => {
  // Arrow geometry
  const G = [...Array(11)].map((_, i) => -2 + i * 0.4);
  const clamp = a => Math.max(-2, Math.min(2, a));
  const field = (x, y) => { x = clamp(x); y = clamp(y); return [-y - 0.3 * x, x - 0.3 * y]; };
  const dir = (x, y) => {
    const [u, v] = field(x, y), m = Math.hypot(u, v);
    return m < 1e-9 ? [0, 0] : [u / m, v / m];
  };
  // Follow the field for a signed length with fourth-order Runge-Kutta steps
  function trace(x, y, L) {
    const every = Math.max(1, Math.ceil(Math.abs(L) / 0.6)), k = every * 30, h = L / k, p = [[x, y]];
    let i = 0;
    for (; i < k; i++) {
      const a = dir(x, y), b = dir(x + h / 2 * a[0], y + h / 2 * a[1]);
      const c = dir(x + h / 2 * b[0], y + h / 2 * b[1]), d = dir(x + h * c[0], y + h * c[1]);
      if (a[0] * d[0] + a[1] * d[1] <= 0) break;
      x += h * (a[0] + 2 * b[0] + 2 * c[0] + d[0]) / 6;
      y += h * (a[1] + 2 * b[1] + 2 * c[1] + d[1]) / 6;
      if ((i + 1) % every === 0) p.push([x, y]);
    }
    if (i % every) p.push([x, y]);
    return p;
  }
  function arrows(o) {
    const gap = 4 / (o.grid_dim - 1), g = [...Array(o.grid_dim)].map((_, i) => -2 + i * gap);
    const pts = g.flatMap(y => g.map(x => { const [u, v] = field(x, y); return { x, y, u, v, m: Math.hypot(u, v) }; }));
    const top = o.normalize ? 1 : Math.max(...pts.map(p => p.m));
    const f = o.scale * (o.scale_to === 'data' ? 1 : gap / top);
    return pts.map(p => {
      const zero = p.m < 1e-9, L = zero ? 0 : (o.normalize ? 1 : p.m) * f;
      const c = zero ? 0 : p.u / p.m, s = zero ? 0 : p.v / p.m, back = o.pivot * L, on = (1 - o.pivot) * L;
      if (!o.curve || L < 1e-9) return [[p.x - back * c, p.y - back * s], [p.x + on * c, p.y + on * s]];
      return (back ? trace(p.x, p.y, -back).reverse() : [[p.x, p.y]]).concat(on > 1e-9 ? trace(p.x, p.y, on).slice(1) : []);
    });
  }
  if (typeof customElements === 'undefined') { globalThis.quiverArrows = arrows; return; }

  // Controls: name, type, default in ggquiver, description
  const CONTROLS = [
    ['curve', 'check', false, 'Follow the field instead of drawing straight'],
    ['grid_dim', 'range', 11, 'Points along each axis of the grid of arrows', 2, 11, 1],
    ['pivot', 'range', 0, 'Part of the arrow on the point: 0 is the tail, 1 is the tip', 0, 1, 0.05],
    ['scale', 'range', 1, 'Multiplies the length of the arrows', 0, 3, 0.1],
    ['head_size', 'range', 5, 'Multiple of the line width, up to half the arrow', 0, 20, 1],
    ['normalize', 'check', false, 'Equal lengths that keep their direction'],
    ['scale_to', 'select', 'auto', 'Fit the grid spacing, or use the units of the axes', ['auto', 'data']]
  ];
  const CSS = `
:host{display:block;container-type:inline-size;margin:1.5rem 0;font-size:1rem;line-height:1.4;--c:var(--quiver-colour,#1e3b59);--line:color-mix(in srgb,currentColor 22%,transparent)}
*{box-sizing:border-box;min-width:0}
.wrap{display:grid;gap:12px 32px}
svg{display:block;width:100%;aspect-ratio:1;max-width:520px;margin:auto}
.row{display:grid;grid-template-columns:6.2em minmax(0,1fr) 3em;gap:0 12px;align-items:center;border-top:1px solid var(--line);padding:4px 0 8px}
label{font:.88em ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
output{text-align:right;font-variant-numeric:tabular-nums}
small{grid-column:2/-1;font-size:.82em;opacity:.8}
input,select{accent-color:var(--c);font:inherit;color:inherit;margin:0}
input[type=range]{width:100%;height:36px;cursor:pointer;touch-action:pan-y}
input[type=checkbox]{width:22px;height:22px;margin:7px 0;cursor:pointer}
select{height:36px;font-size:16px;padding:0 8px;background:transparent;border:1px solid var(--line);border-radius:4px;justify-self:start}
option{color:#111;background:#fff}
:focus-visible{outline:2px solid var(--c);outline-offset:3px}
.code{grid-column:1/-1}
pre{margin:0;padding:14px;overflow-x:auto;border-radius:4px;background:color-mix(in srgb,currentColor 7%,transparent);font:.85em/1.55 ui-monospace,SFMono-Regular,Menlo,Consolas,monospace}
button{font:inherit;font-size:.9em;color:inherit;background:transparent;border:1px solid var(--line);border-radius:4px;min-height:40px;padding:0 14px;margin:10px 8px 0 0;cursor:pointer}
button:hover{border-color:currentColor}
@container (min-width:600px){.wrap{grid-template-columns:minmax(0,1.05fr) minmax(0,1fr);align-items:center}}`;
  // Fill lines up to 80 characters, aligned with the opening bracket of geom_quiver()
  const wrap = args => {
    const lines = [[]];
    for (const a of args) {
      if (lines.at(-1).length && 14 + [...lines.at(-1), a].join(', ').length > 77) lines.push([]);
      lines.at(-1).push(a);
    }
    return lines.map(l => l.join(', ')).join(',\n' + ' '.repeat(14));
  };
  let count = 0;

  class QuiverExplorer extends HTMLElement {
    connectedCallback() {
      if (this.shadowRoot) return;
      const id = `quiver${++count}-`, root = this.attachShadow({ mode: 'open' });
      const input = ([k, type, , , a, b, step]) =>
        type === 'range' ? `<input type="range" id="${id}${k}" name="${k}" min="${a}" max="${b}" step="${step}"><output></output>`
        : type === 'check' ? `<input type="checkbox" id="${id}${k}" name="${k}">`
        : `<select id="${id}${k}" name="${k}">${a.map(v => `<option value="${v}">"${v}"</option>`).join('')}</select>`;
      root.innerHTML = `<style>${CSS}</style><div class="wrap"><svg role="img" aria-label="Arrows of a spiral vector field, drawn with the chosen arguments"></svg><div>${
        CONTROLS.map(c => `<div class="row"><label for="${id}${c[0]}">${c[0]}</label>${input(c)}<small>${c[3]}</small></div>`).join('')
      }</div><div class="code"><pre tabindex="0"></pre><button type="button" name="copy">Copy code</button><button type="button" name="reset">Reset</button></div></div>`;
      this.first = Object.fromEntries(CONTROLS.map(([k, type, def]) => {
        const a = this.getAttribute(k);
        return [k, a === null ? def : type === 'check' ? a !== 'false' : type === 'range' ? +a : a];
      }));
      root.addEventListener('input', e => {
        const t = e.target;
        this.state[t.name] = t.type === 'checkbox' ? t.checked : t.type === 'range' ? +t.value : t.value;
        this.draw();
        this.dispatchEvent(new Event('change'));
      });
      root.querySelector('[name=reset]').addEventListener('click', () => { this.values = this.first; this.dispatchEvent(new Event('change')); });
      root.querySelector('[name=copy]').addEventListener('click', async e => {
        const b = e.target;
        try { await navigator.clipboard.writeText(this.code); b.textContent = 'Copied'; } catch { b.textContent = 'Select the code to copy it'; }
        setTimeout(() => { b.textContent = 'Copy code'; }, 1800);
      });
      this.values = this.first;
      this.observer = new ResizeObserver(() => this.draw());
      this.observer.observe(root.querySelector('svg'));
    }
    get values() { return { ...this.state }; }
    set values(v) {
      this.state = { ...this.first, ...v };
      for (const [k, type] of CONTROLS) {
        const el = this.shadowRoot.querySelector(`[name=${k}]`);
        if (type === 'check') el.checked = this.state[k]; else el.value = this.state[k];
      }
      this.draw();
    }
    draw() {
      const s = this.state, root = this.shadowRoot, svg = root.querySelector('svg'), w = svg.clientWidth || 400;
      const all = arrows(s), sw = 1.7, r = Math.max(3.1, 1.04 * Math.max(...all.flat(2).map(Math.abs)));
      const X = x => (x + r) / 2 / r * w, Y = y => (r - y) / 2 / r * w, F = v => v.toFixed(1);
      const path = all.map(p => {
        const q = p.map(([x, y]) => [X(x), Y(y)]);
        let L = 0;
        for (let i = 1; i < q.length; i++) L += Math.hypot(q[i][0] - q[i - 1][0], q[i][1] - q[i - 1][1]);
        if (L < 0.5) return '';
        const e = q.at(-1), b = q.at(-2), t = Math.atan2(e[1] - b[1], e[0] - b[0]), h = Math.min(s.head_size * sw, L / 2);
        const barb = a => `${F(e[0] - h * Math.cos(t + a))} ${F(e[1] - h * Math.sin(t + a))}`;
        return `M${q.map(z => z.map(F).join(' ')).join('L')}${h ? `M${barb(Math.PI / 6)}L${e.map(F).join(' ')}L${barb(-Math.PI / 6)}` : ''}`;
      }).join('');
      svg.setAttribute('viewBox', `0 0 ${w} ${w}`);
      svg.innerHTML = G.flatMap(y => G.map(x => `<circle cx="${F(X(x))}" cy="${F(Y(y))}" r="1.4" fill="currentColor" opacity=".35"/>`)).join('') +
        `<path d="${path}" fill="none" stroke="var(--c)" stroke-width="${sw}" stroke-linecap="round" stroke-linejoin="round"/>`;

      for (const el of root.querySelectorAll('input[type=range]')) el.nextElementSibling.value = s[el.name];
      root.querySelector('[name=grid_dim]').closest('.row').querySelector('small').textContent = s.grid_dim === 11 ? 'An arrow at every data point, the default' : 'Points along each axis of the grid of arrows';
      const args = CONTROLS.filter(c => s[c[0]] !== c[2]).map(([k, type]) =>
        `${k} = ${type === 'check' ? String(s[k]).toUpperCase() : type === 'select' ? `"${s[k]}"` : s[k]}`);
      this.code = 'library(ggplot2)\nlibrary(ggquiver)\n\nspiral <- expand.grid(x = seq(-2, 2, 0.4), y = seq(-2, 2, 0.4)) |>\n  transform(u = -y - 0.3 * x, v = x - 0.3 * y)\n\n' +
        'ggplot(spiral, aes(x, y, u = u, v = v)) +\n  geom_quiver(' + wrap(args) + ') +\n  coord_equal()';
      root.querySelector('pre').textContent = this.code;
    }
  }
  if (!customElements.get('quiver-explorer')) customElements.define('quiver-explorer', QuiverExplorer);
})();
