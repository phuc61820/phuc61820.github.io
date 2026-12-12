/**
 * HUB SLOTS — cầu nối giữa tool Tạo Link (/up/) và layout của Game Hub.
 *
 * Game thêm qua tool được lưu trên server dưới dạng:
 *   { id, slug, file, game: {name, icon, desc, tags, bg, border}, placement: {...} }
 * "placement" (nơi hiển thị) là một object tự do: server không hiểu nó, chỉ lưu lại.
 * File này quyết định:
 *   fields()        — các lựa chọn "hiển thị ở đâu" mà tool vẽ thành form
 *   cardUses        — thông tin thẻ nào layout có dùng (tool ẩn ô không dùng)
 *   toGame(e)       — entry -> object theo schema GAMES (+ cờ khu vực cho layout)
 *   apply(list, es) — chèn các game đó vào danh sách GAMES theo placement
 *   describe(p)     — mô tả ngắn placement để hiện trong trang quản lý
 *   previewCard(g)  — HTML thẻ xem trước trong tool (cần css/covers.css)
 *
 * Layout hiện tại (v2, thiết kế "khung tối, bìa rực rỡ"): các khu Tuyển chọn, Game lớn,
 * Mới thêm, Tất cả game. Bìa lấy màu + hoạ tiết theo thể loại, không dùng icon/màu riêng.
 * Cờ khu vực trên game: heroPick (Tuyển chọn), bigPick (Game lớn), freshPick (Mới thêm).
 *
 * Đổi layout: chỉ sửa file này (và js/hub.js đọc cờ). Khóa lạ bị bỏ qua, khóa thiếu
 * dùng giá trị mặc định, nên game thêm từ trước vẫn có chỗ.
 *
 * Cần nạp sau js/games-data.js (dùng CATEGORIES, GAMES).
 */
