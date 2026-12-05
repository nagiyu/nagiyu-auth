# nagiyu-auth

Auth は、nagiyu プラットフォームのログインを集め、各サービスが認証を作らずに済むようにするサービス。ログインとロールの管理に加えて、有料プランの申し込みを、ロールを付ける入口の一つとして扱う。目的と要件は [`docs/`](./docs/) にある。

運用ルール・skill・agent・docs の正本は [nagiyu-platform](https://github.com/nagiyu/nagiyu-platform) にある。

## 構成

| 場所 | 中身 |
|---|---|
| `core/` | web が使うロジック (`@nagiyu/auth-core`)。publish しない |
| `web/` | Next.js のアプリ (`@nagiyu/auth-web`)。Lambda で動かす |
| `infra/` | AWS CDK のアプリ。ルートとは別の npm プロジェクト |
| `docs/` | 要件と仕様 |

core・web は、ルートの `package.json` の npm workspaces で並べている。

## 開発

```sh
npm ci
npm run build --workspace=@nagiyu/auth-core  # web は、ビルドした core を使う
npm run lint
npm run format:check
npm run test:coverage --workspace=@nagiyu/auth-web  # カバレッジが 80% を下回ると失敗する
npm run test:e2e --workspace=@nagiyu/auth-web
```

core の契約テスト (`test:contract`) は、DynamoDB Local が要る。

`infra/` は `infra/` の中で `npm ci` してから、各 script を使う。

PR では `.github/workflows/check.yml` が検査を流す。

## ブランチとリリース

進め方は nagiyu-platform の [ブランチの規約](https://github.com/nagiyu/nagiyu-platform/blob/develop/docs/platform/rules/branching.md) のとおり。このリポジトリで違う点だけを書く。

- 版は、web の `package.json` の `version` で持つ。`release/vX.Y.Z` の `X.Y.Z` はこの版にそろえる
- develop と `integration/**` に入ると dev へ、master に入ると prod へ、`.github/workflows/deploy.yml` がデプロイする

## ライセンス

MIT と Apache-2.0 のどちらかを選んで使える (`MIT OR Apache-2.0`)。

- [MIT License](./MIT_LICENSE)
- [Apache License 2.0](./Apache_LICENSE)
