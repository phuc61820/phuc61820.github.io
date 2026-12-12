/**
 * GAME HUB - Mật khẩu admin dùng chung cho mọi game
 * Nạp trong <head>, sau theme.js: <script src="../js/admin.js?v=1"></script>
 *
 * Một mật khẩu cho tất cả game, mở riêng cho từng game (mỗi game một ô nhập).
 * Mật khẩu không nằm trong mã: chỉ so mã băm SHA-256.
 *
 * API (window.GameAdmin):
 *   GameAdmin.isOn()               -> true nếu admin đang bật cho game hiện tại
 *   GameAdmin.useAdmin()           -> React hook, trả true/false, tự vẽ lại khi đổi
 *   GameAdmin.onChange(cb)         -> cb(on) mỗi khi bật/tắt; trả hàm huỷ đăng ký
 *   GameAdmin.setInfo(text)        -> mô tả lợi thế admin, hiện trong hộp admin
 *   GameAdmin.setActions([{ label, run }])
 *                                  -> nút thêm trong hộp admin khi đang bật (vd +1000 xu)
 *   GameAdmin.place({ top, right, bottom, left })
 *                                  -> dời nút chìa khóa nếu che chữ/nút của game (giá trị CSS, vd '12px')
 *   GameAdmin.open()               -> mở hộp nhập mật khẩu
 *   GameAdmin.check(text)          -> true nếu đúng mật khẩu (không bật gì)
 *   GameAdmin.unlock(text)         -> bật admin nếu đúng mật khẩu, trả true/false
 *   GameAdmin.lock()               -> tắt admin cho game hiện tại
 *   GameAdmin.key()                -> khoá localStorage của game hiện tại
 *   GameAdmin.setGame(id)          -> file nhiều game con: báo game con đang chơi (id = hash của nó trong
 *                                     games-data.js), null khi về menu. Dùng khi file không giữ #hash lúc chơi.
 *   GameAdmin.refresh()            -> đọc lại trạng thái theo #hash hiện tại (gọi sau history.replaceState,
 *                                     vì đổi hash kiểu đó không phát sự kiện hashchange)
 *
 * Khoá lưu: gamehub_admin_<file>[#<hash>], vd gamehub_admin_rblx-obby.html#tower.
 * Thêm data-ui="off" vào thẻ <script> để không hiện nút (trang hub dùng check()).
 */
