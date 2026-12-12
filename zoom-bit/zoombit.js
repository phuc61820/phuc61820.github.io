/**
 * ZOOM:BIT — bài học, tiến độ (localStorage), sân tập ảo.
 * Tên hàm trong code mẫu lấy đúng từ extension pxt-zoombit / pxt-rekabit của Cytron.
 */
(function() {
  var STORE = 'zoombit_progress';

  function load() {
    try { return JSON.parse(localStorage.getItem(STORE)) || {}; } catch (e) { return {}; }
  }
  function save(data) { localStorage.setItem(STORE, JSON.stringify(data)); }
  var progress = load();
  progress.lessons = progress.lessons || {};
  progress.levels = progress.levels || {};

  // ---------- Bài học ----------
  var LESSONS = [
    {
      title: 'Xin chào thế giới',
      sub: 'Hiện chữ và hình trên màn LED',
      tag: 'Màn LED',
      goal: 'Làm quen MakeCode và nạp chương trình đầu tiên vào micro:bit.',
      steps: [
        'Dán code vào tab JavaScript, bấm <em>Download</em> và kéo file .hex vào ổ MICROBIT (hoặc nạp thẳng qua WebUSB).',
        'Khi bật xe, micro:bit hiện chữ rồi hiện trái tim.',
        'Nhấn nút A để xe "chớp mắt".'
      ],
      code:
'basic.showString("Hello!")\n' +
'basic.showIcon(IconNames.Heart)\n\n' +
'input.onButtonPressed(Button.A, function () {\n' +
'    basic.showIcon(IconNames.Happy)\n' +
'    basic.pause(500)\n' +
'    basic.showIcon(IconNames.Asleep)\n' +
'    basic.pause(200)\n' +
'    basic.showIcon(IconNames.Happy)\n' +
'})',
      challenge: 'Cho xe hiện tên của bạn, rồi nhấn nút B thì hiện một mũi tên.'
    },
    {
      title: 'Hát một bài',
      sub: 'Phát giai điệu bằng loa micro:bit',
      tag: 'Âm thanh',
      goal: 'Dùng khối nhạc để xe hát. micro:bit V2 có loa sẵn; V1 thì cần loa ngoài.',
      steps: [
        'Nốt nhạc viết bằng chữ: C D E F G A B, số 5 là quãng cao hơn.',
        'Số 120 là tốc độ (nhịp mỗi phút).',
        'Nhấn A hát gam Đô, nhấn B kêu "bíp" hai lần như còi xe.'
      ],
      code:
'input.onButtonPressed(Button.A, function () {\n' +
'    music.play(music.stringPlayable("C D E F G A B C5 ", 120), music.PlaybackMode.UntilDone)\n' +
'})\n\n' +
'input.onButtonPressed(Button.B, function () {\n' +
'    // còi xe: 2 tiếng bíp\n' +
'    music.play(music.tonePlayable(988, music.beat(BeatFraction.Quarter)), music.PlaybackMode.UntilDone)\n' +
'    basic.pause(100)\n' +
'    music.play(music.tonePlayable(988, music.beat(BeatFraction.Quarter)), music.PlaybackMode.UntilDone)\n' +
'})',
      challenge: 'Viết lại giai điệu một bài hát bạn thích (ví dụ "Happy Birthday") bằng các nốt C D E...'
    },
    {
      title: 'Bật đèn pha',
      sub: 'Hai đèn LED trước mũi xe',
      tag: 'Đèn',
      goal: 'Điều khiển đèn pha trái, phải hoặc cả hai.',
      steps: [
        'Nhấn A: bật cả hai đèn. Nhấn B: tắt.',
        'Lắc micro:bit: đèn nhấp nháy 5 lần như đèn báo nguy hiểm.'
      ],
      code:
'input.onButtonPressed(Button.A, function () {\n' +
'    zoombit.setHeadlight(HeadlightChannel.All, zoombit.digitalStatePicker(DigitalIoState.On))\n' +
'})\n\n' +
'input.onButtonPressed(Button.B, function () {\n' +
'    zoombit.setHeadlight(HeadlightChannel.All, zoombit.digitalStatePicker(DigitalIoState.Off))\n' +
'})\n\n' +
'input.onGesture(Gesture.Shake, function () {\n' +
'    for (let i = 0; i < 10; i++) {\n' +
'        zoombit.toggleHeadlight(HeadlightChannel.All)\n' +
'        basic.pause(200)\n' +
'    }\n' +
'})',
      challenge: 'Làm đèn trái và đèn phải nháy so le (trái sáng thì phải tắt) giống xe cảnh sát.'
    },
    {
      title: 'Cho xe chạy',
      sub: 'Tiến, lùi, rẽ và phanh',
      tag: 'Động cơ',
      goal: 'Hiểu tốc độ (0 đến 255) và thời gian chạy.',
      steps: [
        '<code>zoombit.move</code> chạy thẳng, <code>zoombit.turn</code> quay tại chỗ, <code>zoombit.brake</code> dừng lại.',
        'Xe chạy cho tới khi gặp lệnh khác, nên phải có <code>basic.pause</code> để quyết định chạy bao lâu.',
        'Đặt xe xuống sàn trước khi nhấn A!'
      ],
      code:
'input.onButtonPressed(Button.A, function () {\n' +
'    zoombit.move(MotorDirection.Forward, 128)\n' +
'    basic.pause(1000)\n' +
'    zoombit.turn(TurnDirection.Right, 128)\n' +
'    basic.pause(400)\n' +
'    zoombit.move(MotorDirection.Backward, 128)\n' +
'    basic.pause(1000)\n' +
'    zoombit.brake()\n' +
'})',
      challenge: 'Cho xe chạy thành một hình vuông và quay về đúng chỗ xuất phát. Gợi ý: dùng vòng lặp lặp 4 lần.'
    },
    {
      title: 'Xi-nhan rẽ',
      sub: 'Đèn RGB báo hướng rẽ',
      tag: 'Đèn RGB',
      goal: 'Dùng 2 đèn RGB trên bo REKA:BIT làm đèn xi-nhan màu cam.',
      steps: [
        'Đèn RGB số 0 và số 1. Thử xem đèn nào nằm bên trái xe rồi đổi số cho đúng.',
        '<code>rekabit.rgb(255, 120, 0)</code> là màu cam (đỏ 255, xanh lá 120, xanh dương 0).',
        'Nhấn A: nháy đèn trái rồi rẽ trái. Nhấn B: bên phải.'
      ],
      code:
'rekabit.setRgbBrightness(60)\n\n' +
'function nhay(den: number) {\n' +
'    for (let i = 0; i < 3; i++) {\n' +
'        rekabit.setRgbPixelColor(den, rekabit.rgb(255, 120, 0))\n' +
'        basic.pause(250)\n' +
'        rekabit.clearAllRgbPixels()\n' +
'        basic.pause(250)\n' +
'    }\n' +
'}\n\n' +
'input.onButtonPressed(Button.A, function () {\n' +
'    nhay(0)\n' +
'    zoombit.turn(TurnDirection.Left, 120)\n' +
'    basic.pause(400)\n' +
'    zoombit.brake()\n' +
'})\n\n' +
'input.onButtonPressed(Button.B, function () {\n' +
'    nhay(1)\n' +
'    zoombit.turn(TurnDirection.Right, 120)\n' +
'    basic.pause(400)\n' +
'    zoombit.brake()\n' +
'})',
      challenge: 'Khi xe lùi, cho cả hai đèn RGB sáng màu trắng như đèn lùi ô tô.'
    },
    {
      title: 'Nhìn trái, nhìn phải',
      sub: 'Servo quay đầu cảm biến',
      tag: 'Servo',
      goal: 'Điều khiển servo ở cổng S1 quay từ 0 đến 180 độ.',
      steps: [
        '90 độ là nhìn thẳng. 0 và 180 là hai bên.',
        'Dùng tấm Zoom Track có thước đo góc để kiểm tra góc quay.'
      ],
      code:
'input.onButtonPressed(Button.A, function () {\n' +
'    rekabit.setServoPosition(ServoChannel.S1, 0)\n' +
'    basic.pause(600)\n' +
'    rekabit.setServoPosition(ServoChannel.S1, 180)\n' +
'    basic.pause(600)\n' +
'    rekabit.setServoPosition(ServoChannel.S1, 90)\n' +
'})',
      challenge: 'Cho servo quay chậm từ 0 tới 180 độ, mỗi lần tăng 10 độ.'
    },
    {
      title: 'Né vật cản',
      sub: 'Cảm biến siêu âm đo khoảng cách',
      tag: 'Cảm biến',
      goal: 'Xe tự chạy và tránh tường bằng cảm biến siêu âm.',
      steps: [
        '<code>zoombit.readUltrasonic()</code> trả về khoảng cách tính bằng cm (1 đến 255; 255 nghĩa là không thấy gì).',
        'Gần hơn 15 cm: dừng, lùi một chút, rồi rẽ phải.',
        'Thử nghiệm trong hộp giấy hoặc giữa các cuốn sách.'
      ],
      code:
'basic.forever(function () {\n' +
'    let khoangCach = zoombit.readUltrasonic()\n' +
'    if (khoangCach < 15) {\n' +
'        zoombit.brake()\n' +
'        zoombit.move(MotorDirection.Backward, 120)\n' +
'        basic.pause(300)\n' +
'        zoombit.turn(TurnDirection.Right, 120)\n' +
'        basic.pause(400)\n' +
'    } else {\n' +
'        zoombit.move(MotorDirection.Forward, 120)\n' +
'    }\n' +
'})',
      challenge: 'Trước khi rẽ, quay servo nhìn hai bên rồi chọn hướng nào xa vật cản hơn.'
    },
    {
      title: 'Bám đường',
      sub: 'Cảm biến Maker Line dò vạch',
      tag: 'Dò line',
      goal: 'Xe chạy theo vạch đen trên tấm Zoom Track.',
      steps: [
        'Maker Line có 5 mắt: xa trái, trái, giữa, phải, xa phải.',
        'Vạch ở giữa: chạy thẳng. Vạch lệch trái: bánh phải chạy, bánh trái dừng để xe ngoặt trái. Lệch phải thì ngược lại.',
        'Mất vạch: dừng lại.'
      ],
      code:
'basic.forever(function () {\n' +
'    if (zoombit.isLineDetectedOn(LinePosition.Center)) {\n' +
'        zoombit.move(MotorDirection.Forward, 100)\n' +
'    } else if (zoombit.isLineDetectedOn(LinePosition.Left1) || zoombit.isLineDetectedOn(LinePosition.Left2)) {\n' +
'        zoombit.setMotorsSpeed(0, 100)\n' +
'    } else if (zoombit.isLineDetectedOn(LinePosition.Right1) || zoombit.isLineDetectedOn(LinePosition.Right2)) {\n' +
'        zoombit.setMotorsSpeed(100, 0)\n' +
'    } else {\n' +
'        zoombit.brake()\n' +
'    }\n' +
'})',
      challenge: 'Đếm số vòng: khi cả 5 mắt cùng thấy vạch (LinePosition.All) thì cộng 1 và hiện số vòng lên màn LED.'
    },
    {
      title: 'Đổi chế độ',
      sub: 'Một chương trình, nhiều kiểu chạy',
      tag: 'Tổng hợp',
      goal: 'Chạm logo trên micro:bit V2 để đổi giữa: đứng yên, né vật cản, bám đường.',
      steps: [
        'Biến <code>cheDo</code> nhớ chế độ hiện tại (0, 1, 2).',
        'Mỗi lần chạm logo, tăng chế độ và hiện số lên màn hình.',
        'Vòng lặp chính làm việc tương ứng với chế độ.'
      ],
      code:
'let cheDo = 0\n' +
'basic.showNumber(cheDo)\n\n' +
'input.onLogoEvent(TouchButtonEvent.Pressed, function () {\n' +
'    cheDo = (cheDo + 1) % 3\n' +
'    zoombit.brake()\n' +
'    basic.showNumber(cheDo)\n' +
'})\n\n' +
'basic.forever(function () {\n' +
'    if (cheDo == 1) {\n' +
'        // né vật cản\n' +
'        if (zoombit.readUltrasonic() < 15) {\n' +
'            zoombit.turn(TurnDirection.Right, 120)\n' +
'            basic.pause(400)\n' +
'        } else {\n' +
'            zoombit.move(MotorDirection.Forward, 120)\n' +
'        }\n' +
'    } else if (cheDo == 2) {\n' +
'        // bám đường\n' +
'        if (zoombit.isLineDetectedOn(LinePosition.Center)) {\n' +
'            zoombit.move(MotorDirection.Forward, 100)\n' +
'        } else if (zoombit.isLineDetectedOn(LinePosition.Left1)) {\n' +
'            zoombit.setMotorsSpeed(0, 100)\n' +
'        } else if (zoombit.isLineDetectedOn(LinePosition.Right1)) {\n' +
'            zoombit.setMotorsSpeed(100, 0)\n' +
'        }\n' +
'    }\n' +
'})',
      challenge: 'Thêm chế độ 3: xe nhảy múa (quay trái, quay phải, nháy đèn, hát).'
    },
    {
      title: 'Điều khiển từ xa',
      sub: 'Dùng micro:bit thứ hai làm tay cầm',
      tag: 'Radio',
      goal: 'Nghiêng micro:bit tay cầm để lái xe qua sóng radio.',
      steps: [
        'Cần 2 micro:bit: một cắm trên xe, một làm tay cầm. Cả hai cùng <code>radio.setGroup(1)</code>.',
        'Tay cầm gửi số: 0 dừng, 1 tiến, 2 trái, 3 phải, 4 lùi, 5 đèn, 6 còi.',
        'Nạp code <b>Tay cầm</b> vào micro:bit thứ hai và code <b>Xe</b> vào micro:bit trên xe.',
        'Nếu nghiêng về trước mà xe lại lùi thì đổi chỗ số 1 và 4 trong code tay cầm.'
      ],
      code:
'// ===== Tay cầm =====\n' +
'radio.setGroup(1)\n' +
'basic.forever(function () {\n' +
'    let x = input.acceleration(Dimension.X)\n' +
'    let y = input.acceleration(Dimension.Y)\n' +
'    if (y < -300) {\n' +
'        radio.sendNumber(1)\n' +
'        basic.showArrow(ArrowNames.North)\n' +
'    } else if (y > 300) {\n' +
'        radio.sendNumber(4)\n' +
'        basic.showArrow(ArrowNames.South)\n' +
'    } else if (x < -300) {\n' +
'        radio.sendNumber(2)\n' +
'        basic.showArrow(ArrowNames.West)\n' +
'    } else if (x > 300) {\n' +
'        radio.sendNumber(3)\n' +
'        basic.showArrow(ArrowNames.East)\n' +
'    } else {\n' +
'        radio.sendNumber(0)\n' +
'        basic.clearScreen()\n' +
'    }\n' +
'    basic.pause(100)\n' +
'})\n' +
'input.onButtonPressed(Button.A, function () {\n' +
'    radio.sendNumber(5)\n' +
'})\n' +
'input.onButtonPressed(Button.B, function () {\n' +
'    radio.sendNumber(6)\n' +
'})\n\n' +
'// ===== Xe =====\n' +
'radio.setGroup(1)\n' +
'radio.onReceivedNumber(function (lenh) {\n' +
'    if (lenh == 0) {\n' +
'        zoombit.brake()\n' +
'    } else if (lenh == 1) {\n' +
'        zoombit.move(MotorDirection.Forward, 150)\n' +
'    } else if (lenh == 2) {\n' +
'        zoombit.turn(TurnDirection.Left, 120)\n' +
'    } else if (lenh == 3) {\n' +
'        zoombit.turn(TurnDirection.Right, 120)\n' +
'    } else if (lenh == 4) {\n' +
'        zoombit.move(MotorDirection.Backward, 150)\n' +
'    } else if (lenh == 5) {\n' +
'        zoombit.toggleHeadlight(HeadlightChannel.All)\n' +
'    } else if (lenh == 6) {\n' +
'        music.play(music.tonePlayable(988, music.beat(BeatFraction.Half)), music.PlaybackMode.InBackground)\n' +
'    }\n' +
'})',
      challenge: 'Rủ bạn làm 2 xe và thi đua xe, hoặc làm sân bóng đá robot bằng một quả bóng bàn.'
    }
  ];

  // Tô màu code đơn giản: chú thích, chuỗi, từ khóa, số, tên hàm
  function highlight(src) {
    var esc = src.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
    return esc.replace(/(\/\/[^\n]*)|("[^"\n]*")|\b(let|if|else|function|for|while|return|number)\b|\b(\d+)\b|\b([a-z]\w*)(?=\.)/g,
      function(m, c, s, k, n, f) {
        if (c) return '<span class="c">' + c + '</span>';
        if (s) return '<span class="s">' + s + '</span>';
        if (k) return '<span class="k">' + k + '</span>';
        if (n) return '<span class="n">' + n + '</span>';
        if (f) return '<span class="f">' + f + '</span>';
        return m;
      });
  }

  var CHEV = '<svg class="chev" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"><path d="M6 9l6 6 6-6"/></svg>';

  function renderLessons() {
    var box = document.getElementById('lessons');
    box.innerHTML = LESSONS.map(function(l, i) {
      var done = !!progress.lessons[i];
      return '<article class="lesson reveal' + (done ? ' done' : '') + '" id="bai-' + (i + 1) + '">' +
        '<button class="lesson-head" aria-expanded="false">' +
          '<span class="lesson-num">' + (i + 1) + '</span>' +
          '<span class="lesson-title"><b>' + l.title + '</b><span>' + l.sub + '</span></span>' +
          '<span class="lesson-tag">' + l.tag + '</span>' + CHEV +
        '</button>' +
        '<div class="lesson-body">' +
          '<h5>Mục tiêu</h5><p>' + l.goal + '</p>' +
          '<h5>Cách làm</h5><ul>' + l.steps.map(function(s) { return '<li>' + s + '</li>'; }).join('') + '</ul>' +
          '<h5>Code</h5>' +
          '<div class="code"><div class="code-head"><span>MakeCode JavaScript</span><button class="copy" data-copy-lesson="' + i + '">Chép</button></div>' +
          '<pre>' + highlight(l.code) + '</pre></div>' +
          '<div class="challenge"><b>Thử thách:</b> ' + l.challenge + '</div>' +
          '<button class="btn ' + (done ? 'btn-ghost' : 'btn-sky') + ' done-btn" data-done="' + i + '">' + (done ? 'Đánh dấu chưa xong' : 'Mình làm xong bài này') + '</button>' +
        '</div>' +
      '</article>';
    }).join('');

    box.querySelectorAll('.lesson-head').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var art = btn.parentNode;
        var open = art.classList.toggle('open');
        btn.setAttribute('aria-expanded', open);
      });
    });
    box.querySelectorAll('[data-done]').forEach(function(btn) {
      btn.addEventListener('click', function() {
        var i = +btn.getAttribute('data-done');
        progress.lessons[i] = !progress.lessons[i];
        save(progress);
        var art = btn.closest('.lesson');
        art.classList.toggle('done', progress.lessons[i]);
        btn.className = 'btn ' + (progress.lessons[i] ? 'btn-ghost' : 'btn-sky') + ' done-btn';
        btn.textContent = progress.lessons[i] ? 'Đánh dấu chưa xong' : 'Mình làm xong bài này';
        if (progress.lessons[i]) {
          art.classList.remove('open');
          var next = document.getElementById('bai-' + (i + 2));
          if (next) { next.classList.add('open'); next.scrollIntoView({ behavior: 'smooth', block: 'start' }); }
        }
        renderProgress();
      });
    });
    box.querySelectorAll('[data-copy-lesson]').forEach(function(btn) {
      btn.addEventListener('click', function() { copy(LESSONS[+btn.getAttribute('data-copy-lesson')].code, btn); });
    });
  }

  function renderProgress() {
    var n = LESSONS.filter(function(_, i) { return progress.lessons[i]; }).length;
    document.getElementById('progressFill').style.width = (n / LESSONS.length * 100) + '%';
    document.getElementById('progressText').textContent = 'Đã xong ' + n + '/' + LESSONS.length + ' bài';
    var next = LESSONS.findIndex(function(_, i) { return !progress.lessons[i]; });
    var cta = document.getElementById('ctaLesson');
    if (next === -1) { cta.textContent = 'Xem lại các bài'; cta.href = '#bai-hoc'; }
    else { cta.textContent = next === 0 ? 'Bắt đầu bài 1' : 'Học tiếp bài ' + (next + 1); cta.href = '#bai-' + (next + 1); cta.dataset.open = next + 1; }
  }

  function copy(text, btn) {
    var done = function() {
      var old = btn.textContent;
      btn.textContent = 'Đã chép'; btn.classList.add('done');
      setTimeout(function() { btn.textContent = old; btn.classList.remove('done'); }, 1400);
    };
    if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText(text).then(done);
    else {
      var ta = document.createElement('textarea');
      ta.value = text; document.body.appendChild(ta); ta.select();
      try { document.execCommand('copy'); } catch (e) {}
      ta.remove(); done();
    }
  }

  // ---------- Bộ kit ----------
  var PARTS = [
    ['Bo REKA:BIT', '2 cổng động cơ, 4 cổng servo, 6 cổng Grove, 2 đèn RGB'],
    ['2 động cơ + bánh', 'Bánh trái là Motor 1, bánh phải là Motor 2'],
    ['Cảm biến siêu âm', 'Đo khoảng cách tới vật cản, tính bằng cm'],
    ['Cảm biến Maker Line', '5 mắt dò vạch, tự hiệu chỉnh'],
    ['2 đèn pha LED 10 mm', 'Đèn trước mũi xe, bật tắt riêng từng cái'],
    ['Micro servo', 'Quay "đầu" xe từ 0 đến 180 độ'],
    ['Hộp pin 4 x AA', 'Bo REKA:BIT nhận 3,6 V đến 6 V'],
    ['Tấm Zoom Track', 'Đường vạch đen để dò line và thước đo góc']
  ];
  function renderParts() {
    document.getElementById('parts').innerHTML = PARTS.map(function(p) {
      return '<div class="part reveal"><b>' + p[0] + '</b><span>' + p[1] + '</span></div>';
    }).join('');
  }

  // ---------- Sân tập ảo ----------
  // Lưới 8 x 5 ô. Hướng: 0 lên, 1 phải, 2 xuống, 3 trái.
  var COLS = 8, ROWS = 5, CELL = 70;
  var DX = [0, 1, 0, -1], DY = [-1, 0, 1, 0];
  var LEVELS = [
    { start: [0, 2, 1], goal: [4, 2], walls: [], hint: 'Chạy thẳng tới lá cờ.' },
    { start: [0, 4, 1], goal: [3, 1], walls: [[1, 3], [2, 3], [3, 3]], hint: 'Rẽ đúng lúc để tránh bức tường.' },
    { start: [0, 4, 1], goal: [6, 4], walls: [[3, 2], [3, 3], [3, 4], [4, 2]], hint: 'Vòng qua bức tường.' },
    { start: [0, 0, 2], goal: [7, 0], walls: [[1, 0], [1, 1], [1, 2], [3, 2], [3, 3], [3, 4], [5, 0], [5, 1], [5, 2], [6, 2]], hint: 'Mê cung! Tìm đường uốn lượn.' },
    { start: [0, 2, 1], goal: [7, 2], walls: [[3, 1], [4, 1], [5, 1], [3, 3], [4, 3], [5, 3]], tunnel: [[3, 2], [4, 2], [5, 2]], hint: 'Đường hầm tối: bật đèn trước khi vào hầm.' }
  ];
  var LABEL = { F: 'Tiến', L: 'Trái', R: 'Phải', H: 'Đèn' };
  var level = 0, program = [], car, running = false, canvas, ctx;

  function hasCell(list, x, y) {
    return (list || []).some(function(c) { return c[0] === x && c[1] === y; });
  }

  function resetCar() {
    var s = LEVELS[level].start;
    car = { x: s[0], y: s[1], dir: s[2], ax: s[0], ay: s[1], angle: s[2] * 90, light: false, crashed: false };
  }

  function setLevel(i) {
    level = i; program = []; running = false;
    resetCar();
    document.getElementById('simLevel').textContent = 'Màn ' + (i + 1);
    setMsg(LEVELS[i].hint, '');
    renderLevels(); renderProgram(); draw();
  }

  function renderLevels() {
    var box = document.getElementById('simLevels');
    box.innerHTML = LEVELS.map(function(_, i) {
      return '<button class="' + (i === level ? 'on' : '') + (progress.levels[i] ? ' won' : '') + '" data-level="' + i + '" title="Màn ' + (i + 1) + '">' + (i + 1) + '</button>';
    }).join('');
    box.querySelectorAll('button').forEach(function(b) {
      b.addEventListener('click', function() { if (!running) setLevel(+b.getAttribute('data-level')); });
    });
  }

  function renderProgram(active) {
    document.getElementById('simProgram').innerHTML = program.map(function(c, i) {
      return '<li class="' + (i === active ? 'now' : '') + '">' + LABEL[c] + '</li>';
    }).join('');
    document.getElementById('simCode').innerHTML = highlight(toCode());
  }

  // Ghép lệnh liên tiếp giống nhau (tiến 3 ô = chạy lâu gấp 3)
  function toCode() {
    var out = ['// Màn ' + (level + 1) + ': nhấn A để chạy', 'input.onButtonPressed(Button.A, function () {'];
    var i = 0;
    while (i < program.length) {
      var c = program[i], n = 1;
      while (c === 'F' && program[i + n] === 'F') n++;
      if (c === 'F') out.push('    zoombit.move(MotorDirection.Forward, 128)', '    basic.pause(' + (600 * n) + ')', '    zoombit.brake()');
      if (c === 'L') out.push('    zoombit.turn(TurnDirection.Left, 128)', '    basic.pause(350)', '    zoombit.brake()');
      if (c === 'R') out.push('    zoombit.turn(TurnDirection.Right, 128)', '    basic.pause(350)', '    zoombit.brake()');
      if (c === 'H') out.push('    zoombit.toggleHeadlight(HeadlightChannel.All)');
      i += n;
    }
    if (!program.length) out.push('    // xếp lệnh ở bên trên');
    out.push('})');
    return out.join('\n');
  }

  function setMsg(text, cls) {
    var el = document.getElementById('simMsg');
    el.textContent = text; el.className = 'sim-msg' + (cls ? ' ' + cls : '');
  }

  function tween(from, to, ms, apply) {
    return new Promise(function(resolve) {
      var t0 = performance.now();
      function step(t) {
        var k = Math.min(1, (t - t0) / ms);
        var e = k < .5 ? 2 * k * k : 1 - Math.pow(-2 * k + 2, 2) / 2;
        apply(from + (to - from) * e); draw();
        if (k < 1) requestAnimationFrame(step); else resolve();
      }
      requestAnimationFrame(step);
    });
  }

  function wait(ms) { return new Promise(function(r) { setTimeout(r, ms); }); }

  async function run() {
    if (running || !program.length) return;
    running = true; resetCar(); draw();
    var L = LEVELS[level];
    for (var i = 0; i < program.length; i++) {
      renderProgram(i);
      var c = program[i];
      if (c === 'F') {
        var nx = car.x + DX[car.dir], ny = car.y + DY[car.dir];
        if (nx < 0 || ny < 0 || nx >= COLS || ny >= ROWS || hasCell(L.walls, nx, ny)) {
          await tween(0, 0.3, 160, function(v) { car.ax = car.x + DX[car.dir] * v; car.ay = car.y + DY[car.dir] * v; });
          await tween(0.3, 0, 160, function(v) { car.ax = car.x + DX[car.dir] * v; car.ay = car.y + DY[car.dir] * v; });
          return fail('Ối, xe đụng tường ở lệnh số ' + (i + 1) + '!');
        }
        if (hasCell(L.tunnel, nx, ny) && !car.light) {
          return fail('Tối quá, xe không dám vào hầm. Bật đèn trước đã!');
        }
        var ox = car.x, oy = car.y;
        await tween(0, 1, 380, function(v) { car.ax = ox + (nx - ox) * v; car.ay = oy + (ny - oy) * v; });
        car.x = nx; car.y = ny;
      } else if (c === 'L' || c === 'R') {
        var a0 = car.angle, a1 = a0 + (c === 'L' ? -90 : 90);
        await tween(a0, a1, 300, function(v) { car.angle = v; });
        car.dir = (car.dir + (c === 'L' ? 3 : 1)) % 4;
      } else if (c === 'H') {
        car.light = !car.light; draw(); await wait(200);
      }
    }
    renderProgram();
    running = false;
    if (car.x === L.goal[0] && car.y === L.goal[1]) {
      progress.levels[level] = true; save(progress); renderLevels();
      setMsg(level < LEVELS.length - 1 ? 'Tới đích rồi! Bấm màn ' + (level + 2) + ' để chơi tiếp.' : 'Tuyệt vời, bạn đã qua hết các màn!', 'win');
    } else {
      setMsg('Xe chưa tới lá cờ. Thêm lệnh rồi chạy lại nhé.', 'fail');
    }
  }

  function fail(text) {
    running = false; renderProgram(); setMsg(text, 'fail');
  }

  function draw() {
    if (!ctx) return;
    var L = LEVELS[level];
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    for (var y = 0; y < ROWS; y++) {
      for (var x = 0; x < COLS; x++) {
        ctx.fillStyle = (x + y) % 2 ? '#0d2a49' : '#0b2440';
        ctx.fillRect(x * CELL, y * CELL, CELL, CELL);
      }
    }
    (L.tunnel || []).forEach(function(c) {
      ctx.fillStyle = car.light ? '#2a2f45' : '#05070d';
      ctx.fillRect(c[0] * CELL, c[1] * CELL, CELL, CELL);
    });
    L.walls.forEach(function(c) {
      var px = c[0] * CELL, py = c[1] * CELL;
      ctx.fillStyle = '#b45309'; rr(px + 4, py + 4, CELL - 8, CELL - 8, 10); ctx.fill();
      ctx.fillStyle = '#d97706'; rr(px + 4, py + 4, CELL - 8, 14, 7); ctx.fill();
    });
    // cờ đích
    var gx = L.goal[0] * CELL + CELL / 2, gy = L.goal[1] * CELL + CELL / 2;
    ctx.strokeStyle = '#e2e8f0'; ctx.lineWidth = 4; ctx.lineCap = 'round';
    ctx.beginPath(); ctx.moveTo(gx - 10, gy + 22); ctx.lineTo(gx - 10, gy - 22); ctx.stroke();
    ctx.fillStyle = '#4ade80'; ctx.beginPath(); ctx.moveTo(gx - 10, gy - 22); ctx.lineTo(gx + 20, gy - 12); ctx.lineTo(gx - 10, gy - 2); ctx.fill();
    // xe
    ctx.save();
    ctx.translate(car.ax * CELL + CELL / 2, car.ay * CELL + CELL / 2);
    ctx.rotate(car.angle * Math.PI / 180);
    if (car.light) {
      ctx.fillStyle = 'rgba(254, 240, 138, .35)';
      ctx.beginPath(); ctx.moveTo(-12, -22); ctx.lineTo(-34, -70); ctx.lineTo(34, -70); ctx.lineTo(12, -22); ctx.fill();
    }
    ctx.fillStyle = '#1e293b';
    rr(-27, -16, 10, 26, 4); ctx.fill(); rr(17, -16, 10, 26, 4); ctx.fill();
    ctx.fillStyle = '#e2e8f0'; rr(-19, -24, 38, 46, 10); ctx.fill();
    ctx.fillStyle = '#0f172a'; rr(-12, -6, 24, 16, 4); ctx.fill();
    ctx.fillStyle = '#ef4444'; ctx.fillRect(-8, -2, 4, 4); ctx.fillRect(4, -2, 4, 4);
    ctx.fillStyle = car.light ? '#fef08a' : '#94a3b8';
    ctx.beginPath(); ctx.arc(-11, -21, 4, 0, Math.PI * 2); ctx.arc(11, -21, 4, 0, Math.PI * 2); ctx.fill();
    ctx.restore();
  }

  function rr(x, y, w, h, r) {
    ctx.beginPath();
    ctx.moveTo(x + r, y);
    ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r);
    ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r);
    ctx.closePath();
  }

  function setupSim() {
    canvas = document.getElementById('simCanvas');
    canvas.width = COLS * CELL; canvas.height = ROWS * CELL;
    ctx = canvas.getContext('2d');
    document.querySelectorAll('.sim-palette button').forEach(function(b) {
      b.addEventListener('click', function() {
        if (running || program.length >= 30) return;
        program.push(b.getAttribute('data-cmd')); renderProgram();
      });
    });
    document.getElementById('simRun').addEventListener('click', run);
    document.getElementById('simUndo').addEventListener('click', function() {
      if (running) return; program.pop(); renderProgram();
    });
    document.getElementById('simClear').addEventListener('click', function() {
      if (!running) setLevel(level);
    });
    document.querySelector('[data-copy-from="simCode"]').addEventListener('click', function() { copy(toCode(), this); });
    setLevel(0);
  }

  // ---------- Menu, hiện dần, nút chép link extension ----------
  function setupPage() {
    var nav = document.getElementById('nav');
    function onScroll() { nav.classList.toggle('scrolled', window.scrollY > 30); }
    window.addEventListener('scroll', onScroll, { passive: true }); onScroll();
    document.getElementById('navToggle').addEventListener('click', function() { nav.classList.toggle('open'); });
    document.querySelectorAll('#navLinks a').forEach(function(a) { a.addEventListener('click', function() { nav.classList.remove('open'); }); });

    document.querySelectorAll('[data-copy]').forEach(function(b) {
      b.addEventListener('click', function() { copy(b.getAttribute('data-copy'), b); });
    });

    // Bấm "Học tiếp bài N" thì mở sẵn bài đó; vào bằng link #bai-N cũng vậy
    function openFromHash() {
      var m = /^#bai-(\d+)$/.exec(location.hash);
      var el = m && document.getElementById('bai-' + m[1]);
      if (el) el.classList.add('open');
    }
    window.addEventListener('hashchange', openFromHash); openFromHash();

    var items = document.querySelectorAll('.reveal');
    if (!('IntersectionObserver' in window)) { items.forEach(function(el) { el.classList.add('in'); }); return; }
    var io = new IntersectionObserver(function(entries) {
      entries.forEach(function(e) { if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); } });
    }, { threshold: 0.08 });
    items.forEach(function(el) { io.observe(el); });
  }

  function init() {
    renderLessons();
    renderParts();
    renderProgress();
    setupSim();
    setupPage();
  }

  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded', init);
  else init();
})();
