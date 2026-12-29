/* ========================================
   作品・商品のページに着いたとき、雲を晴らす
   雲を抜けてきた人にだけ、青白いもやから始める（見た目は css/style.css の .is-landing）。
   直接ひらいた人や「もどる」で来た人には出しません。
   もやが見える前にページが出てしまわないように、<head> で読みこみます。
   ======================================== */
(function () {
  try {
    var leftAt = Number(sessionStorage.getItem('through-clouds'));
    sessionStorage.removeItem('through-clouds');
    if (Date.now() - leftAt < 10000) document.documentElement.classList.add('is-landing');
  } catch (error) {
    // 前のページのことが読めないときは、ふつうにひらく
  }
})();
