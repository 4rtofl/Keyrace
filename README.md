# Keyrace

最大8人のプレイヤーがブラウザ上からリアルタイムに対戦できるオンラインタイピングゲームである。

## 主な機能

- **最大8人のリアルタイム対戦**: ルーム作成・招待 URL 共有・4文字コード参加・クイックマッチに対応。
- **3種類の出題モード**: 日本語（複数ローマ字表記・ルビ対応）、English、Code（TypeScript・SQL・Shell など）。
- **適応難易度 & 進捗フェードアウト**: 1レース10問で構成され、先頭プレイヤーが進捗50%に到達すると全員の進捗バーが非表示になり、各プレイヤーの現在の WPM に応じて残りの出題難易度が自動調整される。
- **Ghost ボット対戦 & ランキング**: 過去のプレイ記録（WPM・正確率）をもとにしたボットをロビーの空き席へ追加でき、1人からでも対戦可能。モード別のスコアランキングも永続保存する。
- **表示カスタマイズ**: ライト／ダークテーマ切替および日本語対応フォントの切替に対応。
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

## CI/CD

GitHub Actions による自動検証・公開ワークフローを同梱している。

- [ci.yml](.github/workflows/ci.yml): `main` ブランチへの push および Pull Request 時に `tsc --noEmit`、Vitest、本番ビルド、Docker イメージのビルド検証を実行する。
- [cd.yml](.github/workflows/cd.yml): `main` ブランチへの push、`v*` タグ作成、または手動実行時に GitHub Container Registry（`ghcr.io/yu1sh/keyrace`）へ Docker イメージを公開する。任意でリポジトリの Secrets（`DEPLOY_HOST`, `DEPLOY_USER`, `DEPLOY_SSH_KEY`、および任意の `DEPLOY_PORT`, `DEPLOY_PATH`）を設定すると、公開後に SSH 経由で `git pull --ff-only && docker compose up -d --build` による自動デプロイも実行される。
