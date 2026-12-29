/* ========================================
   トップページの動き
   1. 画面を横切る鳥
   2. はじめの画面の波の高さ
   3. 文章の行が、途中で折れない大きさにする
   4. 落ちてくる羽根と、手紙
   ======================================== */
document.documentElement.classList.add('is-ready');

/* ---------- 1. 画面を横切る鳥 ----------
   見出しが画面に入ると、1羽が飛びます。押すと、向きが変わります */
(function () {
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  if (reduceMotion || !('IntersectionObserver' in window)) return;

  var hero = document.querySelector('.hero');
  var REST_TIME = 8000; // 同じ場所では、8秒たつまで次の鳥を飛ばさない
  var direction = 1; // 1 = 右へ、-1 = 左へ
  var lastFlight = new WeakMap();

  hero.querySelector('.hero-bird').style.display = 'none'; // 動きを減らす設定の人にだけ見せる、止まった鳥

  function flyAcross(section, top) {
    var now = Date.now();
    if (now - (lastFlight.get(section) || 0) < REST_TIME) return;
    lastFlight.set(section, now);

    var bird = document.createElement('img');
    bird.src = 'img/bird-flap.webp';
    bird.alt = '';
    bird.className = 'crossing-bird';
    bird.draggable = false;
    bird.setAttribute('aria-hidden', 'true');
    bird.style.top = Math.max(0, top) + 'px';
    section.appendChild(bird);

    var width = bird.getBoundingClientRect().width || 100;
    var flight, heading;

    function fly(fromX, fromY, toward) {
      var endX = toward > 0 ? section.clientWidth + 20 : -width - 20;
      var step = (endX - fromX) / 4;
      var flip = toward > 0 ? '' : ' scaleX(-1)';
      function at(x, y) {
        return { transform: 'translate(' + x + 'px,' + y + 'px)' + flip };
      }
      heading = toward;
      flight = bird.animate(
        [
          at(fromX, fromY),
          at(fromX + step, -18),
          at(fromX + step * 2, 4),
          at(fromX + step * 3, -14),
          at(endX, -6),
        ],
        { duration: Math.max(1400, Math.abs(endX - fromX) * 4.5), easing: 'linear', fill: 'forwards' }
      );
      flight.onfinish = function () {
        bird.remove();
      };
    }
    fly(direction > 0 ? -width - 20 : section.clientWidth + 20, 0, direction);

    var lastTap = 0;
    bird.addEventListener('pointerdown', function (event) {
      event.preventDefault();
      if (Date.now() - lastTap < 350) return;
      lastTap = Date.now();
      var now = new DOMMatrixReadOnly(getComputedStyle(bird).transform);
      flight.cancel();
      fly(now.m41, now.m42 - 10, -heading);
    });
    direction = -direction;
  }

  var headingObserver = new IntersectionObserver(
    function (entries) {
      entries.forEach(function (entry) {
        if (!entry.isIntersecting) return;
        var section = entry.target.closest('section');
        if (!section) return; // 手紙の中へ移した見出しでは飛ばさない
        var top = 24;
        if (section !== hero) {
          top =
            Math.round(entry.target.getBoundingClientRect().top - section.getBoundingClientRect().top) - 70;
        }
        flyAcross(section, top);
      });
    },
    { threshold: 0.6 }
  );
  headingObserver.observe(hero.querySelector('h1'));
  document.querySelectorAll('section[id] h2').forEach(function (title) {
    headingObserver.observe(title);
  });
})();

/* ---------- 2. はじめの画面の波の高さ ----------
   いちばん奥の波を見出しの高さに、手前の波を下に合わせます */
(function () {
  var hero = document.querySelector('.hero');
  var title = hero.querySelector('h1');

  function placeWaves() {
    var titleArea = title.getBoundingClientRect();
    var back = Math.max(0, titleArea.top + titleArea.height / 2 - hero.getBoundingClientRect().top - 70);
    var front = hero.offsetHeight - 148; // 手前の波（高さ150）の谷まで見えるように
    hero.querySelector('.wave-back').style.top = back + 'px';
    hero.querySelector('.wave-middle').style.top = (back + front) / 2 - 4 + 'px';
    hero.querySelector('.wave-front').style.top = front + 'px';
  }
  placeWaves();
  addEventListener('resize', placeWaves);
  addEventListener('load', placeWaves);
  // 文字の種類があとから届いて、画面の高さが変わったときも合わせ直す
  if ('ResizeObserver' in window) new ResizeObserver(placeWaves).observe(hero);
})();

/* ---------- 3. 文章の行が、途中で折れない大きさにする ----------
   ふだんは css/top.css の大きさでおさまります。スマホの文字サイズを大きくしていて
   はみ出すときだけ、はみ出さない大きさまで小さくします（--fit が 1 より小さくなる） */
