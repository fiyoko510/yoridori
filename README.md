# ヨリドリのサイト

公開中のページ：https://fiyoko510.github.io/yoridori/

## フォルダの分け方

```
index.html                  トップページ
gallery/minitote/           商品ページ（青い花柄のミニトート巾着）
works/saigo-no-hitotsu/     絵本「さいごの ひとつ」
works/kojimuro/             ゲーム「こうじむろ ぽこぽこ」
works/karada-factory/       ゲーム「からだの工場」
privacy/                    プライバシーポリシー

css/style.css               全ページ共通
css/top.css                 トップページ
css/top-shelf.css           トップページの、作品のコーナー（本棚・めくる絵本・ひらく本）
css/gallery.css             商品ページ
css/works.css               絵本・ゲームのページ
css/privacy.css             プライバシーポリシー

js/common.js                全ページ共通
js/landing.js               いちばん先に読みこむもの（着いたときに雲を晴らす・早く押されたボタンをおぼえておく）
js/top.js                   トップページ
js/top-shelf.js             トップページの、作品のコーナー

img/                        写真・イラストと、母の作品の一覧（sakuhin.js）
```

`item-bag.html` `privacy.html` `works-*.html` は、前のアドレスで来た人を新しいページへ案内するためのファイルです。消さないでください。

## よくある直し

- **商品ページを足す**：`gallery/` に商品の名前のフォルダを作り、`gallery/minitote/index.html` を写して直す。
- **母の作品を足す**：写真を `img/` に入れて、`img/sakuhin.js` に書き足す。
- **売れた**：`img/sakuhin.js` の「しるし」を変える。「販売中」でなくなると、カードの「minneで見る」ボタンは自動で消える。`gallery/` の商品ページにもminneのボタンがあるので、そちらも直す。
- **ゲームのアドレスが変わった**：`index.html` のそのゲームの `data-play`（カードの「あそんでみる」）と、`works/` のページのボタンを直す。
- **minneのページが変わった**：`img/sakuhin.js` の「minne」と、`gallery/` の商品ページのリンクを直す。
- **文章を足す**：フォントは使う文字だけ読みこんでいる。新しい漢字などを足したら、そのページの `fonts.googleapis.com` のリンクの `text=` にも足す。
- **雲を抜ける動き**：リンクに `class="through-clouds"` をつける。長さは `js/common.js` の `OUTSIDE_TIME`（minneなど外のページ）と `INSIDE_TIME`（サイトの中のページ）。飛んでいくかけらの数は `js/common.js` の `count`。着いたページで雲が晴れるのと、電波が弱いときに早く押されたボタンにも雲を出すのは、`<head>` で `js/landing.js` を読みこんでいるページだけ。

## 名前のつけ方

- クラス名は、見えているものを英語でそのまま（例：`hero-title` `shelf-item` `letter-dialog`）。
- 動きで変わる状態は `is-` か `has-` ではじめる（例：`is-open` `is-visible` `has-landed`）。
- 飾りの場所や速さなど、1つずつちがう数字だけ、HTMLの `style` に書く。
