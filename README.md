# c2b_website

C2B のホームページ管理用です。
この Git リポジトリの `main` ブランチが Cloudflare Workers の[本番サイト](https://c2b-website.c2bpro.workers.dev/)に自動的にデプロイされます。

ページ内容を変更する場合は、この Git の **develop に push** し、プレビューを確認してから **Pull Request で main にマージ**してください。

### プレビュー

#### develop ブランチのプレビュー

developブランチにプッシュすると、[プレビュー](https://ku-c2b.github.io/c2b_website/)から開けます。

GitHub Pages のプレビューは `/c2b_website/` 以下で配信されます。

- `/` で始まるリンクは GitHub Pages のドメイン直下を指すため、プレビューでは一部のリンクが動作しません。
- `_redirects` で設定している `/nf` や `/sinkan` の転送は Cloudflare の本番環境で確認できます。

#### デプロイ

`develop` から `main` への PR をマージすると、Cloudflare が公開用ファイルを `dist/` にまとめて配信します。Worker の名前と公開フォルダは `wrangler.jsonc` で設定しています。

デプロイの進捗やエラーは、Cloudflare ダッシュボードの **Workers & Pages → c2b-website** で確認できます。

### リダイレクト

`_redirects` の年度を変えると、`/sinkan` や `/nf` から表示される年度別ページが変わります。
```
/nf /nf/2026/ 302
/nf/ /nf/2026/ 302
/sinkan /sinkan/2026/ 302
/sinkan/ /sinkan/2026/ 302
```

旧サイト `https://c2bproject.web.fc2.com/` は、旧 URL のパスを引き継いで Cloudflare の本番サイトへ `301` で転送します。旧サイトの転送設定を変更するときは、FC2 のファイルマネージャーで公開ルートの `.htaccess` を編集してください。GitHub Actions の旧 FC2 向け FTP デプロイは、転送設定の上書きを防ぐため無効にして運用します。

### サイトマップ

検索エンジンに知らせる公開 URL を追加・変更したら、`sitemap.xml` を更新します。本番の Search Console プロパティに送信するファイルは [sitemap.xml](https://c2b-website.c2bpro.workers.dev/sitemap.xml) です。

### お問い合わせフォーム

「入会申請」と「お問い合わせ」の両フォームから送信された内容は、Cloudflare Email Service が `c2bpro@gmail.com` に通知します。通知メールの「返信」で、フォームのメールアドレス欄に入力された相手へ直接返信できます。

公開時は Cloudflare ダッシュボードで次を設定します。

1. **Email Service → Destination Addresses** に `c2bpro@gmail.com` を追加し、届いた確認メールから承認します。
2. **Turnstile** でウィジェットを作成し、ホスト名に `c2b-website.c2bpro.workers.dev` を登録します。
3. **Workers & Pages → c2b-website → Settings → Variables and Secrets** で、Turnstile のサイトキーを `TURNSTILE_SITE_KEY`（テキスト）、シークレットキーを `TURNSTILE_SECRET_KEY`（シークレット）として設定します。
4. `main` にマージしてデプロイが完了したら、本番の `/contact` で両方のフォームからテスト送信し、Gmail への到着と返信先を確認します。

### 共通部分の編集

- **ヘッダーナビ**。項目や順番は、変更したいページの HTML にある `<nav class="main-navigation">` のリストを直接編集します。
- **フッター**。ページ一覧は `.github/scripts/sync-footer.mjs` で編集します。[Node.js](https://nodejs.org/) をインストールし、リポジトリルートで `node .github/scripts/sync-footer.mjs` を実行してください。更新された HTML も一緒にコミットします。フッターが揃っているかは PR で確認されます。
- **CSS**。サイト共通のスタイルは `css/default.css`、ナビのスタイルは `css/navigation.css` にあります。
- **新歓講座**。日時や紹介文は、各年度の `sinkan/<年度>/index.html` にある `course-data` を編集します。日時は `YYYY-MM-DDTHH:mm` 形式です。担当者を表示しないときは `"showPresenter": false`、配信がないときは `"online": false` を指定します。表示処理は `js/sinkan/courses.js` にあります。
- **NF 2025・2026**。共通スタイルと表示処理は `css/nf/event.css` と `js/nf/event.js` にあります。NF 2026 固有のスタイルは `css/nf/2026.css` にあります。

### PR時にエラーが出る場合

画像パスやページリンクの先を検査し、存在しない場合はエラーを返すようにしています。エラーメッセージを見て、該当箇所を修正してからチェックしてください。

<br>
<br>
<br>
<br>

# 初心者向け

## 変更の反映方法

#### Gitについて

Gitというバージョン管理ツールを使用します。過去の履歴をすべて残しておけるので、何かミスがあれば過去の履歴にさかのぼってもとに戻せるメリットがあります。

また、複数人で同時に編集した場合に競合をうまいこと解消したり、AIが編集しやすかったりというメリットもあります。

Gitは手元で動くソフトウェアで、GitHubはそれを共有するためのサーバーです。

- Gitがない人は [Git](https://git-scm.com/install/) からダウンロード→インストールしておいてください。

- CLI(文字コマンドで操作)のGit操作に慣れていない場合は、[fork](https://git-fork.com/)をインストールしておくとGUIで操作できます。
  - VSCodeでも拡張機能を入れればGUIで見れますが、CLIも併用する必要があります。
  - ここでもforkを前提として解説するので、CLIやほかのアプリを使用する場合は各自で調べてください。
  - 余談ですが、単に「git fork」で検索すると、gitの機能のほうのforkが出てきてしまうので、「Gitクライアント fork」等で検索するとよいです。

#### Git Hub
GitHubのアカウントがなければ作成し、すでにしつびのGitHubに入っている人に、KU-C2Bに招待してもらいます。
入っている人がいなければ、自分でログインし、People → Invite someoneから個人アカウントを招待します。

forkのFile→Accounts→プラスボタン→Add AccountからGitHubを選んで個人アカウントでログインします。

#### ブランチ
Gitは、Branchという枝で、変更点を表します。世界線みたいなものです。試しに別機能を作ってみるためにブランチを分けたり、完成した機能を追加するために統合したりできます。

#### リポジトリのクローン

リポジトリとはソースコードがあるフォルダのことで、Githubに上がっているものをローカルに複製する操作がクローンです。

1. このページ上部の **Code** をクリックして、HTTPSのURLをコピーします。
2. Forkの **File → Clone** で親フォルダを選び、URLを貼り付けます。

編集前に、forkで今のブランチが develop、Push先が origin/develop になっているか確認します。すでにそうなっていれば、そのまま編集できます。別のブランチが開いているときは develop に切り替えます。

forkのAll Commitsから過去のコミット履歴が確認できます。

#### ステージング

コードを編集後は、Local Changesに変更点が並ぶので、変更を適用したいファイルを選んで、**Stage** します。Shiftを押しながらだとすべてまとめてStageできます。

#### コミット

ファイルをStageに上げたら、Commit Subjectに簡単に変更点を記載して、**Commit** します。

developに切り替えてから作業していれば、これでdevelopブランチに新しい変更点が追加されます。ここまでは自分のパソコン内だけの変更です。

#### プッシュ

この変更点をGitHub上に追加するのがPushです。上のメニューの **Push** から可能です。

このサイトの場合、developにPushした後は、[プレビュー](https://ku-c2b.github.io/c2b_website/) を開くと更新されたサイトが見れます。(少し時間がかかります。進捗はGitHubのActionsから見れます)

#### PR (プルリクエスト)

このあとはGithub上での操作になります。今はdevelopブランチで作業をしていたので、これをmainブランチに統合します。**Pull Requests → New Pull Request** で、mainにdevelopを統合するPRを作ります。

複数人での開発の場合、別の人がチェックしてから統合(merge)することが多いですが、しつびのシステム担当は一人だと思うので、自分でマージします。なお、この際に画像やページのリンク切れがないか自動チェックが入ります。

マージ後は、[本番ページ](https://c2b-website.c2bpro.workers.dev/)に反映されます。進捗は Cloudflare ダッシュボードの Workers & Pages で `c2b-website` を開くと確認できます。
- 完了後にページを開いても前のキャッシュが残っていて不完全に表示されている場合があるので、Ctrl+Shift+Delete等で履歴を削除して開きなおすとよいです。
    - ページの読み込み時間も体感できます。

#### 作業前に最新版を取り込む

作業を始める前に、forkでdevelopに切り替えて、上部の **Pull** を使います。Pullすると、GitHub上の変更が手元に反映されます。

FetchはGitHub上の変更を確認するための操作で、手元のファイルはそのままです。Pushは手元の変更を送る操作なので、最新版を取り込むときはPullを使ってください。

## ウェブページの編集方法

[VSCode](https://code.visualstudio.com/)等のエディタを使うと楽に編集できます。
- 特に、画像パス等を変えたい場合にまとめて置換する検索機能が便利です。

#### HTML(.html)

htmlという文字や画像を配置できるファイル形式があります。これをインターネット上で見られるようにしたものがウェブページです。

編集中に自分パソコンで変更を確認するだけなら、c2b_website/index.htmlをchrome等を使用して開けば見られます。

indexとつくファイルは特殊で、あるフォルダをhtmlとして開いた場合、その直下にindex.htmlがあればまずそれが表示されます。

htmlでは、`<h1></h1>`や、`<p></p>`等のタグで文字要素を囲んで表現します。
タグのデザインはデフォルトである程度設定されているほか、CSSでカスタマイズできます。

例：

```html
<h1>見出し1</h1>
<h2>見出し2</h2>
<p>本文</p>
<b>太字</b>
<br> <!-- 改行(閉じタグなし) -->
<a href="リンク先">リンクテキスト</a> <!-- リンク -->
<img src="ファイルパス"> <!-- 画像(閉じタグなし) -->
```

#### CSS(.css)

HTMLのデザインを指定するスタイルシートです。htmlの冒頭で読み込んで使います。

「このページでこのHTMLタグをこの見た目で表示する」みたいな設定ができます。

しつびでは、全体に共通するCSSはdefault.cssに、各ページ固有のものはページ名.cssに書いてます。

例えば以下のように書けます。単位はpxのほか、親要素に対する比率、画面幅に対する比率などがあり、うまいこと使うとスマホでもPCでも見やすいデザイン(レスポンシブ)になります。
```CSS
h2 {
    font-size: 30px; /* フォントサイズ */
  font-family: sans-serif; /* フォント名 */
  margin: 10px; /* 外側の余白 */
  padding: 10px; /* 内側の余白 */
  color: #111; /* 文字色 */
  background: #fff /* 背景色 */
}
```
    
- 上下のみpaddingを設定したり、色をrgbやoklchで指定したりなど、いろいろ書き方があるので詳しくは調べてください

#### JavaScript(.js)

JavaScriptという言語を使うことで、HTML、CSSでは足りない複雑な動作を記述することができます。例えばスクロール時に大きなアニメーションを入れたり、ファイルのダウンロードの仕組みをつけたりなどです。これもhtmlで読み込んで使います。

#### WebP(.webp)

圧縮率の高い画像形式です。
pngは読み込みに5億年掛かるので、できる限り[WebP変換](https://saruwakakun.com/tools/png-jpeg-to-webp/)等でWebPに変換して、トップの画像以外は遅延読み込み(`<img src="example.webp" loading="lazy">`)にするとよいです。

サイズも調整し、1枚200KB以内、ページ全体で1.6MB前後になるようにするとよいです。

#### その他のファイル

- `.github` GitHubでの自動テスト用のコードです
- `.gitignore`  gitの管理対象から外したいファイルを登録するファイルです
- `wrangler.jsonc`  Cloudflare Workers の名前と公開フォルダを設定します。
- `_redirects`  Cloudflare Workers のリダイレクトを設定します。新しい年度のページを追加したら更新します。
- `.htaccess`  旧 FC2 で使っていた設定です。現在の `301` 転送は FC2 側のファイルで設定しています。
- `sitemap.xml`  検索エンジンに公開ページのURLを伝える一覧です。検索エンジンに載せたいページがあれば追記します。
- `google13b809cce0c88199.html`  旧 FC2 サイトの Search Console 所有権確認用ファイルです。Cloudflare の本番サイトの確認タグは `index.html` の `<head>` にあります。
- `README.md `: この説明を書いているファイルです。VSCode等で確認する場合は、マークダウンのプレビューで表示してください。
