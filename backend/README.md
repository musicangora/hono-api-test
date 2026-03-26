# 図書管理システム API

社内向けの小規模図書管理システム用バックエンドです。  
初期リリースでは認証認可を有効化せず、社内ネットワーク内での利用を前提にしています。将来的に JWT や SSO を差し込みやすいよう、`users` と `roles`、認証ミドルウェアの差し込みポイントは先に用意しています。

## 技術スタック

- Node.js
- TypeScript
- Hono
- Drizzle ORM
- SQLite (`better-sqlite3`)
- Zod
- bcryptjs
- Biome
- Docker / Docker Compose

## アーキテクチャ方針

- Hono の route は薄く保ち、HTTP 入出力とバリデーションに集中させます
- 業務ロジックは service に集約します
- DB アクセスは repository に閉じ込めます
- 依存性の組み立ては `src/lib/dependencies.ts` で行います

Java の 3 層アーキテクチャに寄せつつ、Hono の小さなモジュール性を保つため、`features/<domain>/routes|service|repository` の形で機能ごとに分割しています。

## ディレクトリ構成

```text
backend/
├── src/
│   ├── index.ts
│   ├── app.ts
│   ├── config.ts
│   ├── errors.ts
│   ├── types.ts
│   ├── validators.ts
│   ├── db/
│   │   ├── index.ts
│   │   ├── schema.ts
│   │   └── seed.ts
│   ├── features/
│   │   ├── books/
│   │   │   ├── books.repository.ts
│   │   │   ├── books.routes.ts
│   │   │   ├── books.routes.test.ts
│   │   │   └── books.service.ts
│   │   ├── rentals/
│   │   │   ├── rentals.repository.ts
│   │   │   ├── rentals.routes.ts
│   │   │   ├── rentals.routes.test.ts
│   │   │   └── rentals.service.ts
│   │   └── users/
│   │       └── users.repository.ts
│   ├── lib/
│   │   ├── api-router.ts
│   │   └── dependencies.ts
│   ├── middleware/
│   │   ├── auth.ts
│   │   ├── error-handler.ts
│   │   └── request-context.ts
├── drizzle/
│   └── test-support/
│       └── database.ts
├── Dockerfile
├── docker-compose.yml
├── drizzle.config.ts
└── .env.example
```

## セットアップ

```bash
cd backend
npm install
cp .env.example .env
mkdir -p data
```

`.env` の主な設定:

```env
DATABASE_URL=./data/library.db
PORT=3000
DEFAULT_USER_ID=3
```

- `DEFAULT_USER_ID`: 認証未導入のため、ヘッダ指定がないリクエストで使う暫定ユーザー ID
- `x-user-id` ヘッダを渡すと、貸出主体を明示できます
- `x-user-role` は将来の認可導入に備えた予約ヘッダです

## DB 初期化

```bash
npm run db:generate
npm run db:migrate
npm run db:seed
```

初期ユーザー:

| username | password | role |
|---|---|---|
| admin | admin | ADMIN |
| staff | staff | STAFF |
| user | user | USER |

## 開発サーバー

```bash
npm run dev
```

- API: `http://localhost:3000`
- Health check: `GET /healthz`

## テスト

```bash
npm test
```

- Vitest と Hono の `app.request()` を使って API の unit test を実行します
- route に近い API テストは feature 配下に置いています
- 共有の DB 初期化ヘルパーだけ `src/test-support` にまとめています
- テストごとに一時 SQLite を作り直すため、実データには影響しません

## API エンドポイント

### Books

- `GET /api/books`
- `GET /api/books/search?q=keyword`
- `GET /api/books/:id`
- `POST /api/books`
- `PUT /api/books/:id`
- `DELETE /api/books/:id`

書籍作成・更新リクエスト例:

```json
{
  "title": "Clean Architecture",
  "author": "Robert C. Martin",
  "isbn": "9784048930650",
  "publishedYear": 2018,
  "description": "Sample book"
}
```

### Rentals

- `GET /api/rentals`
- `GET /api/rentals/my`
- `POST /api/rentals`
- `PUT /api/rentals/:id/return`

貸出リクエスト例:

```json
{
  "bookId": 1,
  "userId": 3
}
```

- `userId` を省略すると `DEFAULT_USER_ID` を使用します
- 同じ本に未返却貸出がある場合は `409` を返します

## レスポンス方針

- 成功時はデータ本体をそのまま返します
- エラー時は `message` を返します

例:

```json
{
  "message": "Book not found"
}
```

## Docker 起動

```bash
cd backend
cp .env.example .env
mkdir -p data
docker compose up --build
```

- DB ファイルは `backend/data/library.db` に保存されます
- Compose では `./data` をコンテナ内 `/app/data` にマウントします
- VM 配備時は `backend/data` をバックアップ対象に含めてください

## VM 配備メモ

- 社内ネットワークからのみ到達可能な VM 上で動かす前提です
- 公開ポートは必要最小限にし、外部公開は行わない前提です
- 更新時は `docker compose build --no-cache` または `docker compose up --build -d` を利用します
- DB バックアップは `data/` ディレクトリ単位で取得してください

## 今後の拡張ポイント

- `src/middleware/auth.ts` に JWT / SSO 認証を追加
- `x-user-id` ベースの暫定ユーザー運用を正式なログインに置き換え
- SQLite から Postgres に移行
- 監査ログの追加
