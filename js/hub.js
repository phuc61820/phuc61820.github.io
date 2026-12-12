/**
 * GAME HUB v2 — trang chủ, trang chơi game và trang góp ý trong một trang (games/index.html).
 *   /games/                 trang chủ (khám phá)
 *   /games/?g=<id>          chơi game trong khung (link cũ tới file game vẫn mở trực tiếp)
 *   /games/?view=gop-y      góp ý (gửi về /up/api.php, chỉ có trên ByetHost)
 *   /games/?cat=<id>&tag=<t>&set=<bộ>   trang chủ đã lọc sẵn
 * Dữ liệu: GAMES, CATEGORIES (games-data.js). Game thêm qua tool /up/ được hub-uploads.js chèn vào
 * GAMES theo js/hub-slots.js rồi gọi GameHub.refresh().
 */
(function () {
  'use strict';

  /* ================= Cấu hình layout ================= */
  // Khung "Tuyển chọn" (game thêm qua tool có cờ heroPick đứng trước)
  var HERO_IDS = ['nong-trai', 'giai-rubik', 'plants-vs-zombies', 'claude-of-duty', 'steal-egg', 'tsunami-zoo'];
  var HERO_MAX = 6;
  // Khung "Game lớn" (game thêm qua tool có cờ bigPick đứng trước; thiếu thì lấy game featured)
  var BIG_IDS = ['hunter', 'flower-garden', 'lego-big', 'water-park', 'species', 'math'];
  var POSTER_COUNT = 6;
  var FRESH_COUNT = 4;
  var PAGE_SIZE = 24;
  // Bộ sưu tập: mỗi bộ là một file *-hub.html / rblx-*.html chứa 10 màn
  var COLLECTIONS = [
    { title: 'Phong cách Roblox', sets: [['rblx-obby', 'Obby'], ['rblx-td', 'Thủ thành (TD)'], ['rblx-sim', 'Simulator'], ['rblx-parkour', 'Parkour'], ['rblx-survival', 'Sinh tồn'], ['rblx-racing', 'Đua xe'], ['rblx-puzzle', 'Giải đố'], ['rblx-shooter', 'Bắn súng'], ['rblx-pets', 'Thú cưng'], ['rblx-adventure', 'Phiêu lưu']] },
    { title: 'Học mà chơi', sets: [['edu-math', 'Toán'], ['edu-english', 'Tiếng Anh'], ['edu-viet', 'Tiếng Việt'], ['edu-science', 'Khoa học'], ['edu-history', 'Lịch sử'], ['edu-geo', 'Địa lý'], ['edu-typing', 'Gõ phím'], ['edu-code', 'Lập trình'], ['edu-memory', 'Trí nhớ'], ['edu-quiz', 'Đố vui']] },
    { title: 'Mini game', sets: [['brain-hub', 'Luyện não'], ['card-hub', 'Bài'], ['idle-hub', 'Idle'], ['cook-hub', 'Nấu ăn'], ['sport-hub', 'Thể thao'], ['music-hub', 'Âm nhạc'], ['art-hub', 'Nghệ thuật'], ['horror-hub', 'Kinh dị'], ['life-hub', 'Cuộc sống'], ['edu-hub', 'Giáo dục']] }
  ];
  var FEEDBACK_TYPES = [
    { id: 'new', label: 'Thêm game mới', hint: 'Game bạn muốn chơi', color: '#FF6A3D', q: 'Game đó chơi thế nào?', ph: 'Kể luật chơi, nhân vật, điều làm bạn thấy vui…', help: 'Càng chi tiết, Phúc càng dễ làm đúng ý bạn.' },
    { id: 'content', label: 'Sửa nội dung', hint: 'Chữ sai, mô tả chưa đúng', color: '#5DB6F2', q: 'Chỗ nào cần sửa?', ph: 'VD: Mô tả ghi “10 map” nhưng game có 15 map.', help: 'Ghi chỗ sai và cách viết đúng nếu bạn biết.' },
    { id: 'bug', label: 'Báo lỗi', hint: 'Game treo, nút không bấm được', color: '#FF86B8', q: 'Chuyện gì đã xảy ra?', ph: 'VD: Đến màn 3 bấm “Nâng cấp” thì game đứng hình.', help: 'Kể bạn đã làm gì ngay trước khi lỗi xuất hiện.' },
    { id: 'idea', label: 'Ý tưởng khác', hint: 'Giao diện, tính năng mới', color: '#B6DC5F', q: 'Ý tưởng của bạn', ph: 'VD: Thêm nút lưu game yêu thích lên đầu trang.', help: 'Không có ý tưởng nào là quá nhỏ.' }
  ];
  var DEVICES = [['pc', 'Máy tính'], ['phone', 'Điện thoại'], ['tablet', 'Máy tính bảng']];
  var MINE_KEY = 'gamehub_feedback_mine';
  var API = new URL('../up/api.php', (document.currentScript && document.currentScript.src) || location.href).href;

  // === Bí mật: 5 câu hỏi về tác giả để mở game ẩn (mật khẩu admin chung ở ô đầu tiên cũng mở được, xem js/admin.js) ===
  var HUB_QUIZ = [
    { q: 'Họ của tác giả?', a: ['nguyen'] },
    { q: 'Bộ truyện tác giả yêu thích nhất?', a: ['harry potter', 'harrypotter'] },
    { q: 'Màu tác giả thích nhất?', a: ['den', 'black'] },
    { q: 'Tác giả sinh ngày tháng năm nào?', a: ['20/8/2016', '20/08/2016', '20-8-2016', '20-08-2016', '2082016', '20082016'] },
    { q: 'Trò chơi bí ẩn nhất?', a: ['san khung long', 'sankhunglong', 'hunter', 'sankhunglongtycoon'] }
  ];

  /* ================= Trạng thái ================= */
  var S = {
    q: '', cat: 'all', tag: '', set: '', shown: PAGE_SIZE, hero: 0,
    fbType: 'bug', fbDevice: 'pc', fbSent: false, fbErr: '', fbSending: false, mineStatus: {},
    uploadsLoaded: false, quiz: false, loadTimer: null
  };
  var hubUnlocked = lsGet('gameHubUnlocked') === 'true';
  var app = document.getElementById('app');

  /* ================= Tiện ích ================= */
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }
  function esc(s) {
    return String(s == null ? '' : s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  var decoder = document.createElement('textarea');
  function plain(html) { decoder.innerHTML = String(html || ''); return decoder.value; }
  function normalizeVi(s) {
    return (s || '').normalize('NFD').replace(/[̀-ͯ]/g, '').replace(/đ/g, 'd').replace(/Đ/g, 'D').toLowerCase().trim().replace(/\s+/g, ' ');
  }
  function svg(path, size, extra) {
    return '<svg aria-hidden="true" width="' + (size || 18) + '" height="' + (size || 18) + '" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"' + (extra || '') + '>' + path + '</svg>';
  }
  var I = {
    search: '<circle cx="11" cy="11" r="7"></circle><path d="M20 20l-3.5-3.5"></path>',
    sun: '<circle cx="12" cy="12" r="4"></circle><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"></path>',
    moon: '<path d="M21 12.8A9 9 0 1 1 11.2 3a7 7 0 0 0 9.8 9.8z"></path>',
    back: '<path d="M15 18l-6-6 6-6"></path>',
    play: '<path d="M7 4.5v15l13-7.5z" fill="currentColor" stroke="none"></path>',
    reload: '<path d="M3 12a9 9 0 1 0 3-6.7L3 8"></path><path d="M3 3v5h5"></path>',
    ext: '<path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5"></path>',
    flag: '<path d="M5 21V4h11l-1.5 4L16 12H5"></path>',
    full: '<path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"></path>',
    down: '<path d="M6 9l6 6 6-6"></path>',
    right: '<path d="M9 6l6 6-6 6"></path>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"></path>',
    alert: '<path d="M12 7v6M12 17h.01"></path>',
    phone: '<rect x="3" y="7" width="18" height="11" rx="2"></rect><path d="M8 3h8"></path>',
    x: '<path d="M6 6l12 12M18 6L6 18"></path>'
  };

  function isOwner() {
    var name = (window.GameHubAuth && GameHubAuth.getName && GameHubAuth.getName()) || lsGet('gamehub_player_name') || '';
    return normalizeVi(name) === 'tien phuc';
  }
  function isUnlocked() { return hubUnlocked || isOwner(); }
  function visible() { return isUnlocked() ? GAMES : GAMES.filter(function (g) { return !g.hidden; }); }
  function hubOf(g) { var i = g.file.indexOf('.html#'); return i > 0 ? g.file.slice(0, i) : ''; }
  function isSolo(g) { return !hubOf(g); }
  function byId(id) { for (var i = 0; i < GAMES.length; i++) if (GAMES[i].id === id) return GAMES[i]; return null; }
  function catOf(id) {
    var c = Object.values(CATEGORIES).find(function (x) { return x.id === id; });
    return c ? plain(c.name) : '';
  }
  function cov(g) { return 'cover c-' + esc(g.category) + ' m-' + esc(g.category); }

  /* Bìa game: poster vẽ sẵn (js/posters.js) nếu có, không thì màu + hoạ tiết theo thể loại.
     inner = nội dung phủ trên bìa thể loại, artInner = nội dung đi kèm poster. */
  var artSeq = 0;
  function poster(g) { return (typeof GAME_POSTERS !== 'undefined' && GAME_POSTERS[g.id]) || null; }
  function artSvg(p) {
    var n = ++artSeq; // id trong SVG phải duy nhất khi một poster xuất hiện nhiều lần
    return p.svg.replace(/ id="([^"]+)"/g, ' id="$1-a' + n + '"').replace(/url\(#([^)]+)\)/g, 'url(#$1-a' + n + ')')
      .replace(/ role="img"/, '').replace(/ aria-label="[^"]*"/, '').replace('<svg ', '<svg aria-hidden="true" focusable="false" ');
  }
  function coverEl(tag, g, extra, attrs, inner, artInner) {
    var p = poster(g);
    var cls = (p ? 'cover has-art' : cov(g)) + (extra ? ' ' + extra : '');
    var style = p ? ' style="background-color:' + p.bg + ';color:' + p.fg + '"' : '';
    return '<' + tag + ' class="' + cls + '"' + style + (attrs ? ' ' + attrs : '') + '>' +
      (p ? artSvg(p) + (artInner == null ? '' : artInner) : (inner || '')) + '</' + tag + '>';
  }
  function initial(g) { return esc(plain(g.name).trim().charAt(0).toUpperCase()); }
  function tagsText(g, n) { return (g.tags || []).slice(0, n || 2).join(', '); }
  function playHref(g) { return '?g=' + encodeURIComponent(g.id); }
  function setLabel(hub) {
    for (var i = 0; i < COLLECTIONS.length; i++) for (var j = 0; j < COLLECTIONS[i].sets.length; j++)
      if (COLLECTIONS[i].sets[j][0] === hub) return COLLECTIONS[i].sets[j][1];
    return hub;
  }
  function categoryCounts(list) {
    var c = {};
    list.forEach(function (g) { c[g.category] = (c[g.category] || 0) + 1; });
    return c;
  }

  /* ================= Điều hướng ================= */
  function route() {
    var p = new URLSearchParams(location.search);
    if (p.get('view') === 'gop-y') return { view: 'feedback', g: p.get('g') || '', type: p.get('type') || '' };
    if (p.get('g')) return { view: 'play', id: p.get('g') };
    return { view: 'home', cat: p.get('cat') || '', tag: p.get('tag') || '', set: p.get('set') || '' };
  }
  function go(url, keepScroll) {
    history.pushState(null, '', url);
    onRoute(!keepScroll);
  }
  function onRoute(scrollTop) {
    var r = route();
    if (r.view === 'home') {
      S.cat = r.cat || 'all'; S.tag = r.tag || ''; S.set = r.set || ''; S.shown = PAGE_SIZE;
    }
    if (r.view === 'feedback') {
      S.fbSent = false; S.fbErr = '';
      if (r.type && FEEDBACK_TYPES.some(function (t) { return t.id === r.type; })) S.fbType = r.type;
      else if (!r.g) S.fbType = 'new';
    }
    render();
    if (r.view === 'home' && (r.cat || r.tag || r.set) && location.hash !== '#kham-pha') scrollToAll();
    else if (location.hash) { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }
    else if (scrollTop) window.scrollTo(0, 0);
  }
  window.addEventListener('popstate', function () { onRoute(false); });

  /* ================= Vẽ trang ================= */
  function render() {
    clearTimeout(S.loadTimer);
    var r = route();
    var html;
    if (r.view === 'play') html = viewPlay(r.id);
    else if (r.view === 'feedback') html = header('feedback') + viewFeedback(r) + footer();
    else html = header('home') + viewHome() + footer();
    if (S.quiz) html += quizModal();
    app.innerHTML = html;
    afterRender(r);
  }
  window.render = render; // login.js gọi sau khi đổi tên

  function afterRender(r) {
    var q = document.getElementById('q');
    if (q) q.addEventListener('input', onSearch);
    if (r.view === 'play') startStage();
    if (r.view === 'feedback') loadMineStatus();
    if (window.GameHubStats) GameHubStats.refresh();
    if (window.GameHubVersion) GameHubVersion.refresh();
    if (window.GameHubAuth && GameHubAuth.refreshGreeting) GameHubAuth.refreshGreeting();
    document.title = r.view === 'play' && byId(r.id) ? plain(byId(r.id).name) + ' — GameHub' :
      r.view === 'feedback' ? 'Góp ý — GameHub' : 'GameHub — Game của Tiến Phúc';
  }

  function themeIcon() {
    var light = document.documentElement.classList.contains('light-mode');
    return svg(light ? I.moon : I.sun);
  }

  function header(view) {
    var count = visible().length;
    return '<header class="hdr"><div class="wrap">' +
      '<a class="logo" href="./" data-nav><span class="logo-mark" aria-hidden="true"></span><span class="logo-text"><b>GameHub</b><small>của Tiến Phúc</small></span></a>' +
      '<nav class="nav" aria-label="Chính">' +
      '<a href="./#kham-pha" data-nav class="' + (view === 'home' ? 'on' : '') + '">Khám phá</a>' +
      '<a href="./#the-loai" data-nav>Thể loại</a>' +
      '<a href="./#bo-suu-tap" data-nav>Bộ sưu tập</a>' +
      '<a href="./#tat-ca" data-nav>Tất cả game</a>' +
      '<a href="?view=gop-y" data-nav class="' + (view === 'feedback' ? 'on' : '') + '">Góp ý</a>' +
      '</nav>' +
      (view === 'home'
        ? '<label class="search"><span class="sr">Tìm game</span>' + svg(I.search) +
          '<input type="search" id="q" value="' + esc(S.q) + '" placeholder="Tìm trong ' + count + ' game…" autocomplete="off"><kbd>/</kbd></label>'
        : '') +
      '<div class="hdr-tools"' + (view === 'home' ? '' : ' style="margin-left:auto"') + '>' +
      '<button class="icon-btn" data-act="theme" aria-label="Đổi giao diện sáng / tối">' + themeIcon() + '</button>' +
      '<button class="name-btn" id="playerGreeting">Nhập tên</button>' +
      '</div></div></header>';
  }

  function footer() {
    var lock = isUnlocked()
      ? (hubUnlocked && !isOwner() ? ' · <button class="author" data-act="lock" title="Khóa lại game bí mật">đã mở khóa</button>' : '')
      : '';
    return '<footer class="ftr"><div class="wrap">' +
      '<span>GameHub — game do <button class="author" data-act="quiz" title="Bí mật...">Tiến Phúc</button> tự làm · Scratch · Micro:bit · VS Code' + lock + '</span>' +
      '<span><a href="../">Trang chủ</a> · <span data-version>v?</span> <span id="buildStamp" style="opacity:.7"></span></span>' +
      '<span id="visitorCount" class="mono">…</span>' +
      '</div></footer>';
  }

  /* ---------- Trang chủ ---------- */
  function heroList() {
    var vis = visible();
    var list = vis.filter(function (g) { return g.heroPick; });
    HERO_IDS.forEach(function (id) {
      var g = byId(id);
      if (g && vis.indexOf(g) >= 0 && list.indexOf(g) < 0) list.push(g);
    });
    return list.slice(0, HERO_MAX);
  }

  function viewHome() {
    var vis = visible();
    var solo = vis.filter(isSolo);
    var heroes = heroList();
    if (S.hero >= heroes.length) S.hero = 0;
    var h = heroes[S.hero];
    var fresh = solo.filter(function (g) { return !g.uploaded || g.freshPick; }).slice(0, FRESH_COUNT);
    var posters = solo.filter(function (g) { return g.bigPick; });
    BIG_IDS.forEach(function (id) { var g = byId(id); if (g && solo.indexOf(g) >= 0 && posters.indexOf(g) < 0) posters.push(g); });
    solo.forEach(function (g) { if (g.featured && posters.indexOf(g) < 0 && heroes.indexOf(g) < 0 && fresh.indexOf(g) < 0) posters.push(g); });
    posters = posters.slice(0, POSTER_COUNT);
    var counts = categoryCounts(vis);
    var cats = Object.values(CATEGORIES).filter(function (c) { return c.id !== 'all' && counts[c.id]; })
      .sort(function (a, b) { return counts[b.id] - counts[a.id]; });
    var out = '<main class="home wrap">';

    // Tuyển chọn
    if (h) {
      var pos = function (n) { return (n < 10 ? '0' : '') + n; };
      out += '<section id="kham-pha" class="hero" aria-label="Tuyển chọn">' +
        (function () {
          var meta = '<div class="hero-meta"><span>Tuyển chọn · ' + esc(catOf(h.category)) + '</span><span>' + pos(S.hero + 1) + ' / ' + pos(heroes.length) + '</span></div>' +
            '<h1 class="hero-title">' + h.name + '</h1>';
          return coverEl('a', h, 'hero-cover', 'href="' + playHref(h) + '" data-nav', meta, '<div class="hero-text">' + meta + '</div>');
        })() +
        '<div class="hero-side"><div class="hero-box">' +
        '<p>' + h.desc + '</p>' +
        '<div class="hero-tags">' + (h.tags || []).map(function (t) { return '<span class="tag">#' + t + '</span>'; }).join('') + '</div>' +
        '<a class="btn btn-primary hero-play" href="' + playHref(h) + '" data-nav>' + svg(I.play, 16) + 'Chơi ngay</a>' +
        '<span class="hero-note">Chạy ngay trên trình duyệt · không cần cài đặt</span></div>' +
        '<div class="hero-dots" role="group" aria-label="Chọn game tuyển chọn">' + heroes.map(function (x, i) {
          return '<button data-act="hero" data-i="' + i + '" aria-label="' + esc(plain(x.name)) + '"' + (i === S.hero ? ' aria-current="true"' : '') + '></button>';
        }).join('') + '</div>' +
        '<div class="queue"><span class="queue-label">TIẾP THEO</span>' + heroes.map(function (x, i) { return [x, i]; })
          .filter(function (p) { return p[1] !== S.hero; }).slice(0, 3).map(function (p) {
            var x = p[0];
            return '<button data-act="hero" data-i="' + p[1] + '">' + coverEl('span', x, 'thumb') +
              '<span class="two-line"><b>' + x.name + '</b><span>' + esc(catOf(x.category)) + ' · ' + tagsText(x) + '</span></span></button>';
          }).join('') + '</div>' +
        '</div></section>';
    }

    // Game lớn
    if (posters.length) {
      out += '<section class="sec" aria-labelledby="h-big"><div class="sec-head"><div><h2 class="h2" id="h-big">Game lớn</h2>' +
        '<p class="sec-sub">' + solo.length + ' game đầy đủ, nhiều màn, có nâng cấp — dành cho những buổi chơi dài.</p></div>' +
        '<button class="more-link" data-act="set" data-v="big">Xem cả ' + solo.length + ' game →</button></div>' +
        '<div class="posters scroller">' + posters.map(function (g) {
          var p = poster(g);
          return '<a class="poster card" href="' + playHref(g) + '" data-nav>' +
            coverEl('div', g, 'lift', '',
              '<span class="cover-label">' + esc(catOf(g.category)) + '</span><span class="cover-title ttl">' + g.name + '</span>',
              p && '<div class="pbody"><span class="cover-title ttl">' + g.name + '</span><span class="pdesc" style="color:' + p.sub + '">' + esc(p.desc) + '</span></div>') +
            (p ? '' : '<span class="desc">' + g.desc + '</span>') + '</a>';
        }).join('') + '</div></section>';
    }

    // Mới thêm
    if (fresh.length) {
      out += '<section class="sec" aria-labelledby="h-new" style="gap:16px"><h2 class="h2" id="h-new">Mới thêm</h2><div class="fresh">' +
        fresh.map(function (g, i) {
          return '<a class="card" href="' + playHref(g) + '" data-nav><span class="num">0' + (i + 1) + '</span>' +
            coverEl('span', g, 'thumb') +
            '<span class="two-line"><b class="ttl">' + g.name + '</b><span>' + (plain(g.desc) ? g.desc : esc(catOf(g.category))) + '</span></span>' +
            '<span class="tag">' + esc(catOf(g.category)) + '</span></a>';
        }).join('') + '</div></section>';
    }

    // Thể loại
    out += '<section id="the-loai" class="sec" aria-labelledby="h-cat"><h2 class="h2" id="h-cat">Thể loại</h2>' +
      '<div class="bento scroller">' + cats.map(function (c) {
        return '<button class="cover c-' + c.id + ' m-' + c.id + '" data-act="cat" data-v="' + c.id + '">' +
          '<span class="cover-title">' + esc(plain(c.name)) + '</span><span class="cnt">' + counts[c.id] + ' game</span></button>';
      }).join('') + '</div></section>';

    // Bộ sưu tập
    out += '<section id="bo-suu-tap" class="sec" aria-labelledby="h-col"><div><h2 class="h2" id="h-col">Bộ sưu tập</h2>' +
      '<p class="sec-sub">' + COLLECTIONS.reduce(function (n, c) { return n + c.sets.length; }, 0) + ' bộ, mỗi bộ 10 màn chơi ngắn — chơi hết một bộ trong một buổi.</p></div>' +
      '<div class="cols">' + COLLECTIONS.map(function (col) {
        var total = 0;
        var items = col.sets.map(function (s) {
          var first = vis.find(function (g) { return hubOf(g) === s[0]; });
          var n = vis.filter(function (g) { return hubOf(g) === s[0]; }).length;
          total += n;
          if (!first) return '';
          return '<button data-act="set" data-v="' + s[0] + '"><span class="dot ' + cov(first) + '"></span><span class="ttl">' + esc(s[1]) + '</span></button>';
        }).join('');
        return '<div class="col"><div class="col-head"><h3>' + esc(col.title) + '</h3><span>' + total + ' game</span></div><div class="col-grid">' + items + '</div></div>';
      }).join('') + '</div></section>';

    // Tất cả game
    out += '<section id="tat-ca" class="sec" aria-labelledby="h-all">' +
      '<div class="sec-head"><h2 class="h2" id="h-all">Tất cả game</h2><span class="result-text" id="resultText"></span></div>' +
      '<div class="filters-wrap"><div class="filters" id="filters"></div></div>' +
      '<div id="allGrid"></div></section>';

    // Góp ý
    out += '<section class="fb-band" aria-labelledby="h-fb"><div><h2 class="h2" id="h-fb">Muốn GameHub có thêm gì?</h2>' +
      '<p>Đề xuất game mới, chỉ chỗ viết sai, hay báo lỗi khi chơi — Phúc đọc hết.</p></div>' +
      '<div class="acts"><a class="btn btn-primary" href="?view=gop-y&amp;type=new" data-nav>Đề xuất game</a>' +
      '<a class="btn" href="?view=gop-y&amp;type=content" data-nav>Sửa nội dung</a>' +
      '<a class="btn" href="?view=gop-y&amp;type=bug" data-nav>Báo lỗi</a></div></section>';

    out += '</main>';
    setTimeout(renderAll, 0);
    return out;
  }

  /* ---------- Tất cả game (vẽ lại riêng khi gõ tìm / lọc) ---------- */
  function filtered() {
    var list = visible();
    if (S.set === 'big') list = list.filter(isSolo);
    else if (S.set) list = list.filter(function (g) { return hubOf(g) === S.set; });
    if (S.cat !== 'all') list = list.filter(function (g) { return g.category === S.cat; });
    if (S.tag) list = list.filter(function (g) { return (g.tags || []).indexOf(S.tag) >= 0; });
    if (S.q) {
      var q = normalizeVi(S.q);
      list = list.filter(function (g) {
        return normalizeVi(plain(g.name)).indexOf(q) >= 0 || normalizeVi(plain(g.desc)).indexOf(q) >= 0 ||
          normalizeVi(g.id).indexOf(q) >= 0 || normalizeVi(g.file.replace(/[-_.#/]/g, ' ')).indexOf(q) >= 0 ||
          (g.tags || []).some(function (t) { return normalizeVi(plain(t)).indexOf(q) >= 0; });
      });
    }
    return list;
  }

  function renderAll() {
    var gridEl = document.getElementById('allGrid');
    if (!gridEl) return;
    var vis = visible();
    var base = S.set === 'big' ? vis.filter(isSolo) : S.set ? vis.filter(function (g) { return hubOf(g) === S.set; }) : vis;
    var counts = categoryCounts(base);
    var list = filtered();
    var shown = list.slice(0, S.shown);
    var tags = {};
    base.forEach(function (g) { (g.tags || []).forEach(function (t) { tags[t] = 1; }); });
    var tagList = Object.keys(tags).sort(function (a, b) { return plain(a).localeCompare(plain(b), 'vi'); });

    var chip = function (id, label, n) {
      return '<button class="chip" data-act="cat" data-v="' + id + '" aria-pressed="' + (S.cat === id) + '">' + esc(label) + '<span class="n">' + (n || 0) + '</span></button>';
    };
    var f = '';
    if (S.set) f += '<button class="chip chip-clear" data-act="clear-set" aria-label="Bỏ lọc bộ">' + esc(S.set === 'big' ? 'Game lớn' : 'Bộ ' + setLabel(S.set)) + svg(I.x, 14) + '</button>';
    f += chip('all', 'Tất cả', base.length);
    Object.values(CATEGORIES).forEach(function (c) { if (c.id !== 'all' && counts[c.id]) f += chip(c.id, plain(c.name), counts[c.id]); });
    f += '<details class="tagpick" id="tagpick"><summary>' + (S.tag ? '#' + S.tag : 'Lọc theo tag (' + tagList.length + ')') + svg(I.down, 14) + '</summary><div class="pop">' +
      (S.tag ? '<button data-act="tag" data-v="">Bỏ lọc tag</button>' : '') +
      tagList.map(function (t) { return '<button data-act="tag" data-v="' + esc(plain(t)) + '" aria-pressed="' + (plain(t) === plain(S.tag)) + '">#' + t + '</button>'; }).join('') +
      '</div></details>';
    document.getElementById('filters').innerHTML = f;

    var total = base.length;
    document.getElementById('resultText').textContent = S.q
      ? list.length + ' kết quả cho “' + S.q + '”'
      : 'Đang xem ' + shown.length + ' / ' + (S.cat === 'all' && !S.tag ? total : list.length) + ' game';

    if (!list.length) {
      gridEl.innerHTML = '<div class="empty"><strong>Không tìm thấy game nào</strong><span>Thử từ khoá khác, hoặc chọn “Tất cả”.</span>' +
        '<a href="?view=gop-y&amp;type=new" data-nav style="margin-top:10px;font-weight:600;color:var(--sun)">Chưa có game này? Đề xuất cho Phúc →</a></div>';
      return;
    }
    gridEl.innerHTML = '<div class="grid">' + shown.map(cardHtml).join('') + '</div>' +
      (list.length > shown.length ? '<div style="display:flex;justify-content:center;margin-top:28px"><button class="btn btn-soft load-more" data-act="more">Xem thêm game</button></div>' : '');
  }

  function cardHtml(g) {
    var hub = hubOf(g);
    var badge = g.hidden ? '<span class="badge">BÍ MẬT</span>' : '';
    return '<a class="card" href="' + playHref(g) + '" data-nav>' +
      coverEl('div', g, 'lift', '', '<span class="cover-initial">' + initial(g) + '</span>' + badge, badge) +
      '<span class="two-line"><b class="ttl">' + g.name + '</b><span>' + esc(catOf(g.category)) +
      (hub ? ' · bộ ' + esc(setLabel(hub)) : (g.tags && g.tags.length ? ' · ' + tagsText(g) : '')) + '</span></span></a>';
  }

  function scrollToAll() {
    var el = document.getElementById('tat-ca');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }
  function syncUrl() {
    var p = new URLSearchParams();
    if (S.cat !== 'all') p.set('cat', S.cat);
    if (S.tag) p.set('tag', S.tag);
    if (S.set) p.set('set', S.set);
    var qs = p.toString();
    history.replaceState(null, '', (qs ? '?' + qs : location.pathname) + '#tat-ca');
  }

  var searchScrolled = false;
  function onSearch(e) {
    S.q = e.target.value;
    S.shown = PAGE_SIZE;
    renderAll();
    if (!searchScrolled && S.q) {
      searchScrolled = true;
      var el = document.getElementById('tat-ca');
      if (el && el.getBoundingClientRect().top > window.innerHeight * 0.6) el.scrollIntoView({ behavior: 'smooth' });
    }
    if (!S.q) searchScrolled = false;
  }

  /* ---------- Trang chơi game ---------- */
  function viewPlay(id) {
    var g = byId(id);
    var vis = visible();
    if (!g || (g.hidden && !isUnlocked())) {
      var waiting = !S.uploadsLoaded && /^up-/.test(id);
      return header('play') + '<main class="wrap"><div class="empty" style="padding:96px 0">' +
        (waiting ? '<strong>Đang tải game…</strong>'
          : '<strong>Không tìm thấy game này</strong><span>Có thể game đã đổi tên hoặc đang bị ẩn.</span>' +
            '<a class="btn btn-primary" href="./" data-nav style="margin-top:14px">Về trang khám phá</a>') +
        '</div></main>' + footer();
    }
    var related = vis.filter(function (x) { return x !== g && x.category === g.category; });
    var hub = hubOf(g);
    var sameSet = hub ? related.filter(function (x) { return hubOf(x) === hub; }) : [];
    related = sameSet.concat(related.filter(function (x) { return isSolo(x) && sameSet.indexOf(x) < 0; })).slice(0, 4);
    var cat = catOf(g.category);

    var out = '<header class="hdr play-hdr"><div class="wrap">' +
      '<a class="back-btn" href="./" data-nav aria-label="Quay lại Khám phá">' + svg(I.back) + '<span>Khám phá</span></a>' +
      '<a class="logo" href="./" data-nav><span class="logo-mark" aria-hidden="true" style="width:24px;height:24px"></span><span class="logo-text"><b style="font-size:18px">GameHub</b></span></a>' +
      '<nav class="crumb" aria-label="Vị trí"><a class="cat-link" href="?cat=' + esc(g.category) + '" data-nav>' + esc(cat) + '</a> <span class="sep" aria-hidden="true" style="color:var(--muted)">/</span> <span>' + g.name + '</span>' +
      '<small class="m-only" style="font-size:12px;color:var(--muted)">' + esc(cat) + '</small></nav>' +
      '<div class="hdr-tools"><button class="icon-btn" data-act="theme" aria-label="Đổi giao diện sáng / tối">' + themeIcon() + '</button></div>' +
      '</div></header>';

    out += '<main class="play wrap"><section class="stage-wrap" aria-label="Khu vực chơi game">' +
      '<div class="stage" id="stage">' +
      '<iframe id="gameFrame" title="' + esc(plain(g.name)) + '" allow="fullscreen; autoplay; gamepad; clipboard-write" allowfullscreen></iframe>' +
      (function () {
        var load = '<span class="cover-title">' + g.name + '</span>' +
          '<div style="display:flex;flex-direction:column;gap:10px;max-width:520px"><div class="progress" role="progressbar" aria-label="Đang tải game"><i></i></div>' +
          '<span class="mono">Đang tải game…</span></div>';
        return coverEl('div', g, 'stage-cover', 'id="stageLoading"', load, '<div class="st-text">' + load + '</div>');
      })() +
      '<div class="stage-error" id="stageError" hidden><div>' +
      '<span class="ring" aria-hidden="true">' + svg(I.alert, 24) + '</span>' +
      '<h2 style="font-size:22px;font-weight:700">Game chưa tải được</h2>' +
      '<p>Có thể mạng đang chậm hoặc trình duyệt chặn khung game. Thử tải lại, hoặc mở game ở tab riêng.</p>' +
      '<div class="row"><button class="btn btn-primary" data-act="reload">Thử lại</button>' +
      '<a class="btn" href="' + esc(g.file) + '" target="_blank" rel="noopener">Mở trong tab mới</a></div></div></div>' +
      '</div>' +
      '<div class="stage-bar"><div class="two-line"><h1>' + g.name + '</h1><span>' + esc(cat) + (hub ? ' · bộ ' + esc(setLabel(hub)) : '') + '</span></div>' +
      '<button class="tool" data-act="reload">' + svg(I.reload) + 'Chơi lại</button>' +
      '<a class="tool" href="' + esc(g.file) + '" target="_blank" rel="noopener">' + svg(I.ext) + 'Tab mới</a>' +
      '<a class="tool" href="?view=gop-y&amp;type=bug&amp;g=' + encodeURIComponent(g.id) + '" data-nav>' + svg(I.flag) + 'Báo lỗi</a>' +
      '<button class="btn btn-primary fs-btn" data-act="fullscreen">' + svg(I.full) + 'Toàn màn hình<kbd>F</kbd></button>' +
      '</div>' +
      '<div class="rotate-tip">' + svg(I.phone, 22, ' style="color:var(--sun);flex:none"') + '<span>Xoay ngang điện thoại để khung game rộng hơn.</span></div>' +
      '</section>';

    out += '<section class="play-info"><div class="about"><h2>Về game này</h2><p>' + (g.desc || '') + '</p>' +
      '<div class="tags">' + (g.tags || []).map(function (t) { return '<button data-act="go-tag" data-v="' + esc(plain(t)) + '">#' + t + '</button>'; }).join('') + '</div>' +
      '<p class="note">Tiến độ được lưu trên trình duyệt này.</p></div>';
    if (related.length) {
      out += '<div class="related"><div class="sec-head"><h2>Chơi tiếp</h2><a class="more-link" href="?cat=' + esc(g.category) + '" data-nav>Tất cả ' + esc(cat) + ' →</a></div>' +
        '<div class="grid">' + related.map(cardHtml).join('') + '</div></div>';
    }
    out += '</section></main>' + footer();
    return out;
  }

  function startStage() {
    var f = document.getElementById('gameFrame');
    var g = byId(route().id);
    if (!f || !g) return;
    var loading = document.getElementById('stageLoading');
    var err = document.getElementById('stageError');
    loading.hidden = false; err.hidden = true;
    f.onload = function () {
      if (!f.getAttribute('src')) return;
      clearTimeout(S.loadTimer);
      loading.hidden = true;
    };
    clearTimeout(S.loadTimer);
    S.loadTimer = setTimeout(function () { loading.hidden = true; err.hidden = false; }, 25000);
    f.setAttribute('src', 'about:blank');
    setTimeout(function () { f.setAttribute('src', g.file); }, 30);
  }

  function toggleFullscreen() {
    var st = document.getElementById('stage');
    if (!st) return;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      return;
    }
    var req = st.requestFullscreen || st.webkitRequestFullscreen;
    if (req) {
      var p = req.call(st);
      if (p && p.catch) p.catch(function () { openDirect(); });
    } else openDirect();
  }
  function openDirect() {
    var g = byId(route().id);
    if (g) location.href = g.file;
  }

  /* ---------- Trang góp ý ---------- */
  function mine() {
    try { return JSON.parse(lsGet(MINE_KEY) || '[]') || []; } catch (e) { return []; }
  }

  function viewFeedback(r) {
    var t = FEEDBACK_TYPES.find(function (x) { return x.id === S.fbType; }) || FEEDBACK_TYPES[0];
    var vis = visible().slice().sort(function (a, b) { return plain(a.name).localeCompare(plain(b.name), 'vi'); });
    var needGame = t.id === 'bug' || t.id === 'content';
    var name = (window.GameHubAuth && GameHubAuth.getName && GameHubAuth.getName()) || '';
    var out = '<main class="fb wrap"><div class="fb-main"><div><h1>Góp ý cho GameHub</h1>' +
      '<p>Muốn có game mới, thấy chỗ nào viết sai, hay gặp lỗi khi chơi? Kể cho Phúc nghe. Mỗi góp ý đều được đọc.</p></div>';

    if (S.fbSent) {
      out += '<div class="fb-ok" role="status"><span class="ok-mark" aria-hidden="true">' + svg(I.check, 22, ' style="color:#15130F"') + '</span>' +
        '<h2>Đã gửi! Cảm ơn bạn.</h2><p>Góp ý của bạn đã nằm trong danh sách bên cạnh. Khi Phúc xử lý xong, trạng thái sẽ đổi tại đây.</p>' +
        '<div class="row"><button class="btn btn-primary" data-act="fb-again">Gửi góp ý khác</button><a class="btn" href="./" data-nav>Về trang chủ</a></div></div>';
    } else {
      out += '<form class="fb-form" id="fbForm" novalidate>' +
        '<fieldset><legend>Bạn muốn góp ý về điều gì?</legend><div class="types">' + FEEDBACK_TYPES.map(function (x) {
          return '<button type="button" data-act="fb-type" data-v="' + x.id + '" aria-pressed="' + (x.id === t.id) + '">' +
            '<span class="sq" style="background:' + x.color + '"></span><b>' + esc(x.label) + '</b><span>' + esc(x.hint) + '</span></button>';
        }).join('') + '</div></fieldset>';
      if (needGame) {
        out += '<label class="fld"><span>Game nào?</span><select name="game"><option value="">— Chọn game —</option>' + vis.map(function (g) {
          return '<option value="' + esc(g.id) + '"' + (g.id === r.g ? ' selected' : '') + '>' + esc(plain(g.name)) + '</option>';
        }).join('') + '</select></label>';
      }
      if (t.id === 'bug') {
        out += '<fieldset><legend>Bạn chơi bằng gì?</legend><div class="devs">' + DEVICES.map(function (d) {
          return '<button type="button" class="chip" style="height:44px;padding:0 16px" data-act="fb-dev" data-v="' + d[0] + '" aria-pressed="' + (S.fbDevice === d[0]) + '">' + d[1] + '</button>';
        }).join('') + '</div></fieldset>';
      }
      if (t.id === 'new') {
        out += '<label class="fld"><span>Tên hoặc kiểu game bạn muốn</span><input type="text" name="title" maxlength="120" placeholder="VD: game đua thuyền, giống Rắn Săn Mồi nhưng 2 người chơi…"></label>';
      }
      out += '<label class="fld"><span>' + esc(t.q) + '</span><textarea name="body" rows="6" maxlength="2000" placeholder="' + esc(t.ph) + '"></textarea><small>' + esc(t.help) + '</small></label>' +
        '<label class="fld"><span>Tên của bạn <span style="font-weight:400;color:var(--faint)">(không bắt buộc)</span></span><input type="text" name="name" maxlength="40" value="' + esc(name) + '">' +
        '<small>Lấy từ tên bạn đã nhập trên GameHub. Đừng ghi số điện thoại hay địa chỉ.</small></label>' +
        (S.fbErr ? '<p class="fb-err" role="alert">' + S.fbErr + '</p>' : '') +
        '<div class="send-row"><button type="submit" class="btn btn-primary"' + (S.fbSending ? ' disabled' : '') + '>' + (S.fbSending ? 'Đang gửi…' : 'Gửi góp ý') + '</button>' +
        '<span>' + (t.id === 'bug' ? 'Trình duyệt và thiết bị được gửi kèm tự động để dễ tìm lỗi.' : 'Mất chưa tới một phút.') + '</span></div>' +
        '</form>';
    }
    out += '</div>';

    var my = mine();
    out += '<aside class="fb-side" aria-labelledby="mine"><div><h2 id="mine">Góp ý của bạn</h2>' +
      (my.length ? '<div class="mine">' + my.slice(0, 20).map(function (m) {
        var st = S.mineStatus[m.id] || {};
        var code = st.status || 'sent';
        var label = { sent: 'ĐÃ GỬI', doing: 'ĐANG LÀM', done: 'XONG' }[code] || 'ĐÃ GỬI';
        var tl = (FEEDBACK_TYPES.find(function (x) { return x.id === m.type; }) || {}).label || '';
        return '<div><div class="top"><span>' + esc(tl) + '</span><span class="st ' + code + '">' + label + '</span></div>' +
          '<span class="txt">' + esc(m.text) + '</span>' +
          (st.reply ? '<span class="txt" style="color:var(--muted)">Phúc: ' + esc(st.reply) + '</span>' : '') +
          (st.link ? '<a href="' + esc(st.link) + '">Xem →</a>' : '') + '</div>';
      }).join('') + '</div>'
        : '<p>Chưa có góp ý nào từ trình duyệt này. Góp ý bạn gửi sẽ hiện ở đây cùng trạng thái xử lý.</p>') +
      '</div><div><h2 class="lbl">SAU KHI GỬI</h2><ol>' +
      '<li><strong>Đã gửi</strong> — góp ý đến hộp thư của Phúc.</li>' +
      '<li><strong>Đang làm</strong> — Phúc đã đọc và bắt tay vào sửa hoặc làm game.</li>' +
      '<li><strong>Xong</strong> — đã có trên GameHub, kèm link tới game.</li></ol></div></aside></main>';
    return out;
  }

  function submitFeedback(form) {
    var fd = new FormData(form);
    var body = String(fd.get('body') || '').trim();
    var title = String(fd.get('title') || '').trim();
    if (!body && !title) { S.fbErr = 'Viết vài chữ để Phúc hiểu bạn muốn gì nhé.'; render(); return; }
    var gameId = String(fd.get('game') || '');
    var g = gameId ? byId(gameId) : null;
    var payload = {
      action: 'feedback', type: S.fbType, body: body, title: title,
      game: gameId, gameName: g ? plain(g.name) : '', name: String(fd.get('name') || '').trim(),
      device: S.fbType === 'bug' ? S.fbDevice : '',
      ua: S.fbType === 'bug' ? navigator.userAgent + ' | ' + screen.width + 'x' + screen.height : '',
      page: location.href
    };
    S.fbSending = true; S.fbErr = ''; render();
    fetch(API, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload), credentials: 'same-origin' })
      .then(function (r) { return r.json().catch(function () { return { ok: false, error: r.status === 404 ? '404' : 'HTTP ' + r.status }; }); })
      .then(function (j) {
        S.fbSending = false;
        if (!j.ok) throw new Error(j.error || 'Lỗi');
        var list = mine();
        list.unshift({ id: j.id, type: S.fbType, text: (title ? title + ' — ' : '') + body, at: Date.now() });
        lsSet(MINE_KEY, JSON.stringify(list.slice(0, 50)));
        S.fbSent = true;
        render();
        window.scrollTo(0, 0);
      })
      .catch(function (e) {
        S.fbSending = false;
        var onPages = /github\.io$/.test(location.hostname);
        S.fbErr = onPages || e.message === '404' || e instanceof TypeError
          ? 'Bản này chưa gửi góp ý được. Mở <a href="https://phuc61820.byethost8.com/games/?view=gop-y" style="text-decoration:underline">phuc61820.byethost8.com</a> để gửi nhé.'
          : esc(e.message);
        render();
      });
  }

  function loadMineStatus() {
    var ids = mine().map(function (m) { return m.id; }).filter(Boolean).slice(0, 50);
    if (!ids.length || S.mineLoaded) return;
    S.mineLoaded = true;
    fetch(API + '?action=feedback-status&ids=' + encodeURIComponent(ids.join(',')), { cache: 'no-store', credentials: 'same-origin' })
      .then(function (r) { return r.ok ? r.json() : null; })
      .then(function (j) {
        if (!j || !j.ok) return;
        S.mineStatus = j.items || {};
        if (route().view === 'feedback') render();
      }).catch(function () {});
  }

  /* ---------- Quiz bí mật ---------- */
  function quizModal() {
    return '<div class="modal-bg" data-act="quiz-close"><div class="modal" role="dialog" aria-modal="true" aria-labelledby="quizTitle" data-stop>' +
      '<h3 id="quizTitle">Thử thách tác giả</h3><p>Trả lời đúng cả 5 câu để mở game bí mật.</p>' +
      HUB_QUIZ.map(function (q, i) {
        return '<label>' + (i + 1) + '. ' + esc(q.q) + '<input type="text" id="quiz' + i + '" maxlength="40" autocomplete="off"></label>';
      }).join('') +
      '<span class="err" id="quizErr" role="alert"></span>' +
      '<div class="row"><button class="btn" data-act="quiz-close">Hủy</button><button class="btn btn-primary" data-act="quiz-try">Mở khóa</button></div>' +
      '</div></div>';
  }
  function tryUnlock() {
    var first = document.getElementById('quiz0');
    if (first && window.GameAdmin && GameAdmin.check(first.value)) return unlock();
    var wrong = [];
    HUB_QUIZ.forEach(function (q, i) {
      var inp = document.getElementById('quiz' + i);
      var ok = inp && q.a.some(function (a) { return normalizeVi(a) === normalizeVi(inp.value); });
      if (inp) inp.classList.toggle('bad', !ok);
      if (!ok) wrong.push(i);
    });
    if (!wrong.length) return unlock();
    document.getElementById('quizErr').textContent = 'Sai ' + wrong.length + '/' + HUB_QUIZ.length + ' câu — thử lại đi!';
  }
  function unlock() {
    hubUnlocked = true;
    lsSet('gameHubUnlocked', 'true');
    S.quiz = false;
    render();
  }

  /* ================= Sự kiện ================= */
  document.addEventListener('click', function (e) {
    var a = e.target.closest('a[data-nav]');
    if (a && !e.metaKey && !e.ctrlKey && !e.shiftKey && !e.altKey && e.button === 0) {
      e.preventDefault();
      var url = new URL(a.getAttribute('href'), location.href);
      var samePage = url.search === location.search && url.hash;
      history.pushState(null, '', url.pathname + url.search + url.hash);
      if (samePage) { var el = document.getElementById(url.hash.slice(1)); if (el) el.scrollIntoView({ behavior: 'smooth' }); return; }
      onRoute(!url.hash);
      return;
    }
    var b = e.target.closest('[data-act]');
    if (!b) {
      var tp = document.getElementById('tagpick');
      if (tp && tp.open && !e.target.closest('#tagpick')) tp.open = false;
      return;
    }
    if (e.target.closest('[data-stop]') && b.dataset.act === 'quiz-close' && !b.matches('button')) return;
    var v = b.dataset.v;
    switch (b.dataset.act) {
      case 'theme':
        if (window.toggleMode) toggleMode();
        document.querySelectorAll('[data-act=theme]').forEach(function (x) { x.innerHTML = themeIcon(); });
        break;
      case 'hero': S.hero = +b.dataset.i; render(); break;
      case 'cat':
        S.cat = v; S.shown = PAGE_SIZE;
        if (!document.getElementById('allGrid')) { go('?cat=' + encodeURIComponent(v)); break; }
        renderAll(); syncUrl();
        if (b.closest('.bento')) scrollToAll();
        break;
      case 'set': S.set = v; S.cat = 'all'; S.tag = ''; S.shown = PAGE_SIZE; renderAll(); syncUrl(); scrollToAll(); break;
      case 'clear-set': S.set = ''; S.tag = ''; S.shown = PAGE_SIZE; renderAll(); syncUrl(); break;
      case 'tag': S.tag = v; S.shown = PAGE_SIZE; renderAll(); syncUrl(); break;
      case 'go-tag': go('?tag=' + encodeURIComponent(v)); break;
      case 'more': S.shown += PAGE_SIZE; renderAll(); break;
      case 'reload': startStage(); break;
      case 'fullscreen': toggleFullscreen(); break;
      case 'quiz': S.quiz = true; render(); setTimeout(function () { var i = document.getElementById('quiz0'); if (i) i.focus(); }, 0); break;
      case 'quiz-close': S.quiz = false; render(); break;
      case 'quiz-try': tryUnlock(); break;
      case 'lock':
        if (confirm('Khóa lại game bí mật?')) { hubUnlocked = false; lsDel('gameHubUnlocked'); render(); }
        break;
      case 'fb-type': S.fbType = v; S.fbErr = ''; render(); break;
      case 'fb-dev': S.fbDevice = v; document.querySelectorAll('[data-act=fb-dev]').forEach(function (x) { x.setAttribute('aria-pressed', String(x.dataset.v === v)); }); break;
      case 'fb-again': S.fbSent = false; render(); break;
    }
  });
  document.addEventListener('submit', function (e) {
    if (e.target.id === 'fbForm') { e.preventDefault(); submitFeedback(e.target); }
  });
  document.addEventListener('keydown', function (e) {
    var typing = /^(INPUT|TEXTAREA|SELECT)$/.test(document.activeElement && document.activeElement.tagName);
    if (S.quiz) {
      if (e.key === 'Escape') { S.quiz = false; render(); }
      if (e.key === 'Enter') tryUnlock();
      return;
    }
    if (e.key === 'Escape') { var tp = document.getElementById('tagpick'); if (tp) tp.open = false; }
    if (typing || e.metaKey || e.ctrlKey || e.altKey) return;
    if (e.key === '/' && document.getElementById('q')) { e.preventDefault(); document.getElementById('q').focus(); }
    if ((e.key === 'f' || e.key === 'F') && document.getElementById('stage')) { e.preventDefault(); toggleFullscreen(); }
  });

  /* ================= API cho file khác ================= */
  window.GameHub = {
    refresh: function () {
      S.uploadsLoaded = true;
      if (route().view === 'home' && document.getElementById('allGrid')) {
        // giữ ô tìm kiếm và vị trí cuộn: chỉ vẽ lại phần trên + danh sách
        var y = window.scrollY;
        render();
        window.scrollTo(0, y);
      } else if (route().view !== 'play' || !document.getElementById('gameFrame')) render();
    },
    uploadsDone: function () {
      if (S.uploadsLoaded) return;
      S.uploadsLoaded = true;
      if (route().view === 'play' && !document.getElementById('gameFrame')) render();
    }
  };

  document.addEventListener('DOMContentLoaded', function () {
    var r = route();
    if (r.view === 'home') { S.cat = r.cat || 'all'; S.tag = r.tag || ''; S.set = r.set || ''; }
    if (r.view === 'feedback' && r.type) S.fbType = r.type;
    render();
    if (r.view === 'home' && (r.cat || r.tag || r.set)) setTimeout(scrollToAll, 50);
    else if (location.hash) setTimeout(function () { var el = document.getElementById(location.hash.slice(1)); if (el) el.scrollIntoView(); }, 50);
  });
})();
