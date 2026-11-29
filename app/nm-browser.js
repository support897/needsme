/* In-app AI browser for the web app. Needs the NeedsMe AI Browser add-on (it lifts the frame block on AI sites). */
(function () {
  if (window.nmBrowser) return;
  const has = () => document.documentElement.getAttribute('data-nm-ext') === '1';
  const css = document.createElement('style');
  css.textContent = '#nmbr{position:fixed;left:0;right:0;top:58px;bottom:62px;z-index:99980;background:#16120E;display:none;flex-direction:column}#nmbr.on{display:flex}' +
    '#nmbr .bar{display:flex;gap:6px;overflow-x:auto;padding:6px 10px;border-bottom:1px solid #3a3228;align-items:center}' +
    '#nmbr .chip{display:inline-flex;background:#2b241c;border-radius:999px;white-space:nowrap}#nmbr .chip.cur{background:#F0EAE0}' +
    '#nmbr .chip button{background:none;border:0;padding:6px 10px;cursor:pointer;font:600 13px system-ui;color:#F0EAE0}#nmbr .chip.cur button{color:#16120E}' +
    '#nmbr .back{background:#AEC75A;color:#16120E;border:0;border-radius:999px;padding:6px 12px;font:700 13px system-ui;cursor:pointer}' +
    '#nmbr .fr{flex:1;position:relative}#nmbr iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#fff;display:none}#nmbr iframe.cur{display:block}';
  document.head.appendChild(css);
  const root = document.createElement('div'); root.id = 'nmbr';
  root.innerHTML = '<div class="bar"></div><div class="fr"></div>';
  document.body.appendChild(root);
  const bar = root.firstChild, fr = root.lastChild, tabs = {}; let cur = null;
  const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[c]));
  function draw() {
    bar.innerHTML = '<button class="back">← NeedsMe</button>' + Object.keys(tabs).map((k) => `<span class="chip ${k === cur ? 'cur' : ''}"><button data-go="${esc(k)}">${esc(k)}</button><button data-x="${esc(k)}" aria-label="Close">×</button></span>`).join('');
    bar.querySelector('.back').onclick = () => root.classList.remove('on');
    bar.querySelectorAll('[data-go]').forEach((b) => (b.onclick = () => show(b.dataset.go)));
    bar.querySelectorAll('[data-x]').forEach((b) => (b.onclick = () => { tabs[b.dataset.x].remove(); delete tabs[b.dataset.x]; const ks = Object.keys(tabs); if (cur === b.dataset.x) cur = ks[0] || null; if (!cur) root.classList.remove('on'); show(cur, true); }));
    Object.keys(tabs).forEach((k) => tabs[k].classList.toggle('cur', k === cur));
  }
  function show(k, quiet) { cur = k; if (k) root.classList.add('on'); draw(); }
  window.nmBrowser = {
    ready: has,
    open(name, url) {
      if (!tabs[name]) { const f = document.createElement('iframe'); f.src = url; f.allow = 'clipboard-read; clipboard-write; microphone; camera'; fr.appendChild(f); tabs[name] = f; }
      show(name);
    }
  };
})();