(function () {
  var HASH = '9aecd7ba188eeb401f37dab9c72e505e699f17febb3a5f886de1a88e2ea662d1';
  var PREFIX = 'gamehub_admin_';
  var sub;  // game con do setGame() đặt; undefined = theo #hash
  var script = document.currentScript;
  var showUi = !(script && script.getAttribute('data-ui') === 'off');

  /* ---------- SHA-256 (đồng bộ, chạy được cả trên http) ---------- */
  function sha256(str) {
    var K = [
      0x428a2f98, 0x71374491, 0xb5c0fbcf, 0xe9b5dba5, 0x3956c25b, 0x59f111f1, 0x923f82a4, 0xab1c5ed5,
      0xd807aa98, 0x12835b01, 0x243185be, 0x550c7dc3, 0x72be5d74, 0x80deb1fe, 0x9bdc06a7, 0xc19bf174,
      0xe49b69c1, 0xefbe4786, 0x0fc19dc6, 0x240ca1cc, 0x2de92c6f, 0x4a7484aa, 0x5cb0a9dc, 0x76f988da,
      0x983e5152, 0xa831c66d, 0xb00327c8, 0xbf597fc7, 0xc6e00bf3, 0xd5a79147, 0x06ca6351, 0x14292967,
      0x27b70a85, 0x2e1b2138, 0x4d2c6dfc, 0x53380d13, 0x650a7354, 0x766a0abb, 0x81c2c92e, 0x92722c85,
      0xa2bfe8a1, 0xa81a664b, 0xc24b8b70, 0xc76c51a3, 0xd192e819, 0xd6990624, 0xf40e3585, 0x106aa070,
      0x19a4c116, 0x1e376c08, 0x2748774c, 0x34b0bcb5, 0x391c0cb3, 0x4ed8aa4a, 0x5b9cca4f, 0x682e6ff3,
      0x748f82ee, 0x78a5636f, 0x84c87814, 0x8cc70208, 0x90befffa, 0xa4506ceb, 0xbef9a3f7, 0xc67178f2
    ];
    var H = [0x6a09e667, 0xbb67ae85, 0x3c6ef372, 0xa54ff53a, 0x510e527f, 0x9b05688c, 0x1f83d9ab, 0x5be0cd19];
    var bytes = [];
    var utf8 = unescape(encodeURIComponent(str));
    for (var i = 0; i < utf8.length; i++) bytes.push(utf8.charCodeAt(i));
    var bitLen = bytes.length * 8;
    bytes.push(0x80);
    while (bytes.length % 64 !== 56) bytes.push(0);
    for (i = 7; i >= 0; i--) bytes.push(i >= 4 ? 0 : (bitLen >>> (i * 8)) & 0xff);
    var W = new Array(64);
    for (var off = 0; off < bytes.length; off += 64) {
      for (i = 0; i < 16; i++) {
        W[i] = (bytes[off + i * 4] << 24) | (bytes[off + i * 4 + 1] << 16) | (bytes[off + i * 4 + 2] << 8) | bytes[off + i * 4 + 3];
      }
      for (i = 16; i < 64; i++) {
        var a0 = W[i - 15], a1 = W[i - 2];
        var s0 = ((a0 >>> 7) | (a0 << 25)) ^ ((a0 >>> 18) | (a0 << 14)) ^ (a0 >>> 3);
        var s1 = ((a1 >>> 17) | (a1 << 15)) ^ ((a1 >>> 19) | (a1 << 13)) ^ (a1 >>> 10);
        W[i] = (W[i - 16] + s0 + W[i - 7] + s1) | 0;
      }
      var a = H[0], b = H[1], c = H[2], d = H[3], e = H[4], f = H[5], g = H[6], h = H[7];
      for (i = 0; i < 64; i++) {
        var S1 = ((e >>> 6) | (e << 26)) ^ ((e >>> 11) | (e << 21)) ^ ((e >>> 25) | (e << 7));
        var ch = (e & f) ^ (~e & g);
        var t1 = (h + S1 + ch + K[i] + W[i]) | 0;
        var S0 = ((a >>> 2) | (a << 30)) ^ ((a >>> 13) | (a << 19)) ^ ((a >>> 22) | (a << 10));
        var mj = (a & b) ^ (a & c) ^ (b & c);
        var t2 = (S0 + mj) | 0;
        h = g; g = f; f = e; e = (d + t1) | 0; d = c; c = b; b = a; a = (t1 + t2) | 0;
      }
      H[0] = (H[0] + a) | 0; H[1] = (H[1] + b) | 0; H[2] = (H[2] + c) | 0; H[3] = (H[3] + d) | 0;
      H[4] = (H[4] + e) | 0; H[5] = (H[5] + f) | 0; H[6] = (H[6] + g) | 0; H[7] = (H[7] + h) | 0;
    }
    var out = '';
    for (i = 0; i < 8; i++) out += ('00000000' + (H[i] >>> 0).toString(16)).slice(-8);
    return out;
  }

  function check(text) {
    return sha256(String(text == null ? '' : text).trim().toLowerCase()) === HASH;
  }

  /* ---------- Trạng thái theo từng game ---------- */
  function key() {
    var path = location.pathname;
    var i = path.indexOf('/games/');
    var file = i >= 0 ? path.slice(i + 7) : path.replace(/^\//, '');
    if (!file || /\/$/.test(file)) file += 'index.html';
    var h = sub !== undefined ? sub : location.hash.slice(1);
    return PREFIX + file + (h ? '#' + h : '');
  }
  function lsGet(k) { try { return localStorage.getItem(k); } catch (e) { return null; } }
  function lsSet(k, v) { try { localStorage.setItem(k, v); } catch (e) {} }
  function lsDel(k) { try { localStorage.removeItem(k); } catch (e) {} }

  var on = lsGet(key()) === '1';
  var listeners = [];
  var info = '';
  var actions = [];

  function isOn() { return on; }
  function set(next) {
    if (next === on) { renderBtn(); return; }
    on = next;
    renderBtn();
    listeners.slice().forEach(function (cb) { try { cb(on); } catch (e) { console.error(e); } });
    try { window.dispatchEvent(new CustomEvent('gameadmin', { detail: { on: on } })); } catch (e) {}
  }
  function unlock(text) {
    if (!check(text)) return false;
    lsSet(key(), '1');
    set(true);
    return true;
  }
  function lock() { lsDel(key()); set(false); }
  function onChange(cb) {
    listeners.push(cb);
    return function () { listeners = listeners.filter(function (x) { return x !== cb; }); };
  }
  function useAdmin() {
    var R = window.React;
    var st = R.useState(on);
    R.useEffect(function () { st[1](on); return onChange(st[1]); }, []);
    return st[0];
  }
  function setInfo(text) { info = text || ''; renderModal(); }
  function setActions(list) { actions = list || []; renderModal(); }
  var pos = null;
  function place(p) { pos = p; applyPos(); }
  function applyPos() {
    if (!btn || !pos) return;
    ['top', 'right', 'bottom', 'left'].forEach(function (k) { btn.style[k] = pos[k] != null ? pos[k] : 'auto'; });
  }

  // Đổi game con trong file hub (#hash) thì đọc lại trạng thái của game đó
  function refresh() { set(lsGet(key()) === '1'); }
  function setGame(id) { sub = id ? String(id) : ''; refresh(); }
  window.addEventListener('hashchange', refresh);

  /* ---------- Giao diện: nút + hộp nhập ---------- */
  var btn = null, modal = null, msg = '';
  var ICON = '<svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">' +
    '<circle cx="8" cy="15" r="4"/><path d="M10.8 12.2 20 3M16 7l3 3M14 9l2 2"/></svg>';

  function css() {
    var s = document.createElement('style');
    s.textContent = [
      '#gameAdminBtn{position:fixed;top:60px;right:15px;z-index:99999;width:34px;height:34px;border-radius:50%;',
      'border:2px solid rgba(255,255,255,0.25);background:rgba(30,30,50,0.75);color:#cbd5e1;cursor:pointer;',
      'display:flex;align-items:center;justify-content:center;padding:0;opacity:0.7;',
      'backdrop-filter:blur(8px);-webkit-backdrop-filter:blur(8px);box-shadow:0 2px 12px rgba(0,0,0,0.4);transition:transform .15s,opacity .15s}',
      '#gameAdminBtn:hover{transform:scale(1.12);opacity:1}',
      '#gameAdminBtn.on{opacity:1;color:#1f1300;background:#fbbf24;border-color:#fde68a;box-shadow:0 0 14px rgba(251,191,36,0.7)}',
      'body.light-mode #gameAdminBtn:not(.on){background:rgba(255,255,255,0.9);color:#334155;border-color:rgba(0,0,0,0.18)}',
      '#gameAdminModal{position:fixed;inset:0;z-index:100000;background:rgba(0,0,0,0.6);display:flex;align-items:center;justify-content:center;padding:16px;',
      'font-family:system-ui,-apple-system,"Segoe UI",Roboto,sans-serif}',
      '#gameAdminModal .ga-box{background:#151827;color:#e5e7eb;border:1px solid rgba(255,255,255,0.15);border-radius:14px;padding:20px;width:100%;max-width:340px;box-shadow:0 10px 40px rgba(0,0,0,0.5);text-align:left}',
      '#gameAdminModal h3{margin:0 0 6px;font-size:18px;color:#fbbf24}',
      '#gameAdminModal p{margin:0 0 12px;font-size:14px;line-height:1.45;color:#cbd5e1}',
      '#gameAdminModal input{width:100%;box-sizing:border-box;padding:10px 12px;border-radius:9px;border:2px solid rgba(255,255,255,0.2);background:rgba(0,0,0,0.35);color:#fff;font-size:16px;outline:none;font-family:inherit}',
      '#gameAdminModal input:focus{border-color:#fbbf24}',
      '#gameAdminModal .ga-err{min-height:18px;margin:6px 0 4px;font-size:13px;color:#fca5a5}',
      '#gameAdminModal .ga-row{display:flex;gap:8px;flex-wrap:wrap;margin-top:8px}',
      '#gameAdminModal button{flex:1;min-width:90px;padding:9px 12px;border-radius:9px;border:1px solid rgba(255,255,255,0.2);background:rgba(255,255,255,0.08);color:#e5e7eb;font-size:14px;font-weight:600;cursor:pointer;font-family:inherit}',
      '#gameAdminModal button.ga-main{background:#fbbf24;color:#1f1300;border-color:#fbbf24}',
      '#gameAdminModal button.ga-act{background:rgba(251,191,36,0.15);border-color:rgba(251,191,36,0.5);color:#fde68a}',
      '#gameAdminModal .ga-on{display:inline-block;padding:2px 8px;border-radius:99px;background:#16a34a;color:#fff;font-size:12px;font-weight:700;margin-bottom:8px}'
    ].join('');
    (document.head || document.documentElement).appendChild(s);
  }

  function renderBtn() {
    if (!btn) return;
    btn.classList.toggle('on', on);
    btn.title = on ? 'Admin đang bật' : 'Admin';
    btn.setAttribute('aria-label', btn.title);
  }

  function esc(s) {
    return String(s).replace(/[&<>"']/g, function (c) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
    });
  }

  function renderModal() {
    if (!modal) return;
    var html = '<div class="ga-box" role="dialog" aria-modal="true" aria-labelledby="gaTitle">';
    if (on) {
      html += '<h3 id="gaTitle">Admin</h3><span class="ga-on">Đang bật</span>' +
        '<p>' + esc(info || 'Đã bật lợi thế admin cho game này.') + '</p>';
      if (actions.length) {
        html += '<div class="ga-row">' + actions.map(function (a, i) {
          return '<button class="ga-act" data-ga="act" data-i="' + i + '">' + esc(a.label) + '</button>';
        }).join('') + '</div>';
      }
      html += '<div class="ga-err" role="status">' + esc(msg) + '</div>' +
        '<div class="ga-row"><button data-ga="off">Tắt admin</button><button class="ga-main" data-ga="close">Đóng</button></div>';
    } else {
      html += '<h3 id="gaTitle">Admin</h3><p>Nhập mật khẩu admin để mở lợi thế cho game này.</p>' +
        '<form data-ga="form"><input type="password" id="gaInput" placeholder="Mật khẩu" aria-label="Mật khẩu admin" autocomplete="off">' +
        '<div class="ga-err" role="alert">' + esc(msg) + '</div>' +
        '<div class="ga-row"><button type="button" data-ga="close">Hủy</button><button type="submit" class="ga-main">Mở</button></div></form>';
    }
    modal.innerHTML = html + '</div>';
    var inp = modal.querySelector('#gaInput');
    if (inp) setTimeout(function () { inp.focus(); }, 0);
  }

  function open() {
    if (!document.body) return;
    msg = '';
    if (!modal) {
      modal = document.createElement('div');
      modal.id = 'gameAdminModal';
      modal.addEventListener('click', onModalClick);
      modal.addEventListener('submit', function (e) {
        e.preventDefault();
        var inp = modal.querySelector('#gaInput');
        if (unlock(inp ? inp.value : '')) { msg = ''; renderModal(); }
        else { msg = 'Sai mật khẩu'; renderModal(); }
      });
      modal.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); e.stopPropagation(); });
      modal.addEventListener('keyup', function (e) { e.stopPropagation(); });
      modal.addEventListener('keypress', function (e) { e.stopPropagation(); });
    }
    document.body.appendChild(modal);
    renderModal();
  }
  function close() {
    if (modal && modal.parentNode) modal.parentNode.removeChild(modal);
  }
  function onModalClick(e) {
    if (e.target === modal) return close();
    var b = e.target.closest('[data-ga]');
    if (!b) return;
    var act = b.getAttribute('data-ga');
    if (act === 'close') close();
    else if (act === 'off') { lock(); msg = ''; close(); }
    else if (act === 'act') {
      var a = actions[+b.getAttribute('data-i')];
      if (a && on) {
        try { var r = a.run(); msg = typeof r === 'string' ? r : 'Đã xong: ' + a.label; }
        catch (err) { console.error(err); msg = 'Lỗi, thử lại'; }
        renderModal();
      }
    }
  }

  function mount() {
    if (!showUi || btn || !document.body) return;
    css();
    btn = document.createElement('button');
    btn.id = 'gameAdminBtn';
    btn.type = 'button';
    btn.innerHTML = ICON;
    btn.addEventListener('click', function (e) { e.stopPropagation(); open(); });
    document.body.appendChild(btn);
    renderBtn();
    applyPos();
  }
  if (showUi) {
    if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', mount);
    else mount();
  }

  window.GameAdmin = {
    isOn: isOn, useAdmin: useAdmin, onChange: onChange, setInfo: setInfo, setActions: setActions, place: place, refresh: refresh, setGame: setGame,
    open: open, check: check, unlock: unlock, lock: lock, key: key
  };
})();
