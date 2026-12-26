/**
 * RAP SO - logic trò Ráp Số (mảnh hình chữ số 0-9 ráp vào khung vuông)
 * Chạy ở trình duyệt (window.RapSo) và trong Node (module.exports) để kiểm thử.
 *
 * Mảnh: chữ số điểm ảnh 3x5 (số 1 rộng 2). '#' ô gỗ, 'o' ô lõm (lỗ của số, vẫn thuộc mảnh), '.' trống.
 * Toạ độ ô [x, y], x sang phải, y xuống dưới. Xoay r = số lần xoay 90 độ theo chiều kim đồng hồ.
 * Đặt mảnh: { d, r, x, y } = số d, xoay r, góc trên trái khung bao tại ô (x, y).
 * Khung: board(n, blocks) với blocks = chỉ số ô (y * n + x) là khối gỗ cố định.
 */
(function (root, factory) {
  var api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.RapSo = api;
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  var DIGITS = [
    ['###', '#o#', '#o#', '#o#', '###'],
    ['.#', '##', '.#', '.#', '.#'],
    ['###', '..#', '###', '#..', '###'],
    ['###', '..#', '.##', '..#', '###'],
    ['#.#', '#.#', '###', '..#', '..#'],
    ['###', '#..', '###', '..#', '###'],
    ['###', '#..', '###', '#o#', '###'],
    ['###', '..#', '..#', '..#', '..#'],
    ['###', '#o#', '.#.', '#o#', '###'],
    ['###', '#o#', '###', '..#', '###']
  ];

  function byRow(a, b) { return a[1] - b[1] || a[0] - b[0]; }

  function make(cells, recess) {
    var mx = Infinity, my = Infinity, w = 0, h = 0;
    cells.forEach(function (c) { mx = Math.min(mx, c[0]); my = Math.min(my, c[1]); });
    function norm(c) { return [c[0] - mx, c[1] - my]; }
    cells = cells.map(norm).sort(byRow);
    recess = recess.map(norm).sort(byRow);
    cells.forEach(function (c) { w = Math.max(w, c[0] + 1); h = Math.max(h, c[1] + 1); });
    return { cells: cells, recess: recess, w: w, h: h };
  }

  var SHAPES = DIGITS.map(function (rows) {
    var cells = [], recess = [];
    rows.forEach(function (row, y) {
      for (var x = 0; x < row.length; x++) {
        if (row[x] === '.') continue;
        cells.push([x, y]);
        if (row[x] === 'o') recess.push([x, y]);
      }
    });
    return make(cells, recess);
  });

  function shape(d) { return SHAPES[d]; }

  function rotate(s, r) {
    r = ((r % 4) + 4) % 4;
    for (var i = 0; i < r; i++) {
      var h = s.h;
      var f = function (c) { return [h - 1 - c[1], c[0]]; };
      s = make(s.cells.map(f), s.recess.map(f));
    }
    return s;
  }

  function key(s) {
    function str(list) { return list.map(function (c) { return c[0] + ',' + c[1]; }).join(' '); }
    return str(s.cells) + '|' + str(s.recess);
  }

  var cache = {};
  function oriented(d, r) {
    r = ((r % 4) + 4) % 4;
    var k = d + ':' + r;
    return cache[k] || (cache[k] = rotate(SHAPES[d], r));
  }

  // Các hướng xoay cho hình khác nhau (số 0 và 8 xoay 180 độ vẫn như cũ).
  function orientations(d, upright) {
    if (upright) return [0];
    var seen = {}, out = [];
    for (var r = 0; r < 4; r++) {
      var k = key(oriented(d, r));
      if (!seen[k]) { seen[k] = 1; out.push(r); }
    }
    return out;
  }

  function board(n, blocks) {
    var blocked = new Uint8Array(n * n);
    (blocks || []).forEach(function (i) { blocked[i] = 1; });
    return { n: n, blocks: (blocks || []).slice(), blocked: blocked };
  }

  function emptyOcc(b) {
    var occ = new Int16Array(b.n * b.n);
    occ.fill(-1);
    return occ;
  }

  function canPlace(b, occ, s, x, y) {
    var n = b.n;
    for (var i = 0; i < s.cells.length; i++) {
      var cx = x + s.cells[i][0], cy = y + s.cells[i][1];
      if (cx < 0 || cy < 0 || cx >= n || cy >= n) return false;
      var k = cy * n + cx;
      if (b.blocked[k] || occ[k] !== -1) return false;
    }
    return true;
  }

  function put(occ, b, s, x, y, id) {
    s.cells.forEach(function (c) { occ[(y + c[1]) * b.n + x + c[0]] = id; });
  }

  // Ô tuyệt đối của một lần đặt mảnh.
  function cellsOf(p) {
    return oriented(p.d, p.r).cells.map(function (c) { return [p.x + c[0], p.y + c[1]]; });
  }

  function isSolved(b, pieces) {
    var occ = emptyOcc(b);
    for (var i = 0; i < pieces.length; i++) {
      var p = pieces[i], s = oriented(p.d, p.r);
      if (!canPlace(b, occ, s, p.x, p.y)) return false;
      put(occ, b, s, p.x, p.y, i);
    }
    for (var k = 0; k < occ.length; k++) if (!b.blocked[k] && occ[k] === -1) return false;
    return true;
  }

  function rng(seed) {
    var a = seed >>> 0;
    return function () {
      a = (a + 0x6D2B79F5) >>> 0;
      var t = a;
      t = Math.imul(t ^ (t >>> 15), t | 1);
      t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
      return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
    };
  }

  function shuffle(list, rand) {
    for (var i = list.length - 1; i > 0; i--) {
      var j = Math.floor(rand() * (i + 1)), t = list[i];
      list[i] = list[j]; list[j] = t;
    }
    return list;
  }

  /* Tìm cách lấp kín khung bằng các mảnh `digits`.
     spare = số ô được phép biến thành khối gỗ (khi sinh màn); khi giải màn thì 0.
     Trả { solution: [{d,r,x,y}] theo thứ tự digits, extra: [ô thành khối gỗ] } hoặc null. */
  function search(b, digits, opts) {
    opts = opts || {};
    var n = b.n, N = n * n, rand = opts.rng || null;
    var occ = emptyOcc(b), blocked = new Uint8Array(b.blocked);
    var used = digits.map(function () { return false; });
    var sol = digits.map(function () { return null; });
    var extra = [], spare = opts.spare || 0, nodes = 0, limit = opts.maxNodes || 2e6;
    var orients = digits.map(function (d) {
      return orientations(d, opts.upright).map(function (r) { return { r: r, s: oriented(d, r) }; });
    });

    var fixed = opts.fixed || [];
    for (var f = 0; f < fixed.length; f++) {
      var p = fixed[f], idx = -1;
      for (var j = 0; j < digits.length; j++) if (!used[j] && digits[j] === p.d) { idx = j; break; }
      if (idx < 0) return null;
      var fs = oriented(p.d, p.r);
      if (!canPlace(b, occ, fs, p.x, p.y)) return null;
      put(occ, b, fs, p.x, p.y, idx);
      used[idx] = true;
      sol[idx] = { d: p.d, r: ((p.r % 4) + 4) % 4, x: p.x, y: p.y };
    }

    function free(k) { return !blocked[k] && occ[k] === -1; }

    // Cắt nhánh: vùng trống nhỏ hơn mảnh nhỏ nhất còn lại thì phải lấp bằng khối gỗ.
    var seen = new Int32Array(N), stamp = 0, stack = new Int32Array(N);
    function hopeless(left) {
      var minA = Infinity;
      for (var i = 0; i < digits.length; i++) if (!used[i]) minA = Math.min(minA, SHAPES[digits[i]].cells.length);
      if (minA === Infinity) return false;
      stamp++;
      var waste = 0;
      for (var k = 0; k < N; k++) {
        if (!free(k) || seen[k] === stamp) continue;
        var size = 0, top = 0;
        stack[top++] = k; seen[k] = stamp;
        while (top) {
          var c = stack[--top]; size++;
          var cx = c % n, cy = (c - cx) / n;
          if (cx > 0 && free(c - 1) && seen[c - 1] !== stamp) { seen[c - 1] = stamp; stack[top++] = c - 1; }
          if (cx < n - 1 && free(c + 1) && seen[c + 1] !== stamp) { seen[c + 1] = stamp; stack[top++] = c + 1; }
          if (cy > 0 && free(c - n) && seen[c - n] !== stamp) { seen[c - n] = stamp; stack[top++] = c - n; }
          if (cy < n - 1 && free(c + n) && seen[c + n] !== stamp) { seen[c + n] = stamp; stack[top++] = c + n; }
        }
        if (size < minA) waste += size;
        if (waste > left) return true;
      }
      return false;
    }

    function freeCount() {
      var c = 0;
      for (var k = 0; k < N; k++) if (free(k)) c++;
      return c;
    }

    var aborted = false;
    function go(from) {
      if (++nodes > limit) { aborted = true; return false; }
      var k = from;
      while (k < N && !free(k)) k++;
      if (k >= N) return used.every(Boolean);
      if (hopeless(spare)) return false;
      var cx = k % n, cy = (k - cx) / n;

      var options = [];
      for (var i = 0; i < digits.length; i++) {
        if (used[i]) continue;
        var dup = false;
        for (var j = 0; j < i; j++) if (!used[j] && digits[j] === digits[i]) { dup = true; break; }
        if (!dup) orients[i].forEach(function (o) { options.push({ i: i, o: o }); });
      }
      if (rand) shuffle(options, rand);
      if (spare > 0) {
        var blockOpt = { block: true };
        if (rand && rand() < 1.5 * spare / freeCount()) options.unshift(blockOpt);
        else options.push(blockOpt);
      }

      for (var t = 0; t < options.length; t++) {
        var op = options[t];
        if (op.block) {
          blocked[k] = 1; spare--; extra.push(k);
          if (go(k + 1)) return true;
          blocked[k] = 0; spare++; extra.pop();
          if (aborted) return false;
          continue;
        }
        var s = op.o.s, a = s.cells[0], x = cx - a[0], y = cy - a[1];
        if (!canPlace(b, occ, s, x, y)) continue;
        put(occ, b, s, x, y, op.i);
        used[op.i] = true;
        sol[op.i] = { d: digits[op.i], r: op.o.r, x: x, y: y };
        if (go(k + 1)) return true;
        put(occ, b, s, x, y, -1);
        used[op.i] = false;
        sol[op.i] = null;
        if (aborted) return false;
      }
      return false;
    }

    if (!go(0)) return null;
    return { solution: sol, extra: extra };
  }

  function solve(b, digits, opts) {
    opts = opts || {};
    var res = search(b, digits, { upright: opts.upright, fixed: opts.fixed, rng: opts.rng, maxNodes: opts.maxNodes });
    return res ? res.solution : null;
  }

  // Sinh khung n x n cho các số `digits`: ô thừa thành khối gỗ. Trả { blocks, solution } hoặc null.
  function generate(n, digits, opts) {
    opts = opts || {};
    var area = digits.reduce(function (s, d) { return s + SHAPES[d].cells.length; }, 0);
    if (area > n * n) return null;
    var res = search(board(n, []), digits, {
      spare: n * n - area, upright: opts.upright, rng: opts.rng || rng(1), maxNodes: opts.maxNodes
    });
    if (!res) return null;
    return { blocks: res.extra.slice().sort(function (a, b) { return a - b; }), solution: res.solution };
  }

  return {
    DIGITS: DIGITS, shape: shape, rotate: rotate, key: key, oriented: oriented, orientations: orientations,
    board: board, emptyOcc: emptyOcc, canPlace: canPlace, put: put, cellsOf: cellsOf, isSolved: isSolved,
    solve: solve, generate: generate, rng: rng, area: function (d) { return SHAPES[d].cells.length; }
  };
});
