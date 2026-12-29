/* ========================================
   作品のコーナー
   1. 母の作品を、一覧（img/sakuhin.js）から棚に並べる
   2. 棚の作品を押すと、本がひらく（販売中の作品にはminneへ、ゲームには遊ぶページへ行くボタンがつく）
   3. 本棚と「絵本をめくる」の切りかえ
   ======================================== */

/* ---------- 1. 母の作品を、一覧から棚に並べる ---------- */
(function () {
  var shelf = document.getElementById('mother-shelf');
  if (!shelf || typeof SAKUHIN !== 'string') return; // 一覧が読めないときは、HTMLの控えのまま

  function escapeHtml(text) {
    return text.replace(/[&<>"]/g, function (letter) {
      return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' }[letter];
    });
  }

  var works = [];
  SAKUHIN.split(/\r?\n/).forEach(function (line) {
    var found = line.match(
      /^\s*(作品名|写真の説明|写真|見せ方|しるし|リンク|minne|ひとこと)\s*[：:]\s*(.*?)\s*$/
    );
    if (!found) return;
    if (found[1] === '作品名') works.push({});
    if (works.length) works[works.length - 1][found[1]] = found[2];
  });
  works = works.filter(function (work) {
    return work['作品名'];
  });
  if (!works.length) return;

  var tagClass = { 非売品: ' not-for-sale', じゅんび中: ' coming-soon' };

  function pictureHtml(work, name) {
    if (!work['写真']) {
      return (
        '<span class="picture picture-placeholder">' +
        '<img src="img/bird-yellow.png" alt="" loading="lazy" draggable="false"></span>'
      );
    }
    var style = work['見せ方'] === '切り抜き' ? 'picture-cutout' : 'picture-frame';
    return (
      '<span class="picture ' +
      style +
      '">' +
      '<img src="img/' +
      escapeHtml(work['写真']) +
      '" alt="' +
      (escapeHtml(work['写真の説明'] || '') || name) +
      '"' +
      ' loading="lazy" draggable="false" onerror="this.onerror=null;this.src=\'img/bird-yellow.png\'"></span>'
    );
  }

  shelf.innerHTML = works
    .map(function (work) {
      var name = escapeHtml(work['作品名']);
      var tag = escapeHtml(work['しるし'] || '');
      var link = escapeHtml(work['リンク'] || '');
      var text = escapeHtml(escapeHtml(work['ひとこと'] || ''));
      var minne = work['しるし'] === '販売中' ? escapeHtml(work['minne'] || '') : ''; // 売れて「しるし」を変えると、ボタンも消える
      var data =
        ' data-category="母の手しごと" data-text="' +
        text +
        '"' +
        (minne ? ' data-minne="' + minne + '"' : '');
      return (
        (link ? '<a href="' + link + '" class="shelf-item"' : '<button type="button" class="shelf-item"') +
        data +
        '>' +
        '<span class="shelf-item-stand">' +
        pictureHtml(work, name) +
        '</span>' +
        '<span class="shelf-board"></span>' +
        '<span class="work-name">' +
        name +
        '</span>' +
        (tag ? '<span class="work-tag' + (tagClass[work['しるし']] || '') + '">' + tag + '</span>' : '') +
        (link ? '</a>' : '</button>')
      );
    })
    .join('');

  // 一覧に新しい文字が出てきたら、その文字も入れたフォントを読みこみ直す
  var font = document.querySelector('link[href*="fonts.googleapis.com"][href*="text="]');
  if (!font) return;
  var parts = font.href.split('&text=');
  var letters = decodeURIComponent(parts[1].split('&')[0]);
  var used =
    shelf.textContent +
    works
      .map(function (work) {
        return work['ひとこと'] || '';
      })
      .join('');
  var added = '';
  Array.from(used.replace(/[\s\uD800-\uDFFF\uFE0F]/g, '')).forEach(function (letter) {
    if ((letters + added).indexOf(letter) < 0) added += letter;
  });
  if (!added) return;
  var newFont = document.createElement('link');
  newFont.rel = 'stylesheet';
  newFont.href = parts[0] + '&text=' + encodeURIComponent(letters + added);
  document.head.appendChild(newFont);
})();

