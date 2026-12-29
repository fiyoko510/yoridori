/* ========================================
   すべてのページで使う動き
   1. 画面を押すと、花や木の実がはじける
   2. スクロールすると、ふわっと出てくる
   3. ページの中の移動（URLに「#名前」を残さない）
   4. minne・作品・ゲームのページへ行くとき、雲を抜ける
   ======================================== */
(function () {
  // 動きを減らす設定にしている人には、1・2・4の動きを出さない
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;
  var page = document.querySelector('.page');

  /* ---------- 1. 画面を押すと、花や木の実がはじける ---------- */
  var ornaments = {
    flower: `<svg width="22" height="22" viewBox="0 0 56 56"><g fill="#F4B3C2"><ellipse cx="28" cy="13" rx="7" ry="11" transform="rotate(0 28 28)"/><ellipse cx="28" cy="13" rx="7" ry="11" transform="rotate(60 28 28)"/><ellipse cx="28" cy="13" rx="7" ry="11" transform="rotate(120 28 28)"/><ellipse cx="28" cy="13" rx="7" ry="11" transform="rotate(180 28 28)"/><ellipse cx="28" cy="13" rx="7" ry="11" transform="rotate(240 28 28)"/><ellipse cx="28" cy="13" rx="7" ry="11" transform="rotate(300 28 28)"/></g><circle cx="28" cy="28" r="6" fill="#D7CF3A"/></svg>`,
    leaf: `<svg width="16" height="22" viewBox="0 0 44 60"><path d="M22 58 C22 40 22 20 22 4" stroke="#7FB8A4" stroke-width="3" fill="none"/><ellipse cx="12" cy="20" rx="9" ry="5" fill="#7FB8A4" transform="rotate(-30 12 20)"/><ellipse cx="32" cy="30" rx="9" ry="5" fill="#7FB8A4" transform="rotate(30 32 30)"/><ellipse cx="12" cy="40" rx="9" ry="5" fill="#7FB8A4" transform="rotate(-30 12 40)"/></svg>`,
    nut: `<svg width="16" height="19" viewBox="0 0 34 40"><path d="M17 4 C 14 0, 10 2, 12 6" stroke="#8A6A4A" stroke-width="2" fill="none"/><circle cx="17" cy="24" r="14" fill="#E39A7E"/><circle cx="12" cy="19" r="3" fill="#FBEFF0"/></svg>`,
    cloth: `<svg width="18" height="18" viewBox="0 0 42 42"><rect x="4" y="4" width="34" height="34" rx="4" fill="#A0D8EF"/><rect x="9" y="9" width="24" height="24" rx="2" fill="none" stroke="#FFFFFF" stroke-width="2" stroke-dasharray="4 3"/><circle cx="21" cy="21" r="5" fill="#F4B3C2"/></svg>`,
    light: `<svg width="20" height="20" viewBox="0 0 40 40"><ellipse cx="20" cy="20" rx="16" ry="9" fill="#F6E3A0" transform="rotate(-30 20 20)"/><ellipse cx="20" cy="20" rx="8" ry="4.5" fill="#FBF1CC" transform="rotate(-30 20 20)"/></svg>`, // 雲を抜けるときだけ使う
  };
  var ornamentNames = ['light', 'light', 'flower', 'leaf', 'nut', 'cloth']; // light（光のつぶ）は多めに出す

  function burst(x, y) {
    for (var i = 0; i < 12; i++) {
      var angle = (Math.PI * 2 * i) / 12 + (Math.random() - 0.5) * 0.4;
      var distance = 45 + Math.random() * 40;
      var name = ornamentNames[Math.floor(Math.random() * ornamentNames.length)];
      var piece = document.createElement('div');
      if (name === 'light') {
        piece.className = 'burst-light' + (i % 3 === 0 ? ' burst-light-mint' : '');
      } else {
        piece.className = 'burst-ornament';
        piece.innerHTML = ornaments[name];
      }
      piece.setAttribute('aria-hidden', 'true');
      piece.style.left = x + 'px';
      piece.style.top = y + 'px';
      piece.style.setProperty('--move-x', Math.cos(angle) * distance + 'px');
      piece.style.setProperty('--move-y', Math.sin(angle) * distance + 'px');
      piece.style.setProperty('--angle', (angle * 180) / Math.PI + 'deg');
      page.appendChild(piece);
      removeLater(piece, 900);
    }
  }
  function removeLater(element, time) {
    setTimeout(function () {
      element.remove();
    }, time);
  }
  if (!reduceMotion) {
    page.addEventListener('pointerdown', function (event) {
      if (event.target.closest('.rope-button')) return;
      var area = page.getBoundingClientRect();
      burst(event.clientX - area.left, event.clientY - area.top);
    });
  }

  /* ---------- 2. スクロールすると、ふわっと出てくる ---------- */
  if (!reduceMotion && 'IntersectionObserver' in window) {
    var targets =
      'section h2, section h3, section .story-line, section p, section img, section .rope-button,' +
      'main h1, main h2, main h3, main p, main li, main img, main .rope-button,' +
      'footer img, footer p, footer nav';
    // はじめの画面・手紙・作品の棚には、それぞれの動きがあるので、ここでは動かさない
    var except = '.hero, .letter-section, .collection, [aria-hidden="true"]';

    var elements = Array.from(document.querySelectorAll(targets)).filter(function (element) {
      return !element.closest(except) && !element.querySelector('.story-line');
    });
    // 親がふわっと出るなら、中のものは一緒に出るので外す
    elements = elements.filter(function (element) {
      return !elements.some(function (other) {
        return other !== element && other.contains(element);
      });
    });

    var fadeObserver = new IntersectionObserver(
      function (entries) {
        var order = 0;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          var element = entry.target;
          var step = element.classList.contains('story-line') ? 0.18 : 0.1; // 一行ずつ、少し遅らせる
          element.style.transitionDelay = Math.min(order++, 8) * step + 's';
          element.classList.add('is-visible');
          fadeObserver.unobserve(element);
          setTimeout(function () {
            element.style.transitionDelay = '';
          }, 2600);
        });
      },
      { rootMargin: '0px 0px -8% 0px', threshold: 0.15 }
    );
    elements.forEach(function (element) {
      element.classList.add('fade-in');
      fadeObserver.observe(element);
    });
  }

  /* ---------- 3. ページの中の移動（URLに「#名前」を残さない） ---------- */
  function hasModifierKey(event) {
    return event.ctrlKey || event.metaKey || event.shiftKey || event.altKey; // 新しいタブでひらくときなど
  }
  document.querySelectorAll('a[href^="#"]').forEach(function (link) {
    link.addEventListener('click', function (event) {
      var target = document.getElementById(link.getAttribute('href').slice(1));
      if (!target || hasModifierKey(event)) return;
      event.preventDefault();
      moveTo(target);
    });
  });
  // ブラウザまかせのなめらかな動きは、スマホやアプリの中で止まることがあるので、ここで1コマずつ動かす
  var MOVE_TIME = 700; // 着くまでの時間（1000 = 1秒）
  var stopMoving = function () {};
  function moveTo(target) {
    stopMoving(); // 続けて押されたときは、前の移動をやめる
    var from = window.scrollY;
    var startTime = performance.now();
    var frame, arriveTimer;

    function step() {
      var progress = Math.min(1, (performance.now() - startTime) / MOVE_TIME);
      if (progress === 1) return arrive();
      var eased = 1 - Math.pow(1 - progress, 3); // すぐ動きだして、ふわっと止まる
      var goal = window.scrollY + target.getBoundingClientRect().top;
      window.scrollTo({ top: from + (goal - from) * eased, behavior: 'instant' });
      frame = requestAnimationFrame(step);
    }
    function arrive() {
      stopMoving();
      target.scrollIntoView({ behavior: 'instant' });
      target.tabIndex = -1;
      target.focus({ preventScroll: true }); // キーボードの人が、着いた場所から続けられるように
    }

    // 途中で指やホイールで動かしたら、その人の動きにまかせる
    var userEvents = ['touchstart', 'wheel', 'keydown'];
    var stop = function () {
      cancelAnimationFrame(frame);
      clearTimeout(arriveTimer);
      userEvents.forEach(function (type) {
        removeEventListener(type, stop);
      });
    };
    userEvents.forEach(function (type) {
      addEventListener(type, stop, { passive: true });
    });
    stopMoving = stop;

    if (reduceMotion) return arrive();
    arriveTimer = setTimeout(arrive, MOVE_TIME + 300); // コマが進まないときも、かならず着く
    step();
  }
  // ほかのページから「#gallery」などで来たとき：その場所へ動かしてから、URLの「#gallery」を消す
  if (location.hash.length > 1) {
    var landing = document.getElementById(decodeURIComponent(location.hash.slice(1)));
    if (landing) {
      var userMoved = false;
      ['wheel', 'touchstart', 'keydown', 'pointerdown'].forEach(function (type) {
        addEventListener(
          type,
          function () {
            userMoved = true;
          },
          { once: true, passive: true }
        );
      });
      landing.scrollIntoView({ behavior: 'instant' });
      addEventListener('load', function () {
        if (!userMoved) landing.scrollIntoView({ behavior: 'instant' }); // 写真や文字がそろってから、位置を合わせ直す
      });
      try {
        history.replaceState(null, '', location.pathname + location.search);
      } catch (error) {
        // URLを書きかえられない場所では、そのままにする
      }
    }
  }

  /* ---------- 4. minne・作品・ゲームのページへ行くとき、雲を抜ける ----------
     リンクに class="through-clouds" をつけると、この動きになります。
     サイトの中のページでは、着いた側でも雲が晴れます（js/landing.js） */
  var OUTSIDE_TIME = 1200; // minneやゲームなど、外のページがひらくまで（1000 = 1秒）
  var INSIDE_TIME = 700; // サイトの中のページがひらくまで。買う人を待たせないように短くする
  var siteTop = new URL('../', document.currentScript.src).href; // このサイトのトップ。ゲームのページは、ここの外にある
  var warp = null;
  var rescueTimer;

  function startWarp(url) {
    if (warp) return;
    var isInside = url.indexOf(siteTop) === 0;
    var time = isInside ? INSIDE_TIME : OUTSIDE_TIME;

    warp = document.createElement('div');
    warp.className = 'cloud-warp';
    warp.setAttribute('aria-hidden', 'true');
    warp.style.setProperty('--warp-time', time + 'ms'); // css/style.css の動きの速さも、これに合う
    // 青白いかすみ、流れるもや6枚、物語のかけら、抜けたところの明るさ（重なる順番は css/style.css の z-index）
    addLayer('cloud-warp-haze');
    for (var i = 0; i < 6; i++) warp.appendChild(drawMist());
    addStoryPieces();
    addLayer('cloud-warp-light');
    document.body.appendChild(warp);
    document.documentElement.classList.add('is-warping');

    if (isInside) prefetch(url);
    afterWarp(time, function () {
      if (isInside) rememberLanding();
      openPage(url);
    });
    rescueTimer = setTimeout(clearWarp, 8000); // ページがひらかなかったときは、もとの画面にもどす
  }
  // 雲の動きがおわったら進む。忙しいスマホでは動きが遅れて始まるので、途中で切れないように「動きのおわり」を待つ。
  // それでもおわらないときは、少しだけ待って先へ進む
  var EXTRA_TIME = 600;
  function afterWarp(time, action) {
    var isDone = false;
    function finish() {
      if (isDone) return;
      isDone = true;
      action();
    }
    warp.querySelector('.cloud-warp-light').addEventListener('animationend', finish);
    setTimeout(finish, time + EXTRA_TIME);
  }
  function addLayer(className) {
    var layer = document.createElement('div');
    layer.className = className;
    warp.appendChild(layer);
    return layer;
  }
  // もや1枚。小さな絵に描いて、css/style.css で大きくのばす（大きいまま描くと、スマホで重くなるため）
  var MIST_SIZE = 160;
  var puffs = [
    // 横の位置, 縦の位置, はば, 高さ（0〜1）, 色, 濃さ
    [0.3, 0.34, 0.3, 0.17, '238, 243, 249', 0.75],
    [0.68, 0.28, 0.24, 0.14, '238, 243, 249', 0.6],
    [0.62, 0.66, 0.34, 0.16, '238, 243, 249', 0.7],
    [0.3, 0.6, 0.2, 0.13, '182, 195, 214', 0.5],
    [0.57, 0.38, 0.18, 0.11, '182, 195, 214', 0.4],
  ];
  function drawMist() {
    var canvas = document.createElement('canvas');
    canvas.className = 'cloud-warp-mist';
    canvas.width = canvas.height = MIST_SIZE;
    var brush = canvas.getContext('2d');
    puffs.forEach(function (puff) {
      var fade = brush.createRadialGradient(0, 0, 0, 0, 0, 1);
      fade.addColorStop(0, 'rgba(' + puff[4] + ', ' + puff[5] + ')');
      fade.addColorStop(1, 'rgba(' + puff[4] + ', 0)');
      brush.save();
      brush.translate(puff[0] * MIST_SIZE, puff[1] * MIST_SIZE);
      brush.scale(puff[2] * MIST_SIZE, puff[3] * MIST_SIZE);
      brush.fillStyle = fade;
      brush.fillRect(-1, -1, 2, 2);
      brush.restore();
    });
    return canvas;
  }
  // 物語のかけら（花びら・葉っぱ・木の実・光のつぶ・布）が、まんなかから放射状に飛ぶ
  function addStoryPieces() {
    var names = ['flower', 'light', 'leaf', 'nut', 'cloth'];
    var count = 15; // ふやすとにぎやかに、へらすと静かになる
    for (var i = 0; i < count; i++) {
      var piece = addLayer('cloud-warp-piece');
      var angle = i * 2.4 + (Math.random() - 0.5) * 0.25; // いろいろな向きへ、かたよらずに散らばる角度
      var distance = 50 + (i % 3) * 8;
      piece.innerHTML = ornaments[names[(i + Math.floor(i / 5) * 2) % names.length]]; // 同じかけらが、同じ向きに並ばないように
      piece.style.setProperty('--to-x', Math.cos(angle) * distance + 'vmax');
      piece.style.setProperty('--to-y', Math.sin(angle) * distance + 'vmax');
      piece.style.setProperty('--spin', (i % 2 ? 1 : -1) * (60 + i * 8) + 'deg');
      piece.style.setProperty('--start', i * 0.025); // 出てくる時間（0 = はじめ、1 = おわり）
    }
  }
  // 雲を抜けているあいだに、次のページを先に読んでおく
  function prefetch(url) {
    var link = document.createElement('link');
    link.rel = 'prefetch';
    link.href = url;
    document.head.appendChild(link);
  }
  // 次のページに「雲を抜けてきた」と伝える
  function rememberLanding() {
    try {
      sessionStorage.setItem('through-clouds', Date.now());
    } catch (error) {
      // 伝えられないときは、着いた側の動きなしでひらく
    }
  }
  function openPage(url) {
    location.href = url;
  }
  function clearWarp() {
    clearTimeout(rescueTimer);
    if (!warp) return;
    warp.classList.add('is-clearing');
    document.documentElement.classList.remove('is-warping');
    removeLater(warp, 700);
    warp = null;
  }
  // 棚の小窓のリンクはあとから作られるので、ページ全体で受けとる
  document.addEventListener('click', function (event) {
    var link = event.target.closest('a.through-clouds');
    if (!link || event.defaultPrevented || reduceMotion || hasModifierKey(event)) return;
    event.preventDefault();
    startWarp(link.href);
  });
  // このファイルが届く前に押されていたら、ここで続きをする（js/landing.js の earlyTap）
  if (window.earlyTap) {
    earlyTap.isReady = true;
    if (earlyTap.link && reduceMotion) location.href = earlyTap.link.href;
    else if (earlyTap.link) startWarp(earlyTap.link.href);
  }
  // 次のページから「もどる」で帰ってきたら、雲を晴らす
  addEventListener('pageshow', function (event) {
    if (event.persisted) clearWarp();
  });
})();
