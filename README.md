# c2b_website

C2B のホームページ管理用です。
この Git リポジトリの main ブランチが fc2 のページに FTP で自動的にデプロイされるようになっています。ページ内容を変更する場合は fc2 のファイルマネージャーや FTP で直接変更するのではなく、この Git の main に push してください。

### プレビュー
develop ブランチのプレビュー →https://ku-c2b.github.io/c2b_website/
develop ブランチは、Apache サーバーを利用せず配信しているため、一部のリンクなどが正しく動作しない場合があります。
    - 具体的には、サイトトップからの絶対パスで指定したページはプレビューでは見れません。(今のページからの相対パスなら可)
    - リダイレクトを介する場合もうまくリンクされません
    - 本番環境のほうでは問題なく動作します
main ブランチにマージされたものが正式なページとなります。

### リダイレクト
.htaccessの年度を変えると、./shinkanや./nfでリダイレクトされるページが変わります。
```
RewriteCond %{REQUEST_URI} ^/nf/?$
RewriteRule ^nf/?$ /nf/2026 [R=302,L]

RewriteCond %{REQUEST_URI} ^/sinkan/?$
RewriteRule ^sinkan/?$ /sinkan/2026 [R=302,L]
```

### 画像について
pngは読み込みに5億年掛かるので、できる限りWebPに変換して、トップの画像以外は遅延読み込みにしてください。
特に、Worksページは画像をたくさん載せる都合上、WebPにしたうえで、さらにサイズも大きいようであれば縮小したほうが良いと思います。イラスト本表紙とかそのまま載せると4000pxぐらいあるので。

### 共通部分の編集

- ナビの項目や順番は `.github/scripts/sync-navigation.mjs` で編集し、リポジトリルートで `node .github/scripts/sync-navigation.mjs` を実行します。生成された HTML も一緒にコミットしてください。各ページのナビが揃っているかは PR で確認されます。
- サイト共通のスタイルは `css/default.css`、ナビのスタイルは `css/navigation.css` にあります。
- 新歓講座の日時や紹介文は、各年度の `sinkan/<年度>/index.html` にある `course-data` を編集します。日時は `YYYY-MM-DDTHH:mm` 形式です。担当者を表示しないときは `"showPresenter": false`、配信がないときは `"online": false` を指定します。表示処理は `js/sinkan/courses.js` にあります。
- NF 2025・2026 の共通スタイルと表示処理は `css/nf/event.css` と `js/nf/event.js` にあります。NF 2026 固有のスタイルは `css/nf/2026.css` にあります。

### PR時にエラーが出る場合
画像パスやページリンクの先を検査し、存在しない場合はエラーを返すようにしています。エラーメッセージを見て、該当箇所を修正してからチェックしてください。

### デプロイ時にエラーが出る場合
しばらく使用していない場合、FTP接続がロックされることがあるようです。fc2ホームページにログインしてFTP設定から有効化する必要があります。(530エラー)

それでもうまくいかない場合、変数が書き換わっている可能性が考えられます。
リポジトリのSettings -> Security and quality -> Secrets and Variables -> Actionsを開いて、FTPの各変数を同期してください。
- FTP_PASSWORD: 現在のFTPパスワード
- FTP_SERVER: ホスト名（ホストアドレス
- FTP_USERNAME: ユーザー名 

また、新しいページを作る場合は、fc2のファイルマネージャーに対応するフォルダがないとうまくいかないようです。(550エラー)
