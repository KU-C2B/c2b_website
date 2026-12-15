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

### デプロイ時にエラーが出る場合
しばらく使用していない場合、FTP接続がロックされることがあるようです。fc2ホームページにログインしてFTP設定から有効化する必要があります。(530エラー)

それでもうまくいかない場合、変数が書き換わっている可能性が考えられます。
リポジトリのSettings -> Security and quality -> Secrets and Variables -> Actionsを開いて、FTPの各変数を同期してください。
- FTP_PASSWORD: 現在のFTPパスワード
- FTP_SERVER: ホスト名（ホストアドレス
- FTP_USERNAME: ユーザー名 

また、新しいページを作る場合は、fc2のファイルマネージャーに対応するフォルダがないとうまくいかないようです。(550エラー)
