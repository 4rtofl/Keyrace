# Keyrace

最大8人のプレイヤーがブラウザ上からリアルタイムに対戦できるオンラインタイピングゲームである。

## 主な機能

- **最大8人のリアルタイム対戦**: ルーム作成・招待 URL 共有・4文字コード参加・クイックマッチに対応。
- **3種類の出題モード**: 日本語（複数ローマ字表記・ルビ対応）、English、Code（TypeScript・SQL・Shell など）。
- **出題調整 & 進捗フェードアウト**: 1レース10問で構成され、誰かが5問を終えると全員の進捗バーが非表示になる。残りの出題は参加者どうしの速さの差に応じて変わる。
- **Ghost ボット対戦 & ランキング**: 過去のプレイ記録（WPM・正確率）をもとにしたボットをロビーの空き席へ追加でき、1人からでも対戦可能。モード別のスコアランキングも永続保存する。
- **表示カスタマイズ**: ライト／ダークテーマ、日本語対応フォント、次に打つキーのハイライトの切替に対応。
- **効果音と BGM**: 打鍵・ミス・カウントダウン・スタート・完走・結果発表の効果音と、トップ・ロビーとレース中で切り替わる BGM（結果画面では鳴らさない）。ヘッダーの音ボタンでそれぞれのオン／オフと音量を変えられる。初期設定はどちらもオン・音量 50%。開くと「クリックしてはじめる」画面が出て、押すと鳴り始める（ブラウザーが自動再生を許可していれば開いた時点で鳴る。BGM をオフにしている場合、この画面は出ない）。
- **単一ポート構成**: Express による静的ファイル配信・`/healthz`・`/ws`（WebSocket）をポート `8082` で統合。

## 技術スタック

- **Runtime / Server**: Node.js 22, TypeScript, Express, ws
- **Frontend**: React 19, Vite, Tailwind CSS v4, Lucide Icons
- **Test / Container**: Vitest, Docker / Docker Compose

## 開発とビルド

```bash
npm install

# 開発サーバー起動（サーバーとクライアントを別ターミナルで起動）
npm run dev:server
npm run dev:client

# 型チェック・テスト・本番ビルド
npx tsc --noEmit
npm test
npm run build
npm start
```

## Docker での起動

```bash
docker compose up -d --build
```

主な環境変数：

| 変数名 | デフォルト | 説明 |
| --- | --- | --- |
| `PORT` | `8082` | HTTP / WebSocket サーバーの待ち受けポート |
| `DATA_DIR` | `./data`（Docker 時 `/data`） | ランキングや Ghost ボット用の記録データを保存するディレクトリ |
| `PUBLIC_URL` | なし | 公開 URL（例 `https://example.com`）。共有カードの画像 URL に使う。Docker Compose では `.env` に書く |

## 公開運用の制限

- 禁止語を含むニックネームは入室できない（`server/nameFilter.ts`）。
- ランキングには、サーバー時計で計算して 300 WPM 以下・正確率 50% 以上・打鍵数が足りる記録だけを保存する。
- 上限は接続が全体 500・IP ごと 30、入室操作とランキング取得も IP ごとに制限する。
- クライアント IP は `CF-Connecting-IP` を使う。Cloudflare Tunnel などの背後で動かし、ポートを直接公開しないこと。

## CI/CD

GitHub Actions による自動検証・公開ワークフローを同梱している。

- [ci.yml](.github/workflows/ci.yml): `main` ブランチへの push および Pull Request 時に `tsc --noEmit`、Vitest、本番ビルド、Docker イメージのビルド検証を実行する。
- [cd.yml](.github/workflows/cd.yml): `main` ブランチへの push、`v*` タグ作成、または手動実行時に型チェックと Vitest を実行し、成功した場合のみ GitHub Container Registry（`ghcr.io/yu1sh/keyrace`）へ Docker イメージを公開する。

### 本番への自動デプロイ

サーバー側が新しいイメージを取りに行く方式のため、GitHub に SSH 鍵などの Secrets は不要である。このリポジトリを `~/keyrace` に clone したサーバーで、次の行を `crontab -e` に登録する。

```cron
*/2 * * * * cd $HOME/keyrace && flock -n .git/deploy.lock sh -c 'git pull -q --ff-only && docker compose pull -q && docker compose --progress quiet up -d --no-build' 2>&1 | logger -t keyrace-deploy
```

`main` への push から数分で反映される。コンテナが入れ替わると進行中のルームは失われる（ランキングは保持される）。失敗は `journalctl -t keyrace-deploy` で確認する。
