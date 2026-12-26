/**
 * Nạp các game thêm qua tool Tạo Link (/up/) vào Game Hub rồi vẽ lại.
 * Chỉ có dữ liệu trên ByetHost (PHP). Trên GitHub Pages /up/api.php không tồn tại -> bỏ qua im lặng.
 * Nạp sau games-data.js, hub-slots.js và hub.js (cần GameHub.refresh() hoặc render()).
 */
(function () {
  if (!window.HubSlots || typeof GAMES === 'undefined' || !window.fetch) return;
  var script = document.currentScript;
  var url = new URL('../up/api.php?action=hub', script ? script.src : location.href).href;
  fetch(url, { cache: 'no-store', credentials: 'same-origin' })
    .then(function (r) { return r.ok ? r.json() : null; })
    .then(function (d) {
      if (!d || !d.ok || !d.games || !d.games.length) return done();
      HubSlots.apply(GAMES, d.games);
      if (window.GameHub && GameHub.refresh) GameHub.refresh();
      else if (typeof render === 'function') render();
    })
    .catch(done);
  // Báo hub là đã nạp xong (kể cả khi không có game nào), để trang chơi game của game upload thôi chờ
  function done() { if (window.GameHub && GameHub.uploadsDone) GameHub.uploadsDone(); }
})();