(function () {
  function widthOf(element) {
    var range = document.createRange();
    range.selectNodeContents(element);
    return range.getBoundingClientRect().width;
  }
  // paragraphs：同じ大きさにそろえる文章、lines：はばを測る行、room：使える横はば
  function keepLinesWhole(paragraphs, lines, room) {
    function fit() {
      setFit(1);
      var widest = Math.max.apply(null, lines.map(widthOf));
      if (widest > room()) setFit(Math.floor((room() / widest) * 990) / 1000); // ほんの少しゆとりを残す
    }
    function setFit(value) {
      paragraphs.forEach(function (paragraph) {
        paragraph.style.setProperty('--fit', value);
      });
    }
    fit();
    addEventListener('resize', fit);
    addEventListener('load', fit);
    if (document.fonts) document.fonts.ready.then(fit);
    // 見ているとちゅうで、文字サイズの設定が変わったとき
    if ('ResizeObserver' in window) new ResizeObserver(fit).observe(paragraphs[0]);
  }

  var stories = Array.from(document.querySelectorAll('.story-lines'));
  keepLinesWhole(stories, Array.from(document.querySelectorAll('.story-line')), function () {
    return document.querySelector('.story-text').clientWidth;
  });

  var lead = document.querySelector('.hero-lead');
  keepLinesWhole([lead], [lead], function () {
    var card = lead.parentElement;
    return card.clientWidth - 28; // カードの左右に14pxずつ残す
  });
})();

/* ---------- 4. 落ちてくる羽根と、手紙 ----------
   ものがたりを読み終わると羽根が落ちてきて、押すと「ヨリドリについて」の手紙がひらきます */
(function () {
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var ground = document.querySelector('.ground');
  var feather = ground.querySelector('.feather');
  var letter = document.querySelector('.letter');

  // 手紙
  var dialog = document.createElement('div');
  dialog.className = 'letter-dialog';
  dialog.hidden = true;
  dialog.setAttribute('role', 'dialog');
  dialog.setAttribute('aria-modal', 'true');
  dialog.setAttribute('aria-label', 'ヨリドリからの手紙');
  dialog.innerHTML =
    '<div class="letter-dialog-backdrop"></div>' +
    '<div class="letter-dialog-box"><button type="button" class="letter-dialog-close" aria-label="手紙をとじる">×</button></div>';
  var box = dialog.querySelector('.letter-dialog-box');
  var closeButton = dialog.querySelector('.letter-dialog-close');
  box.appendChild(letter);
  document.querySelector('.page').after(dialog);

  function openLetter() {
    dialog.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    box.scrollTop = 0;
    closeButton.focus();
  }
  function closeLetter() {
    dialog.hidden = true;
    document.documentElement.style.overflow = '';
    feather.focus();
  }
  feather.addEventListener('click', openLetter);
  closeButton.addEventListener('click', closeLetter);
  dialog.querySelector('.letter-dialog-backdrop').addEventListener('click', closeLetter);
  document.addEventListener('keydown', function (event) {
    if (!dialog.hidden && event.key === 'Escape') closeLetter();
  });

  // 羽根
  var storyLines = document.querySelectorAll('.story-line');
  var lastLine = storyLines[storyLines.length - 1];

  function land() {
    feather.classList.add('is-visible', 'has-landed');
  }
  function fall() {
    if (reduceMotion || !feather.animate) {
      land();
      return;
    }
    var area = ground.getBoundingClientRect();
    var line = lastLine.getBoundingClientRect();
    var landX = area.width * 0.84;
    var startX = Math.min(area.width * 0.6, landX - 60) - landX;
    var startY = line.top - area.top - 30 - feather.offsetTop;
    var swing = Math.min(90, area.width * 0.12); // 左右にゆれる幅
    var STEPS = 48;
    var path = [];
    for (var i = 0; i <= STEPS; i++) {
      var time = i / STEPS;
      var fallen = time * 0.75 + time * time * 0.25;
      var wave = Math.sin(time * Math.PI * 3);
      var x = startX * (1 - time) + swing * wave * (1 - time * 0.6);
      var y = startY * (1 - fallen);
      path.push({
        transform: 'translate(' + x + 'px,' + y + 'px) rotate(' + wave * -34 + 'deg)',
        offset: time,
      });
    }
    path[STEPS].transform = 'translate(0,0) rotate(0deg)';
    feather.classList.add('is-visible');
    feather.animate(path, {
      duration: Math.max(4200, Math.min(7000, Math.abs(startY) * 9)),
      easing: 'linear',
    }).onfinish = land;
  }
  if (!('IntersectionObserver' in window)) {
    land();
    return;
  }
  var storyObserver = new IntersectionObserver(
    function (entries) {
      if (
        !entries.some(function (entry) {
          return entry.isIntersecting;
        })
      )
        return;
      storyObserver.disconnect();
      fall();
    },
    { rootMargin: '0px 0px -30% 0px' }
  );
  storyObserver.observe(lastLine);
})();
