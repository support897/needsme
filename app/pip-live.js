/* Pip, the NeedsMe mascot: transparent, animated (float, blink, sway are inside the SVG) and interactive.
   Hover: Pip tilts and looks pleased. Tap or click: Pip hops, celebrates, and says something. Works on any <img> whose src has "pip-". */
(function () {
  if (window.__pipLive) return; window.__pipLive = true;
  var SAYS = ['Hi! I am Pip.', 'You are doing great.', 'I will tell you when an AI needs you.', 'Tap me again!', 'One small step is still a step.', 'Need anything? Just ask your AIs.', 'Hop hop!'];
  var n = 0;
  var st = document.createElement('style');
  st.textContent = '.pip-live{cursor:pointer;transition:transform .25s ease,filter .25s ease;-webkit-tap-highlight-color:transparent;user-select:none;-webkit-user-drag:none}' +
    '.pip-live:hover{transform:rotate(-5deg) scale(1.06)}' +
    '.pip-live.pip-hop{animation:piphop .6s cubic-bezier(.3,1.6,.5,1)}' +
    '@keyframes piphop{0%{transform:translateY(0) scale(1,1)}25%{transform:translateY(6px) scale(1.1,.88)}55%{transform:translateY(-34px) rotate(8deg) scale(.95,1.08)}80%{transform:translateY(0) rotate(-4deg) scale(1.06,.94)}100%{transform:none}}' +
    '.pip-dark{filter:drop-shadow(0 0 1.5px #F0EAE0) drop-shadow(0 0 1px #F0EAE0)}' +
    '.pip-say{position:fixed;z-index:99999;max-width:220px;padding:9px 13px;border-radius:16px;background:#F0EAE0;color:#16120E;font:600 14px/1.3 system-ui,sans-serif;box-shadow:0 6px 20px rgba(0,0,0,.25);pointer-events:none;opacity:0;transform:translateY(6px);transition:opacity .2s,transform .2s}' +
    '.pip-say.on{opacity:1;transform:none}' +
    '@media (prefers-reduced-motion:reduce){.pip-live.pip-hop{animation:none}.pip-live:hover{transform:none}}';
  document.head.appendChild(st);
  function dark() {
    var c = getComputedStyle(document.body).backgroundColor.match(/\d+/g) || [255, 255, 255];
    return (0.299 * c[0] + 0.587 * c[1] + 0.114 * c[2]) < 110;
  }
  function say(img) {
    var b = document.createElement('div'); b.className = 'pip-say'; b.textContent = SAYS[n++ % SAYS.length];
    document.body.appendChild(b);
    var r = img.getBoundingClientRect(); var w = b.offsetWidth;
    b.style.left = Math.max(8, Math.min(innerWidth - w - 8, r.left + r.width / 2 - w / 2)) + 'px';
    b.style.top = Math.max(8, r.top - b.offsetHeight - 8) + 'px';
    requestAnimationFrame(function () { b.classList.add('on'); });
    setTimeout(function () { b.classList.remove('on'); setTimeout(function () { b.remove(); }, 250); }, 2200);
  }
  function wire(img) {
    if (img.__pip) return; img.__pip = 1;
    img.classList.add('pip-live'); if (dark()) img.classList.add('pip-dark');
    img.setAttribute('role', 'button'); img.setAttribute('tabindex', '0'); if (!img.alt) img.alt = 'Pip, the NeedsMe mascot. Tap to say hi.';
    var base = img.getAttribute('src');
    function poke() {
      img.classList.remove('pip-hop'); void img.offsetWidth; img.classList.add('pip-hop');
      var cel = base.replace(/pip-[a-z-]+\.svg/, 'pip-celebrate.svg');
      if (cel !== base) { img.src = cel; setTimeout(function () { img.src = base; }, 1400); }
      say(img);
      if (navigator.vibrate) try { navigator.vibrate(15); } catch (e) {}
    }
    img.addEventListener('click', function (e) { e.preventDefault(); e.stopPropagation(); poke(); }, true);
    img.addEventListener('keydown', function (e) { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); poke(); } });
    img.addEventListener('animationend', function () { img.classList.remove('pip-hop'); });
  }
  function scan(root) { (root.querySelectorAll ? root : document).querySelectorAll('img[src*="pip-"]').forEach(wire); }
  scan(document);
  new MutationObserver(function (m) { m.forEach(function (x) { x.addedNodes.forEach(function (nd) { if (nd.nodeType === 1) { if (nd.matches && nd.matches('img[src*="pip-"]')) wire(nd); else scan(nd); } }); }); }).observe(document.documentElement, { childList: true, subtree: true });
})();
