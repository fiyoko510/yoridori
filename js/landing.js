/* ========================================
   ページがひらくとき、いちばん先に読みこむもの（<head> に入れる）
   1. 雲を抜けてきた人に、青白いもやから始める
   2. js/common.js を読みおわる前に押されたボタンを、おぼえておく
   ======================================== */

/* ---------- 1. 作品・商品のページに着いたとき、雲を晴らす ----------
   見た目は css/style.css の .is-landing。
   直接ひらいた人や「もどる」で来た人には出しません */
(function () {
  try {
    var leftAt = Number(sessionStorage.getItem('through-clouds'));
    sessionStorage.removeItem('through-clouds');
    if (Date.now() - leftAt < 10000) document.documentElement.classList.add('is-landing');
  } catch (error) {
    // 前のページのことが読めないときは、ふつうにひらく
  }
})();

/* ---------- 2. 早く押されたボタンにも、雲の動きを出す ----------
   電波が弱いと、js/common.js が届く前にボタンが押されることがあります。
   そのときは少し待って、届いたら雲を抜けます（届かなければ、ふつうにひらく） */
var earlyTap = { link: null, isReady: false };
document.addEventListener(
  'click',
  function (event) {
    var link = event.target.closest('a.through-clouds');
    if (!link || earlyTap.isReady || event.ctrlKey || event.metaKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    if (earlyTap.link) return;
    earlyTap.link = link;
    setTimeout(function () {
      if (!earlyTap.isReady) location.href = link.href;
    }, 3000);
  },
  true
);
