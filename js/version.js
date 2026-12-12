/**
 * Dấu phiên bản — đọc /version.json (do publish.sh / deploy-server.sh sinh ra lúc deploy)
 * và ghi vào mọi phần tử #buildStamp, [data-build-stamp], [data-version] trên trang.
 * So mã commit hiển thị với commit trên GitHub để biết bản đang chạy có khớp code không.
 * version.json nằm ở gốc site; đường dẫn tính từ chính file script này (js/ -> ../),
 * nên chạy đúng ở mọi mục (/, /games/, /hoa-hoc/, /zoom-bit/).
 */
(function() {
  var script = document.currentScript;
  var url = new URL('../version.json', script ? script.src : location.href).href;
  var cached = null;
  var hasFetched = false;

  function stampText(v) {
    var t = 'v' + v.version + ' · ' + v.commit;
    if (v.dirty) t += '*';
    return t + ' · ' + v.build;
  }

  function render() {
    var stamps = document.querySelectorAll('#buildStamp, [data-build-stamp]');
    var badges = document.querySelectorAll('[data-version]');
    if (!cached) {
      if (hasFetched) {
        stamps.forEach(function(el) { el.textContent = 'bản chạy thử (chưa deploy)'; });
        badges.forEach(function(el) { el.textContent = 'dev'; });
      }
      return;
    }
    var title = 'Phiên bản ' + cached.version + ', commit ' + cached.commit +
      (cached.dirty ? ' (có sửa chưa commit)' : '') + ', nhánh ' + cached.branch +
      ', build ' + cached.build;
    stamps.forEach(function(el) { el.textContent = stampText(cached); el.title = title; });
    badges.forEach(function(el) { el.textContent = 'v' + cached.version; el.title = title; });
  }

  function fetchVersion() {
    fetch(url + '?t=' + Date.now())
      .then(function(r) { if (!r.ok) throw new Error(r.status); return r.json(); })
      .then(function(data) { cached = data; hasFetched = true; render(); })
      .catch(function() { hasFetched = true; render(); });
  }

  // Trang dựng bằng JS (React, app.js) có thể tạo phần tử sau khi tải xong,
  // nên vẽ lại vài lần trong 3 giây đầu và mỗi khi app gọi refresh().
  var tries = 0;
  function poll() {
    render();
    if (++tries < 15) setTimeout(poll, 200);
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', function() { fetchVersion(); poll(); });
  else { fetchVersion(); poll(); }

  window.GameHubVersion = { refresh: render, url: url };
})();
