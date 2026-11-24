/**
 * Trang chủ: vẽ thẻ dự án từ SITES (js/sites.js), hình minh họa SVG,
 * nền hero động, menu dính và hiệu ứng hiện dần khi cuộn.
 */
(function() {
  // ---------- Hình minh họa (SVG tự vẽ, không dùng ảnh ngoài) ----------
  var ARTS = {
    games:
      '<svg viewBox="0 0 400 260" fill="none">' +
      '<ellipse cx="200" cy="236" rx="150" ry="14" fill="#000" opacity=".25"/>' +
      '<path d="M88 92c10-30 40-40 70-34h84c30-6 60 4 70 34l30 96c8 28-16 50-40 36l-50-30H148l-50 30c-24 14-48-8-40-36z" fill="#ffb000"/>' +
      '<path d="M88 92c10-30 40-40 70-34h84c30-6 60 4 70 34l6 20H82z" fill="#ffc94d"/>' +
      '<rect x="112" y="108" width="20" height="60" rx="6" fill="#1b0b4d"/><rect x="92" y="128" width="60" height="20" rx="6" fill="#1b0b4d"/>' +
      '<circle cx="282" cy="112" r="14" fill="#ef4444"/><circle cx="312" cy="140" r="14" fill="#22c55e"/>' +
      '<circle cx="252" cy="140" r="14" fill="#38bdf8"/><circle cx="282" cy="168" r="14" fill="#a855f7"/>' +
      '<rect x="178" y="104" width="44" height="12" rx="6" fill="#b37b00"/>' +
      '<g fill="#fff"><path d="M60 40l6 14 14 6-14 6-6 14-6-14-14-6 14-6z"/><path d="M340 30l4 9 9 4-9 4-4 9-4-9-9-4 9-4z"/><circle cx="356" cy="210" r="5"/></g>' +
      '</svg>',
    chem:
      '<svg viewBox="0 0 400 260" fill="none">' +
      '<ellipse cx="200" cy="238" rx="120" ry="12" fill="#000" opacity=".25"/>' +
      '<path d="M168 30h64v70l62 108c10 18-2 32-22 32H128c-20 0-32-14-22-32l62-108z" fill="#e6fff0" opacity=".95"/>' +
      '<path d="M134 160h132l28 48c10 18-2 32-22 32H128c-20 0-32-14-22-32z" fill="#4ade80"/>' +
      '<path d="M134 160h132l8 14H126z" fill="#86efac"/>' +
      '<rect x="160" y="22" width="80" height="16" rx="8" fill="#bbf7d0"/>' +
      '<g fill="#fff"><circle cx="170" cy="196" r="9" opacity=".8"/><circle cx="214" cy="212" r="6" opacity=".8"/><circle cx="236" cy="184" r="5" opacity=".8"/>' +
      '<circle cx="198" cy="128" r="7" opacity=".6"/><circle cx="210" cy="96" r="5" opacity=".5"/><circle cx="194" cy="66" r="4" opacity=".4"/></g>' +
      '<g stroke="#4ade80" stroke-width="5"><circle cx="78" cy="70" r="16"/><circle cx="330" cy="88" r="22"/></g>' +
      '<g fill="#4ade80"><circle cx="78" cy="70" r="5"/><circle cx="330" cy="88" r="6"/></g>' +
      '<text x="330" y="94" fill="#06241a" font-family="Baloo 2, sans-serif" font-weight="800" font-size="16" text-anchor="middle">O</text>' +
      '</svg>',
    robot:
      '<svg viewBox="0 0 400 260" fill="none">' +
      '<ellipse cx="200" cy="232" rx="150" ry="13" fill="#000" opacity=".3"/>' +
      '<path d="M40 222h320" stroke="#fff" stroke-width="10" stroke-linecap="round" stroke-dasharray="2 22" opacity=".25"/>' +
      '<rect x="82" y="110" width="236" height="86" rx="20" fill="#e2e8f0"/>' +
      '<rect x="82" y="110" width="236" height="22" rx="11" fill="#fff"/>' +
      '<rect x="146" y="64" width="108" height="60" rx="10" fill="#0f172a"/>' +
      '<g fill="#ef4444"><rect x="162" y="78" width="10" height="10" rx="2"/><rect x="228" y="78" width="10" height="10" rx="2"/>' +
      '<rect x="170" y="102" width="60" height="8" rx="2"/></g>' +
      '<rect x="40" y="128" width="34" height="50" rx="10" fill="#38bdf8"/><rect x="326" y="128" width="34" height="50" rx="10" fill="#38bdf8"/>' +
      '<circle cx="130" cy="200" r="30" fill="#1e293b"/><circle cx="130" cy="200" r="13" fill="#facc15"/>' +
      '<circle cx="270" cy="200" r="30" fill="#1e293b"/><circle cx="270" cy="200" r="13" fill="#facc15"/>' +
      '<circle cx="330" cy="150" r="9" fill="#fef08a"/><path d="M342 140l40-14v48l-40-14z" fill="#fef08a" opacity=".35"/>' +
      '<g fill="#38bdf8"><circle cx="180" cy="152" r="7"/><circle cx="220" cy="152" r="7"/></g>' +
      '</svg>',
    soon:
      '<svg viewBox="0 0 400 260" fill="none">' +
      '<rect x="120" y="60" width="160" height="150" rx="24" stroke="#f472b6" stroke-width="6" stroke-dasharray="14 12"/>' +
      '<path d="M200 105v60M170 135h60" stroke="#f472b6" stroke-width="12" stroke-linecap="round"/>' +
      '<g fill="#f472b6"><circle cx="80" cy="70" r="6"/><circle cx="330" cy="200" r="8"/><circle cx="320" cy="60" r="4"/></g>' +
      '</svg>'
  };

  var ARROW = '<svg class="arrow" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12h14M13 5l7 7-7 7"/></svg>';

  // ---------- Thẻ dự án ----------
  function renderSites() {
    var box = document.getElementById('sites');
    if (!box || typeof SITES === 'undefined') return;
    box.innerHTML = SITES.map(function(s) {
      var live = s.status === 'live';
      var tag = live ? 'a' : 'div';
      return '<' + tag + (live ? ' href="' + s.slug + '/"' : '') +
        ' class="site-card reveal' + (live ? '' : ' soon') + '"' +
        ' style="--card-bg:' + s.bg + ';--accent:' + s.color + '">' +
        '<div class="art">' + (ARTS[s.art] || '') + '</div>' +
        (live ? '<span class="path">/' + s.slug + '</span>' : '') +
        '<span class="kicker">' + s.kicker + '</span>' +
        '<h3>' + s.name + '</h3>' +
        '<p>' + s.desc + '</p>' +
        '<span class="go">' + s.cta + (live ? ARROW : '') + '</span>' +
        '</' + tag + '>';
    }).join('');
  }

  function renderThumbs() {
    document.querySelectorAll('[data-art]').forEach(function(el) {
      el.innerHTML = ARTS[el.getAttribute('data-art')] || '';
    });
  }

  // Số game thật (bỏ game ẩn), lấy từ js/games-data.js
  function renderStats() {
    var el = document.getElementById('statGames');
    if (el && typeof GAMES !== 'undefined') {
      el.textContent = GAMES.filter(function(g) { return !g.hidden; }).length;
    }
  }

  // ---------- Menu ----------
  function setupNav() {
    var nav = document.getElementById('nav');
    var toggle = document.getElementById('navToggle');
    function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 30); }
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    toggle.addEventListener('click', function() { nav.classList.toggle('open'); });
    document.querySelectorAll('#navLinks a').forEach(function(a) {
      a.addEventListener('click', function() { nav.classList.remove('open'); });
    });
  }

  // ---------- Hiện dần khi cuộn ----------
  function setupReveal() {
    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) {
      items.forEach(function(el) { el.classList.add('in'); });
      return;
    }
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(e) {
        if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
      });
    }, { threshold: 0.12 });
    items.forEach(function(el) { io.observe(el); });
  }

  // ---------- Nền hero: các khối hình bay lơ lửng, nghiêng theo chuột ----------
  function setupHero() {
    var canvas = document.getElementById('heroCanvas');
    if (!canvas || !canvas.getContext) return;
    var ctx = canvas.getContext('2d');
    var reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    var COLORS = ['#ffb000', '#38bdf8', '#4ade80', '#f472b6', '#a855f7', '#ef4444'];
    var shapes = [], w = 0, h = 0, dpr = 1, mx = 0, my = 0;

    function resize() {
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      w = canvas.clientWidth; h = canvas.clientHeight;
      canvas.width = w * dpr; canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      var count = Math.round(Math.min(34, w / 38));
      shapes = [];
      for (var i = 0; i < count; i++) {
        shapes.push({
          x: Math.random() * w, y: Math.random() * h,
          r: 10 + Math.random() * 34,
          z: 0.3 + Math.random() * 0.9,
          kind: i % 4,
          color: COLORS[i % COLORS.length],
          rot: Math.random() * Math.PI, vr: (Math.random() - 0.5) * 0.01,
          vy: -(0.15 + Math.random() * 0.35)
        });
      }
    }

    function draw(s) {
      var x = s.x + mx * 30 * s.z, y = s.y + my * 30 * s.z;
      ctx.save();
      ctx.translate(x, y); ctx.rotate(s.rot);
      ctx.globalAlpha = 0.18 + s.z * 0.35;
      ctx.fillStyle = s.color; ctx.strokeStyle = s.color; ctx.lineWidth = 6; ctx.lineCap = 'round';
      var r = s.r * s.z;
      ctx.beginPath();
      if (s.kind === 0) { ctx.arc(0, 0, r, 0, Math.PI * 2); ctx.fill(); }
      else if (s.kind === 1) { roundRect(-r, -r, r * 2, r * 2, r * 0.35); ctx.fill(); }
      else if (s.kind === 2) { ctx.moveTo(0, -r); ctx.lineTo(r, r * 0.8); ctx.lineTo(-r, r * 0.8); ctx.closePath(); ctx.fill(); }
      else { ctx.moveTo(-r, 0); ctx.lineTo(r, 0); ctx.moveTo(0, -r); ctx.lineTo(0, r); ctx.stroke(); }
      ctx.restore();
    }

    function roundRect(x, y, ww, hh, rr) {
      ctx.moveTo(x + rr, y);
      ctx.arcTo(x + ww, y, x + ww, y + hh, rr); ctx.arcTo(x + ww, y + hh, x, y + hh, rr);
      ctx.arcTo(x, y + hh, x, y, rr); ctx.arcTo(x, y, x + ww, y, rr);
    }

    function frame() {
      ctx.clearRect(0, 0, w, h);
      shapes.forEach(function(s) {
        if (!reduce) {
          s.y += s.vy * s.z; s.rot += s.vr;
          if (s.y < -60) { s.y = h + 60; s.x = Math.random() * w; }
        }
        draw(s);
      });
      if (!reduce) requestAnimationFrame(frame);
    }

    window.addEventListener('resize', resize);
    window.addEventListener('pointermove', function(e) {
      mx = e.clientX / window.innerWidth - 0.5;
      my = e.clientY / window.innerHeight - 0.5;
    }, { passive: true });
    resize();
    frame();
  }

  function init() {
    renderSites();
    renderThumbs();
    renderStats();
    setupNav();
    setupReveal();
    setupHero();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