(function () {
  var reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

  function pictureOf(item) {
    return item.querySelector('.picture').outerHTML.replace(' loading="lazy"', '');
  }
  function textOf(item) {
    var tag = item.querySelector('.work-tag');
    var link = item.getAttribute('href');
    var minne = item.dataset.minne;
    var play = item.dataset.play;
    var buttons =
      (minne ? '<a class="detail-link through-clouds" href="' + minne + '">minneで見る</a>' : '') +
      (play ? '<a class="detail-link through-clouds" href="' + play + '">あそんでみる</a>' : '') +
      (link
        ? '<a class="detail-link through-clouds' +
          (minne || play ? ' is-second' : '') +
          '" href="' +
          link +
          '">詳しく見る →</a>'
        : '');
    return (
      '<div class="work-category">' +
      item.dataset.category +
      '</div>' +
      '<h3>' +
      item.querySelector('.work-name').innerHTML +
      '</h3>' +
      (tag ? tag.outerHTML : '') +
      (item.dataset.text ? '<p>' + item.dataset.text + '</p>' : '') +
      (buttons ? '<div class="detail-links">' + buttons + '</div>' : '')
    );
  }

  /* ---------- 2. 棚の作品を押すと、本がひらく ---------- */
  var popup = document.createElement('div');
  popup.className = 'popup-book';
  popup.hidden = true;
  popup.setAttribute('role', 'dialog');
  popup.setAttribute('aria-modal', 'true');
  popup.innerHTML =
    '<div class="popup-book-paper">' +
    '<button type="button" class="popup-book-close" aria-label="とじる">×</button>' +
    '<div class="popup-book-left">' +
    '<img class="popup-book-bird" src="img/bird-green.png" alt="" aria-hidden="true">' +
    '<div class="popup-book-picture"></div></div>' +
    '<div class="popup-book-right"></div></div>';
  document.body.appendChild(popup);
  var closeButton = popup.querySelector('.popup-book-close');
  var openedItem = null;

  function openPopup(item) {
    openedItem = item;
    popup.setAttribute('aria-label', item.querySelector('.work-name').textContent);
    popup.querySelector('.popup-book-picture').innerHTML = pictureOf(item);
    popup.querySelector('.popup-book-right').innerHTML = textOf(item);
    popup.classList.remove('is-open');
    popup.hidden = false;
    document.documentElement.style.overflow = 'hidden';
    popup.offsetWidth; // ここで一度描かせると、絵が立ち上がる動きが最初から出る
    popup.classList.add('is-open');
    closeButton.focus();
  }
  function closePopup() {
    popup.hidden = true;
    document.documentElement.style.overflow = '';
    if (openedItem) openedItem.focus({ preventScroll: true });
  }
  closeButton.addEventListener('click', closePopup);
  popup.addEventListener('click', function (event) {
    if (event.target === popup) closePopup();
  });
  document.addEventListener('keydown', function (event) {
    if (popup.hidden) return;
    if (event.key === 'Escape') closePopup();
    if (event.key === 'Tab') {
      // ひらいている間は、本の中のボタンの間だけを行き来する
      var stops = [closeButton].concat(Array.from(popup.querySelectorAll('.detail-link')));
      var now = stops.indexOf(document.activeElement);
      event.preventDefault();
      stops[(now + (event.shiftKey ? -1 : 1) + stops.length) % stops.length].focus();
    }
  });
  addEventListener('pageshow', function (event) {
    if (event.persisted && !popup.hidden) closePopup();
  });

  document.querySelectorAll('.shelf-item').forEach(function (item) {
    item.addEventListener('click', function (event) {
      if (event.ctrlKey || event.metaKey || event.shiftKey) return;
      event.preventDefault();
      openPopup(item);
    });
  });

  // 棚の作品が、画面に入ると立ち上がる
  if ('IntersectionObserver' in window) {
    var standObserver = new IntersectionObserver(
      function (entries) {
        var order = 0;
        entries.forEach(function (entry) {
          if (!entry.isIntersecting) return;
          standObserver.unobserve(entry.target);
          setTimeout(function () {
            entry.target.classList.add('is-standing');
          }, order++ * 110);
        });
      },
      { threshold: 0.35 }
    );
    document.querySelectorAll('.shelf-item').forEach(function (item) {
      standObserver.observe(item);
    });
  } else {
    document.querySelectorAll('.shelf-item').forEach(function (item) {
      item.classList.add('is-standing');
    });
  }

  /* ---------- 3. 本棚と「絵本をめくる」の切りかえ ---------- */
  document.querySelectorAll('.collection').forEach(function (collection) {
    var items = Array.from(collection.querySelectorAll('.shelf-item'));
    var shelf = collection.querySelector('.shelf');
    var flipbook = collection.querySelector('.flipbook');
    var stage = flipbook.querySelector('.flipbook-stage');
    var picture = flipbook.querySelector('.flipbook-popup');
    var leaf = flipbook.querySelector('.flipbook-leaf');
    var text = flipbook.querySelector('.flipbook-text');
    var count = flipbook.querySelector('.flipbook-count');
    var current = 0;
    var isTurning = false;

    function showCurrent() {
      picture.innerHTML = pictureOf(items[current]);
      text.innerHTML = textOf(items[current]);
      count.textContent = current + 1 + ' / ' + items.length;
    }
    function turn(step) {
      if (isTurning) return;
      var next = (current + step + items.length) % items.length;
      if (reduceMotion) {
        current = next;
        showCurrent();
        return;
      }
      isTurning = true;
      picture.classList.add('is-folded'); // 絵をたたむ → 紙をめくる → 次の絵を立てる
      setTimeout(function () {
        leaf.classList.add(step > 0 ? 'is-turning-next' : 'is-turning-back');
      }, 300);
      setTimeout(function () {
        current = next;
        showCurrent();
      }, 650);
      setTimeout(function () {
        leaf.classList.remove('is-turning-next', 'is-turning-back');
        picture.classList.remove('is-folded');
      }, 1010);
      setTimeout(function () {
        isTurning = false;
      }, 1360);
    }
    flipbook.querySelectorAll('.flipbook-button').forEach(function (button) {
      button.addEventListener('click', function () {
        turn(Number(button.dataset.step));
      });
    });

    // 指で横にすべらせても、めくれる
    var startX = null;
    stage.addEventListener('pointerdown', function (event) {
      startX = event.clientX;
    });
    stage.addEventListener('pointerup', function (event) {
      if (startX === null) return;
      var moved = event.clientX - startX;
      startX = null;
      if (Math.abs(moved) > 40) turn(moved < 0 ? 1 : -1);
    });
    stage.addEventListener('pointercancel', function () {
      startX = null;
    });

    var viewButtons = collection.querySelectorAll('.view-switch button');
    viewButtons.forEach(function (button) {
      button.addEventListener('click', function () {
        var showBook = button.dataset.view === 'book';
        shelf.hidden = showBook;
        flipbook.hidden = !showBook;
        viewButtons.forEach(function (other) {
          other.setAttribute('aria-pressed', String(other === button));
        });
        if (showBook && !reduceMotion) {
          picture.classList.add('is-folded');
          setTimeout(function () {
            picture.classList.remove('is-folded');
          }, 250);
        }
      });
    });
    showCurrent();
  });
})();