(function () {
  function esc(s) {
    return String(s == null ? '' : s)
      .replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;').replace(/'/g, '&#39;');
  }
  function plain(s) {
    var d = document.createElement('textarea');
    d.innerHTML = String(s || '');
    return d.value;
  }
  function categories() {
    return (typeof CATEGORIES !== 'undefined' ? Object.values(CATEGORIES) : [])
      .filter(function (c) { return c.id !== 'all'; });
  }
  function bool(v, dflt) { return v === undefined || v === null || v === '' ? dflt : !!v && v !== 'false' && v !== '0'; }

  window.HubSlots = {
    version: 2,

    /** Tool ẩn ô icon / màu thẻ vì layout v2 vẽ bìa theo thể loại. */
    cardUses: { icon: false, colors: false },

    /**
     * Mỗi field: { key, label, type: 'select'|'checkbox'|'text', default, options?, hint? }
     * options: [{ value, label, group? }]. Gọi lại mỗi lần vẽ form (GAMES có thể đã đổi).
     */
    fields: function (games) {
      games = games || (typeof GAMES !== 'undefined' ? GAMES : []);
      var cats = categories();
      var catName = {};
      cats.forEach(function (c) { catName[c.id] = plain(c.name); });
      var after = games.filter(function (g) { return g.file.indexOf('#') < 0; }).map(function (g) {
        return { value: 'after:' + g.id, label: 'Sau: ' + plain(g.name), group: catName[g.category] || 'Khác' };
      });
      return [
        {
          key: 'category', label: 'Thể loại (quyết định màu bìa)', type: 'select',
          default: cats.length ? cats[0].id : '',
          options: cats.map(function (c) { return { value: c.id, label: plain(c.name) }; })
        },
        { key: 'fresh', label: 'Hiện trong "Mới thêm"', type: 'checkbox', default: true },
        { key: 'hero', label: 'Đưa lên "Tuyển chọn" (bìa lớn đầu trang)', type: 'checkbox', default: false },
        { key: 'big', label: 'Hiện trong "Game lớn"', type: 'checkbox', default: false },
        {
          key: 'position', label: 'Thứ tự trong "Tất cả game"', type: 'select', default: 'top',
          hint: '"Mới thêm" lấy các game đứng đầu danh sách này.',
          options: [
            { value: 'top', label: 'Đầu danh sách (mới nhất lên trước)' },
            { value: 'end', label: 'Cuối danh sách' }
          ].concat(after)
        },
        { key: 'secret', label: 'Game bí mật (chỉ hiện khi đã mở khóa)', type: 'checkbox', default: false }
      ];
    },

    /** Entry từ server -> object theo schema GAMES (đã escape vì hub chèn thẳng HTML). */
    toGame: function (e) {
      var g = e.game || {};
      var p = e.placement || {};
      var cats = categories();
      var known = cats.some(function (c) { return c.id === p.category; });
      return {
        id: e.id,
        name: esc(g.name || e.slug),
        icon: g.icon ? esc(g.icon) : '',
        desc: esc(g.desc || ''),
        tags: (g.tags || []).map(esc),
        category: known ? p.category : (cats[0] ? cats[0].id : ''),
        bg: '', border: '',
        file: e.file || ('/' + e.slug),
        hidden: bool(p.secret, false),
        // cờ khu vực (layout v2); "featured" là khóa của layout v1
        heroPick: bool(p.hero, bool(p.featured, false)),
        bigPick: bool(p.big, false),
        freshPick: bool(p.fresh, true),
        uploaded: true,
        placement: p
      };
    },

    /** Chèn entries vào list (sửa tại chỗ). Entry cũ trước, nên "top" cho game mới nhất đứng đầu. */
    apply: function (list, entries) {
      var self = this;
      (entries || []).slice().sort(function (a, b) {
        return String(a.created || '').localeCompare(String(b.created || ''));
      }).forEach(function (e) {
        var g = self.toGame(e);
        var old = list.findIndex(function (x) { return x.id === g.id; });
        if (old >= 0) list.splice(old, 1);
        var pos = String((e.placement || {}).position || 'top');
        var idx = 0;
        if (pos === 'end') idx = list.length;
        else if (pos.indexOf('after:') === 0 || pos.indexOf('before:') === 0) {
          var isAfter = pos.indexOf('after:') === 0;
          var ref = pos.slice(isAfter ? 6 : 7);
          var j = list.findIndex(function (x) { return x.id === ref; });
          idx = j < 0 ? list.length : (isAfter ? j + 1 : j);
        }
        list.splice(idx, 0, g);
      });
      return list;
    },

    describe: function (p, games) {
      p = p || {};
      var parts = [];
      var cat = categories().find(function (c) { return c.id === p.category; });
      if (cat) parts.push(plain(cat.name));
      if (bool(p.hero, bool(p.featured, false))) parts.push('Tuyển chọn');
      if (bool(p.big, false)) parts.push('Game lớn');
      if (bool(p.fresh, true)) parts.push('Mới thêm');
      var pos = String(p.position || 'top');
      if (pos === 'top') parts.push('đầu danh sách');
      else if (pos === 'end') parts.push('cuối danh sách');
      else {
        var ref = pos.replace(/^(after|before):/, '');
        var g = (games || (typeof GAMES !== 'undefined' ? GAMES : [])).find(function (x) { return x.id === ref; });
        parts.push((pos.indexOf('before:') === 0 ? 'trước ' : 'sau ') + (g ? plain(g.name) : ref));
      }
      if (bool(p.secret, false)) parts.push('bí mật');
      return parts.join(' · ');
    },

    /** Thẻ xem trước giống thẻ "Tất cả game" của hub. g = kết quả toGame(). */
    previewCard: function (g) {
      var cat = categories().find(function (c) { return c.id === g.category; });
      var name = plain(g.name) || 'Tên game';
      return '<div style="display:flex;flex-direction:column;gap:10px;max-width:240px">' +
        '<div class="cover c-' + esc(g.category) + ' m-' + esc(g.category) + '" style="aspect-ratio:16/10;border-radius:8px;padding:14px;display:flex;align-items:flex-end">' +
        '<span class="cover-initial" style="font-size:64px">' + esc(name.charAt(0)) + '</span></div>' +
        '<span style="display:flex;flex-direction:column"><span style="font-weight:600">' + esc(name) + '</span>' +
        '<span style="font-size:13px;opacity:.7">' + esc(cat ? plain(cat.name) : '') +
        (g.tags.length ? ' · ' + g.tags.slice(0, 2).join(', ') : '') + '</span></span></div>';
    }
  };
})();
